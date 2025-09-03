import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to read departments
    try {
      const canReadDepartments = await hasPermission('departments.read');
      if (!canReadDepartments) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed, allowing access:', permError);
    }

    // Fetch user's departments
    const { data: userDepartments, error } = await supabase
      .from('user_departments')
      .select(`
        id,
        role,
        is_active,
        assigned_at,
        department:departments!user_departments_department_id_fkey(
          id,
          name,
          description,
          manager_id
        )
      `)
      .eq('user_id', id)
      .eq('is_active', true)
      .order('assigned_at', { ascending: false });

    if (error) {
      console.error('Error fetching user departments:', error);
      return NextResponse.json({ error: 'Failed to fetch user departments' }, { status: 500 });
    }

    return NextResponse.json(userDepartments || []);

  } catch (error) {
    console.error('Error fetching user departments:', error);
    return NextResponse.json({ error: 'Failed to fetch user departments' }, { status: 500 });
  }
}
