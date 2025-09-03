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

    // Fetch project milestones
    const { data: milestones, error } = await supabase
      .from('project_milestones')
      .select(`
        id,
        name,
        description,
        due_date,
        completed_date,
        status,
        created_at,
        updated_at,
        tasks:project_tasks(
          id,
          title,
          status,
          priority,
          due_date,
          assigned_to,
          estimated_hours,
          actual_hours
        )
      `)
      .eq('project_id', id)
      .order('due_date', { ascending: true, nullsLast: true });

    if (error) {
      console.error('Error fetching project milestones:', error);
      return NextResponse.json({ error: 'Failed to fetch project milestones' }, { status: 500 });
    }

    return NextResponse.json(milestones || []);

  } catch (error) {
    console.error('Error in project milestones GET:', error);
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

    // Check if user has permission to manage milestones
    try {
      const canManageMilestones = await hasPermission('projects.manage_milestones');
      if (!canManageMilestones) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, due_date } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Milestone name is required' }, { status: 400 });
    }

    // Create milestone
    const { data: milestone, error } = await supabase
      .from('project_milestones')
      .insert({
        project_id: id,
        name,
        description,
        due_date,
        status: 'pending'
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating milestone:', error);
      return NextResponse.json({ error: 'Failed to create milestone' }, { status: 500 });
    }

    return NextResponse.json(milestone, { status: 201 });

  } catch (error) {
    console.error('Error in project milestones POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
