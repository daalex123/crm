import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { Role } from '@/types';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // Await params for Next.js 15
    const supabase = await createClient();
    
    // Check if user has permission to read roles
    const canReadRoles = await hasPermission('roles.read');
    if (!canReadRoles) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch specific role with its permissions
    const { data: role, error } = await supabase
      .from('roles')
      .select(`
        *,
        role_permissions (
          permission_id,
          permissions (
            id,
            name,
            resource,
            action,
            description
          )
        )
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Role not found' }, { status: 404 });
      }
      console.error('Error fetching role:', error);
      return NextResponse.json({ error: 'Failed to fetch role' }, { status: 500 });
    }

    // Transform the data to include permissions array
    const transformedRole = {
      ...role,
      permissions: role.role_permissions?.map((rp: any) => rp.permissions) || []
    };

    return NextResponse.json(transformedRole);
  } catch (error) {
    console.error('Error fetching role:', error);
    return NextResponse.json({ error: 'Failed to fetch role' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // Await params for Next.js 15
    const supabase = await createClient();
    
    // Check if user has permission to update roles
    const canUpdateRoles = await hasPermission('roles.update');
    if (!canUpdateRoles) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Check if this is a system role (system roles cannot be updated)
    const { data: existingRole, error: fetchError } = await supabase
      .from('roles')
      .select('is_system_role')
      .eq('id', id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Role not found' }, { status: 404 });
      }
      console.error('Error fetching role:', fetchError);
      return NextResponse.json({ error: 'Failed to fetch role' }, { status: 500 });
    }

    if (existingRole.is_system_role) {
      return NextResponse.json({ error: 'Cannot update system roles' }, { status: 400 });
    }

    // Prepare update data
    const updateData = {
      name: body.name,
      description: body.description,
    };

    // Update role
    const { data: updatedRole, error } = await supabase
      .from('roles')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating role:', error);
      return NextResponse.json({ error: 'Failed to update role' }, { status: 500 });
    }

    // If permissions are provided, update them
    if (body.permissions && Array.isArray(body.permissions)) {
      // First, remove existing permissions
      const { error: deleteError } = await supabase
        .from('role_permissions')
        .delete()
        .eq('role_id', id);

      if (deleteError) {
        console.error('Error removing existing permissions:', deleteError);
        return NextResponse.json({ error: 'Failed to update role permissions' }, { status: 500 });
      }

      // Then, add new permissions
      if (body.permissions.length > 0) {
        const rolePermissions = body.permissions.map((permissionId: string) => ({
          role_id: id,
          permission_id: permissionId
        }));

        const { error: insertError } = await supabase
          .from('role_permissions')
          .insert(rolePermissions);

        if (insertError) {
          console.error('Error assigning new permissions to role:', insertError);
          return NextResponse.json({ error: 'Failed to update role permissions' }, { status: 500 });
        }
      }
    }

    return NextResponse.json(updatedRole);
  } catch (error) {
    console.error('Error updating role:', error);
    return NextResponse.json({ error: 'Failed to update role' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params; // Await params for Next.js 15
    const supabase = await createClient();
    
    // Check if user has permission to delete roles
    const canDeleteRoles = await hasPermission('roles.delete');
    if (!canDeleteRoles) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if this is a system role (system roles cannot be deleted)
    const { data: existingRole, error: fetchError } = await supabase
      .from('roles')
      .select('is_system_role, name')
      .eq('id', id)
      .single();

    if (fetchError) {
      if (fetchError.code === 'PGRST116') {
        return NextResponse.json({ error: 'Role not found' }, { status: 404 });
      }
      console.error('Error fetching role:', fetchError);
      return NextResponse.json({ error: 'Failed to fetch role' }, { status: 500 });
    }

    if (existingRole.is_system_role) {
      return NextResponse.json({ error: 'Cannot delete system roles' }, { status: 400 });
    }

    // Check if any users are assigned to this role
    const { data: userRoles, error: userRolesError } = await supabase
      .from('user_roles')
      .select('id')
      .eq('role_id', id)
      .eq('is_active', true)
      .limit(1);

    if (userRolesError) {
      console.error('Error checking user roles:', userRolesError);
      return NextResponse.json({ error: 'Failed to check role usage' }, { status: 500 });
    }

    if (userRoles && userRoles.length > 0) {
      return NextResponse.json({ error: 'Cannot delete role that is assigned to users' }, { status: 400 });
    }

    // Delete role (this will cascade delete role_permissions due to foreign key constraints)
    const { error } = await supabase
      .from('roles')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting role:', error);
      return NextResponse.json({ error: 'Failed to delete role' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Role deleted successfully' });
  } catch (error) {
    console.error('Error deleting role:', error);
    return NextResponse.json({ error: 'Failed to delete role' }, { status: 500 });
  }
}
