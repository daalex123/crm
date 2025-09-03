import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { updateProjectProgress } from '@/lib/project-progress';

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

    // Fetch project tasks
    const { data: tasks, error } = await supabase
      .from('project_tasks')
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
      .eq('project_id', id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching project tasks:', error);
      return NextResponse.json({ error: 'Failed to fetch project tasks' }, { status: 500 });
    }

    return NextResponse.json(tasks || []);

  } catch (error) {
    console.error('Error in project tasks GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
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
      estimated_hours 
    } = body;

    // Validate required fields
    if (!title) {
      return NextResponse.json({ error: 'Task title is required' }, { status: 400 });
    }

    // Create task
    const { data: task, error } = await supabase
      .from('project_tasks')
      .insert({
        project_id: id,
        title,
        description,
        status: status || 'todo',
        priority: priority || 'medium',
        due_date,
        assigned_to,
        milestone_id,
        estimated_hours,
        created_by: user.id,
        actual_hours: 0
      })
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
      console.error('Error creating task:', error);
      return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
    }

    // Update project progress after task creation
    try {
      await updateProjectProgress(id);
    } catch (progressError) {
      console.error('Error updating project progress:', progressError);
      // Don't fail the request if progress update fails
    }

    return NextResponse.json(task, { status: 201 });

  } catch (error) {
    console.error('Error in project tasks POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
