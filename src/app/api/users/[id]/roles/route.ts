import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // Await params for Next.js 15
    const supabase = await createClient();
    
    // Check if user has permission to read users
    const canReadUsers = await hasPermission('users.read');
    if (!canReadUsers) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch user roles without the problematic assigned_by join
    const { data: userRoles, error } = await supabase
      .from('user_roles')
      .select(`
        *,
        roles (
          id,
          name,
          description,
          is_system_role
        )
      `)
      .eq('user_id', id)
      .eq('is_active', true)
      .order('assigned_at', { ascending: false });

    if (error) {
      console.error('Error fetching user roles:', error);
      return NextResponse.json({ error: 'Failed to fetch user roles' }, { status: 500 });
    }

    return NextResponse.json(userRoles || []);
  } catch (error) {
    console.error('Error fetching user roles:', error);
    return NextResponse.json({ error: 'Failed to fetch user roles' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // Await params for Next.js 15
    const supabase = await createClient();
    
    // Check if user has permission to assign roles
    const canAssignRoles = await hasPermission('users.assign_roles');
    if (!canAssignRoles) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate required fields
    if (!body.role_id) {
      return NextResponse.json({ error: 'Role ID is required' }, { status: 400 });
    }

    // Check if user already has this role
    const { data: existingRole, error: existingError } = await supabase
      .from('user_roles')
      .select('id')
      .eq('user_id', id)
      .eq('role_id', body.role_id)
      .eq('is_active', true)
      .single();

    if (existingError && existingError.code !== 'PGRST116') {
      console.error('Error checking existing role:', existingError);
      return NextResponse.json({ error: 'Failed to check existing role' }, { status: 500 });
    }

    if (existingRole) {
      return NextResponse.json({ error: 'User already has this role' }, { status: 400 });
    }

    // Assign role to user
    const userRoleData = {
      user_id: id,
      role_id: body.role_id,
      assigned_by: user.id,
      expires_at: body.expires_at || null,
    };

    const { data: newUserRole, error } = await supabase
      .from('user_roles')
      .insert(userRoleData)
      .select(`
        *,
        roles (
          id,
          name,
          description
        )
      `)
      .single();

    if (error) {
      console.error('Error assigning role to user:', error);
      return NextResponse.json({ error: 'Failed to assign role to user' }, { status: 500 });
    }

    return NextResponse.json(newUserRole, { status: 201 });
  } catch (error) {
    console.error('Error assigning role to user:', error);
    return NextResponse.json({ error: 'Failed to assign role to user' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // Await params for Next.js 15
    const supabase = await createClient();
    
    // Check if user has permission to assign roles
    const canAssignRoles = await hasPermission('users.assign_roles');
    if (!canAssignRoles) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const roleId = searchParams.get('role_id');

    if (!roleId) {
      return NextResponse.json({ error: 'Role ID is required' }, { status: 400 });
    }

    // Check if this is a system role and if user is trying to remove their own super admin role
    const { data: role, error: roleError } = await supabase
      .from('roles')
      .select('name, is_system_role')
      .eq('id', roleId)
      .single();

    if (roleError) {
      console.error('Error fetching role:', roleError);
      return NextResponse.json({ error: 'Role not found' }, { status: 404 });
    }

    // Prevent users from removing their own super admin role
    if (role.name === 'super_admin' && id === user.id) {
      return NextResponse.json({ error: 'Cannot remove your own super admin role' }, { status: 400 });
    }

    // Remove role from user (deactivate instead of delete)
    const { error } = await supabase
      .from('user_roles')
      .update({ is_active: false })
      .eq('user_id', id)
      .eq('role_id', roleId)
      .eq('is_active', true);

    if (error) {
      console.error('Error removing role from user:', error);
      return NextResponse.json({ error: 'Failed to remove role from user' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Role removed from user successfully' });
  } catch (error) {
    console.error('Error removing role from user:', error);
    return NextResponse.json({ error: 'Failed to remove role from user' }, { status: 500 });
  }
}
