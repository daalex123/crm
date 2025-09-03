import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function GET() {
  try {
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

    // Fetch departments with simple queries to avoid relationship issues
    const { data: departments, error } = await supabase
      .from('departments')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching departments:', error);
      if (error.message.includes('relation "departments" does not exist')) {
        return NextResponse.json([]);
      }
      return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 });
    }

    // Get user counts for each department
    const departmentsWithCounts = await Promise.all(
      (departments || []).map(async (dept) => {
        const { count } = await supabase
          .from('user_departments')
          .select('*', { count: 'exact', head: true })
          .eq('department_id', dept.id)
          .eq('is_active', true);

        return {
          ...dept,
          user_count: count || 0
        };
      })
    );

    return NextResponse.json(departmentsWithCounts);

  } catch (error) {
    console.error('Error fetching departments:', error);
    return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 });
  }
}
