import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Check if user has permission to read permissions
    const canReadPermissions = await hasPermission('permissions.read');
    if (!canReadPermissions) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Get the current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch permissions grouped by resource
    const { data: permissions, error } = await supabase
      .from('permissions')
      .select('*')
      .order('resource, action');

    if (error) {
      console.error('Error fetching permissions:', error);
      
      // If the error is about missing table, return empty structure
      if (error.message.includes('relation "permissions" does not exist')) {
        return NextResponse.json({
          permissions: [],
          grouped: {}
        });
      }
      
      return NextResponse.json({ error: 'Failed to fetch permissions' }, { status: 500 });
    }

    // Group permissions by resource
    const groupedPermissions = permissions?.reduce((acc: any, permission) => {
      const resource = permission.resource;
      if (!acc[resource]) {
        acc[resource] = [];
      }
      acc[resource].push(permission);
      return acc;
    }, {}) || {};

    return NextResponse.json({
      permissions: permissions || [],
      grouped: groupedPermissions
    });
  } catch (error) {
    console.error('Error fetching permissions:', error);
    return NextResponse.json({ error: 'Failed to fetch permissions' }, { status: 500 });
  }
}
