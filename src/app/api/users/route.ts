import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { hasPermission } from '@/lib/permissions';
import { User } from '@/types';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to read users
    try {
      const canReadUsers = await hasPermission('users.read');
      if (!canReadUsers) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed, allowing access:', permError);
    }

    // Fetch all users from the users table and their roles
    let allUsers: any, userRoles: any, error: any;
    
    try {
      // Get all users from the users table
      const { data: usersData, error: usersError } = await supabase
        .from('users')
        .select(`
          *,
          departments:user_departments!user_departments_user_id_fkey(
            id,
            role,
            is_active,
            department:departments!user_departments_department_id_fkey(
              id,
              name,
              description
            )
          )
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (usersError) {
        console.error('Error fetching users:', usersError);
        if (usersError.message.includes('relation "users" does not exist')) {
          return NextResponse.json([]);
        }
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
      }
      
      allUsers = usersData || [];

      // Then, get all user roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select(`
          user_id,
          is_active,
          assigned_at,
          roles (
            id,
            name,
            description,
            is_system_role
          )
        `)
        .eq('is_active', true);

      if (rolesError) {
        console.error('Error fetching user roles:', rolesError);
        userRoles = [];
      } else {
        userRoles = rolesData || [];
      }

      error = null;
    } catch (queryError) {
      console.error('Query failed:', queryError);
      allUsers = [];
      userRoles = [];
      error = queryError;
    }

    if (error) {
      console.error('Error fetching users:', error);
      
      if (error.message.includes('relation "user_roles" does not exist') || 
          error.message.includes('relation "roles" does not exist') ||
          error.message.includes('infinite recursion')) {
        return NextResponse.json([]);
      }
      
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }

    // Group user roles by user_id
    const userRolesMap = new Map();
    userRoles.forEach((userRole: any) => {
      const userId = userRole.user_id;
      if (!userRolesMap.has(userId)) {
        userRolesMap.set(userId, []);
      }
      if (userRole.roles) {
        userRolesMap.get(userId).push(userRole.roles);
      }
    });

    // Combine all users with their roles and departments
    const usersWithRoles = allUsers.map((user: any) => ({
      id: user.auth_user_id,
      email: user.email,
      full_name: user.full_name || user.email,
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at,
      roles: userRolesMap.get(user.auth_user_id) || [],
      departments: user.departments?.filter((d: any) => d.is_active) || [],
      assigned_at: userRoles.find((ur: any) => ur.user_id === user.auth_user_id)?.assigned_at || null
    }));

    return NextResponse.json(usersWithRoles);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to create users
    try {
      const canCreateUsers = await hasPermission('users.create');
      if (!canCreateUsers) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { email, password, full_name, role_id } = body;

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Create user in Supabase Auth using admin client
    const adminSupabase = createAdminClient();
    const { data: authData, error: createUserError } = await adminSupabase.auth.admin.createUser({
      email,
      password,
      user_metadata: {
        full_name: full_name || email
      },
      email_confirm: true // Auto-confirm email
    });

    if (createUserError) {
      console.error('Error creating user in auth:', createUserError);
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }

    // The user record will be automatically created in the users table via trigger
    // If a role is specified, assign it
    if (role_id && authData.user) {
      try {
        const { error: roleError } = await supabase
          .from('user_roles')
          .insert({
            user_id: authData.user.id,
            role_id: role_id,
            assigned_by: user.id,
            is_active: true
          });

        if (roleError) {
          console.error('Error assigning role:', roleError);
          // Don't fail the user creation if role assignment fails
        }
      } catch (roleError) {
        console.error('Error assigning role:', roleError);
      }
    }

    return NextResponse.json({ 
      message: 'User created successfully',
      user: {
        id: authData.user.id,
        email: authData.user.email,
        full_name: full_name || email
      }
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}