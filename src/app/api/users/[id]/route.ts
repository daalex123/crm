import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { hasPermission } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to read users
    try {
      const canReadUsers = await hasPermission('users.read');
      if (!canReadUsers) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Fetch user details
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('auth_user_id', id)
      .eq('is_active', true)
      .single();

    if (userError) {
      if (userError.code === 'PGRST116') {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }
      console.error('Error fetching user:', userError);
      return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
    }

    // Fetch user roles
    const { data: rolesData, error: rolesError } = await supabase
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
      .eq('is_active', true);

    const userWithRoles = {
      id: userData.auth_user_id,
      email: userData.email,
      full_name: userData.full_name,
      avatar_url: userData.avatar_url,
      created_at: userData.created_at,
      last_sign_in_at: userData.last_sign_in_at,
      roles: rolesData?.map(ur => ur.roles).filter(Boolean) || []
    };

    return NextResponse.json(userWithRoles);
  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to update users
    try {
      const canUpdateUsers = await hasPermission('users.update');
      if (!canUpdateUsers) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { full_name, email, password } = body;

    // Update user in Supabase Auth
    const updateData: any = {};
    if (email) updateData.email = email;
    if (password) updateData.password = password;
    if (full_name) updateData.user_metadata = { full_name };

    const adminSupabase = createAdminClient();
    const { data: authData, error: updateUserError } = await adminSupabase.auth.admin.updateUserById(id, updateData);

    if (updateUserError) {
      console.error('Error updating user in auth:', updateUserError);
      return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
    }

    // Update user in users table
    const { data: userData, error: userError } = await supabase
      .from('users')
      .update({
        email: email || undefined,
        full_name: full_name || undefined,
        updated_at: new Date().toISOString()
      })
      .eq('auth_user_id', id)
      .select()
      .single();

    if (userError) {
      console.error('Error updating user in users table:', userError);
      // Don't fail if users table update fails
    }

    return NextResponse.json({ 
      message: 'User updated successfully',
      user: {
        id: authData.user.id,
        email: authData.user.email,
        full_name: full_name || authData.user.user_metadata?.full_name
      }
    });

  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to delete users
    try {
      const canDeleteUsers = await hasPermission('users.delete');
      if (!canDeleteUsers) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Prevent users from deleting themselves
    if (id === user.id) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });
    }

    // Check if user has super admin role (prevent deletion of super admins)
    const { data: userRoles, error: rolesError } = await supabase
      .from('user_roles')
      .select(`
        roles (
          name
        )
      `)
      .eq('user_id', id)
      .eq('is_active', true);

    if (rolesError) {
      console.error('Error checking user roles:', rolesError);
    } else {
      const hasSuperAdmin = userRoles?.some((ur: any) => ur.roles?.name === 'super_admin');
      if (hasSuperAdmin) {
        return NextResponse.json({ error: 'Cannot delete super admin users' }, { status: 400 });
      }
    }

    // Deactivate user in users table (soft delete)
    const { error: userError } = await supabase
      .from('users')
      .update({ is_active: false })
      .eq('auth_user_id', id);

    if (userError) {
      console.error('Error deactivating user:', userError);
    }

    // Deactivate user roles
    const { error: rolesDeactivateError } = await supabase
      .from('user_roles')
      .update({ is_active: false })
      .eq('user_id', id);

    if (rolesDeactivateError) {
      console.error('Error deactivating user roles:', rolesDeactivateError);
    }

    // Delete user from Supabase Auth (hard delete)
    const adminSupabase = createAdminClient();
    const { error: deleteUserError } = await adminSupabase.auth.admin.deleteUser(id);

    if (deleteUserError) {
      console.error('Error deleting user from auth:', deleteUserError);
      return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
    }

    return NextResponse.json({ message: 'User deleted successfully' });

  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
