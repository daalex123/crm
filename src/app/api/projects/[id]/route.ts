import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { Project } from '@/types';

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

    // Fetch project with all related data
    const { data: project, error } = await supabase
      .from('projects')
      .select(`
        *,
        client:customers(id, name, email, company, phone, industry),
        project_manager:users!projects_project_manager_id_fkey(id, full_name, email, avatar_url),
        team_members:project_team_members(
          id,
          role,
          assigned_at,
          is_active,
          user:users!project_team_members_user_id_fkey(id, full_name, email, avatar_url)
        ),
        milestones:project_milestones(
          id,
          name,
          description,
          due_date,
          completed_date,
          status,
          created_at,
          updated_at
        ),
        tasks:project_tasks(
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
          assigned_user:users!project_tasks_assigned_to_fkey(id, full_name, email, avatar_url)
        )
      `)
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error) {
      console.error('Error fetching project:', error);
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Project not found' }, { status: 404 });
      }
      return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 });
    }

    return NextResponse.json(project);

  } catch (error) {
    console.error('Error in project GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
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

    // Check if user has permission to update projects
    try {
      const canUpdateProjects = await hasPermission('projects.update');
      if (!canUpdateProjects) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { 
      name, 
      description, 
      status, 
      priority, 
      start_date, 
      end_date, 
      budget, 
      actual_cost,
      progress,
      client_id, 
      project_manager_id 
    } = body;

    // Update project
    const { data: project, error } = await supabase
      .from('projects')
      .update({
        name,
        description,
        status,
        priority,
        start_date,
        end_date,
        budget,
        actual_cost,
        progress,
        client_id,
        project_manager_id,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        *,
        client:customers(id, name, email, company),
        project_manager:users!projects_project_manager_id_fkey(id, full_name, email)
      `)
      .single();

    if (error) {
      console.error('Error updating project:', error);
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Project not found' }, { status: 404 });
      }
      return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
    }

    return NextResponse.json(project);

  } catch (error) {
    console.error('Error in project PUT:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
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

    // Check if user has permission to delete projects
    try {
      const canDeleteProjects = await hasPermission('projects.delete');
      if (!canDeleteProjects) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Soft delete project (set is_active to false)
    const { error } = await supabase
      .from('projects')
      .update({ 
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (error) {
      console.error('Error deleting project:', error);
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Project not found' }, { status: 404 });
      }
      return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Project deleted successfully' });

  } catch (error) {
    console.error('Error in project DELETE:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
