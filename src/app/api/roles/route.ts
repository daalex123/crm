import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { Role } from '@/types';

export async function GET() {
  try {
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

    // Fetch roles with their permissions
    const { data: roles, error } = await supabase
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
      .order('name');

    if (error) {
      console.error('Error fetching roles:', error);
      
      // If the error is about missing table, return empty array
      if (error.message.includes('relation "roles" does not exist') || 
          error.message.includes('relation "role_permissions" does not exist')) {
        return NextResponse.json([]);
      }
      
      return NextResponse.json({ error: 'Failed to fetch roles' }, { status: 500 });
    }

    // Transform the data to include permissions array
    const transformedRoles = roles?.map(role => ({
      ...role,
      permissions: role.role_permissions?.map((rp: any) => rp.permissions) || []
    })) || [];

    return NextResponse.json(transformedRoles);
  } catch (error) {
    console.error('Error fetching roles:', error);
    return NextResponse.json({ error: 'Failed to fetch roles' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Check if user has permission to create roles
    const canCreateRoles = await hasPermission('roles.create');
    if (!canCreateRoles) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate required fields
    if (!body.name || !body.description) {
      return NextResponse.json({ error: 'Name and description are required' }, { status: 400 });
    }

    // Prepare role data
    const roleData = {
      name: body.name,
      description: body.description,
      is_system_role: false, // Only system roles can be created via database
    };

    // Create role
    const { data: newRole, error } = await supabase
      .from('roles')
      .insert(roleData)
      .select()
      .single();

    if (error) {
      console.error('Error creating role:', error);
      return NextResponse.json({ error: 'Failed to create role' }, { status: 500 });
    }

    // If permissions are provided, assign them to the role
    if (body.permissions && Array.isArray(body.permissions)) {
      const rolePermissions = body.permissions.map((permissionId: string) => ({
        role_id: newRole.id,
        permission_id: permissionId
      }));

      const { error: permError } = await supabase
        .from('role_permissions')
        .insert(rolePermissions);

      if (permError) {
        console.error('Error assigning permissions to role:', permError);
        // Don't fail the request, just log the error
      }
    }

    return NextResponse.json(newRole, { status: 201 });
  } catch (error) {
    console.error('Error creating role:', error);
    return NextResponse.json({ error: 'Failed to create role' }, { status: 500 });
  }
}
