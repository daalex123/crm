import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  try {
    const { id, taskId } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to read projects
    try {
      const canReadProjects = await hasPermission('projects.read');
      if (!canReadProjects) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Fetch task time entries
    const { data: timeEntries, error } = await supabase
      .from('project_time_entries')
      .select(`
        id,
        description,
        start_time,
        end_time,
        duration_minutes,
        billable,
        created_at,
        updated_at,
        user:users!project_time_entries_user_id_fkey(id, full_name, email),
        task:project_tasks(id, title)
      `)
      .eq('project_id', id)
      .eq('task_id', taskId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching task time entries:', error);
      return NextResponse.json({ error: 'Failed to fetch time entries' }, { status: 500 });
    }

    return NextResponse.json(timeEntries || []);

  } catch (error) {
    console.error('Error in task time entries GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
