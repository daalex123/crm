import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; entryId: string }> }
) {
  try {
    const { id, entryId } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to manage time
    try {
      const canManageTime = await hasPermission('projects.manage_time');
      if (!canManageTime) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { 
      task_id, 
      description, 
      start_time, 
      end_time, 
      duration_minutes, 
      billable 
    } = body;

    // Update time entry
    const { data: timeEntry, error } = await supabase
      .from('project_time_entries')
      .update({
        task_id,
        description,
        start_time,
        end_time,
        duration_minutes,
        billable,
        updated_at: new Date().toISOString()
      })
      .eq('id', entryId)
      .eq('project_id', id)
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
      .single();

    if (error) {
      console.error('Error updating time entry:', error);
      return NextResponse.json({ error: 'Failed to update time entry' }, { status: 500 });
    }

    return NextResponse.json(timeEntry);

  } catch (error) {
    console.error('Error in time entry PUT:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; entryId: string }> }
) {
  try {
    const { id, entryId } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to manage time
    try {
      const canManageTime = await hasPermission('projects.manage_time');
      if (!canManageTime) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Delete time entry
    const { error } = await supabase
      .from('project_time_entries')
      .delete()
      .eq('id', entryId)
      .eq('project_id', id);

    if (error) {
      console.error('Error deleting time entry:', error);
      return NextResponse.json({ error: 'Failed to delete time entry' }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error in time entry DELETE:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
