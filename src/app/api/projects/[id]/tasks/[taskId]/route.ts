import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { updateProjectProgress } from '@/lib/project-progress';

export async function PUT(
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

    // Check if user has permission to manage tasks
    try {
      const canManageTasks = await hasPermission('projects.manage_tasks');
      if (!canManageTasks) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { 
      title, 
      description, 
      status, 
      priority, 
      due_date, 
      assigned_to, 
      milestone_id,
      estimated_hours,
      actual_hours
    } = body;

    // Validate required fields
    if (!title) {
      return NextResponse.json({ error: 'Task title is required' }, { status: 400 });
    }

    // Update task
    const { data: task, error } = await supabase
      .from('project_tasks')
      .update({
        title,
        description,
        status,
        priority,
        due_date,
        assigned_to,
        milestone_id,
        estimated_hours,
        actual_hours,
        updated_at: new Date().toISOString()
      })
      .eq('id', taskId)
      .eq('project_id', id)
      .select(`
        id,
        title,
        description,
        status,
        priority,
        due_date,
        assigned_to,
        estimated_hours,
        actual_hours,
        created_at,
        updated_at,
        milestone:project_milestones(id, name),
        assigned_user:users!project_tasks_assigned_to_fkey(id, full_name, email, avatar_url),
        created_by_user:users!project_tasks_created_by_fkey(id, full_name, email)
      `)
      .single();

    if (error) {
      console.error('Error updating task:', error);
      return NextResponse.json({ error: 'Failed to update task' }, { status: 500 });
    }

    // Update project progress after task update
    try {
      await updateProjectProgress(id);
    } catch (progressError) {
      console.error('Error updating project progress:', progressError);
      // Don't fail the request if progress update fails
    }

    return NextResponse.json(task);

  } catch (error) {
    console.error('Error in task PUT:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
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

    // Check if user has permission to manage tasks
    try {
      const canManageTasks = await hasPermission('projects.manage_tasks');
      if (!canManageTasks) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Delete task
    const { error } = await supabase
      .from('project_tasks')
      .delete()
      .eq('id', taskId)
      .eq('project_id', id);

    if (error) {
      console.error('Error deleting task:', error);
      return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
    }

    // Update project progress after task deletion
    try {
      await updateProjectProgress(id);
    } catch (progressError) {
      console.error('Error updating project progress:', progressError);
      // Don't fail the request if progress update fails
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error in task DELETE:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
