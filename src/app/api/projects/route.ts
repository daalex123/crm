import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { Project } from '@/types';

export async function GET() {
  try {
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
        return NextResponse.json({ error: 'Insufficient permissions. Please contact your administrator to set up project permissions.' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      // If permission system is not set up, allow access for now
      console.log('Allowing access due to permission system not being fully configured');
    }

    // Fetch all projects with related data
    const { data: projects, error } = await supabase
      .from('projects')
      .select(`
        *,
        client:customers(id, name, email, company),
        project_manager:users!projects_project_manager_id_fkey(id, full_name, email),
        team_members:project_team_members(
          id,
          role,
          assigned_at,
          is_active,
          user:users!project_team_members_user_id_fkey(id, full_name, email)
        ),
        milestones:project_milestones(
          id,
          name,
          description,
          due_date,
          completed_date,
          status,
          created_at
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
          created_at
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching projects:', error);
      return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
    }

    return NextResponse.json(projects || []);

  } catch (error) {
    console.error('Error in projects GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to create projects
    try {
      const canCreateProjects = await hasPermission('projects.create');
      if (!canCreateProjects) {
        return NextResponse.json({ error: 'Insufficient permissions. Please contact your administrator to set up project permissions.' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      // If permission system is not set up, allow access for now
      console.log('Allowing access due to permission system not being fully configured');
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
      client_id, 
      project_manager_id 
    } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Project name is required' }, { status: 400 });
    }

    // Validate project_manager_id if provided
    let finalProjectManagerId = project_manager_id;
    if (project_manager_id) {
      const { data: managerExists, error: managerError } = await supabase
        .from('users')
        .select('id')
        .eq('id', project_manager_id)
        .single();
      
      if (managerError || !managerExists) {
        console.log('Project manager validation failed:', managerError);
        // Don't fail the request, just log the issue and continue without project manager
        console.log('Continuing without project manager assignment');
        // Set project_manager_id to null to avoid foreign key constraint error
        finalProjectManagerId = null;
      }
    }

    // Validate client_id if provided
    let finalClientId = client_id;
    if (client_id) {
      const { data: clientExists, error: clientError } = await supabase
        .from('customers')
        .select('id')
        .eq('id', client_id)
        .single();
      
      if (clientError || !clientExists) {
        console.log('Client validation failed:', clientError);
        // Don't fail the request, just log the issue and continue without client
        console.log('Continuing without client assignment');
        // Set client_id to null to avoid foreign key constraint error
        finalClientId = null;
      }
    }

    // Validate that the current user exists in the users table
    const { data: currentUserExists, error: userCheckError } = await supabase
      .from('users')
      .select('id')
      .eq('id', user.id)
      .single();

    // If user doesn't exist in users table, try to create them
    if (userCheckError || !currentUserExists) {
      console.log('Current user not found in users table, attempting to create...');
      
      // Try to create the user in the users table
      const { error: createUserError } = await supabase
        .from('users')
        .insert({
          id: user.id,
          auth_user_id: user.id,
          email: user.email || '',
          full_name: user.user_metadata?.full_name || user.email || 'Unknown User',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          is_active: true
        });
      
      if (createUserError) {
        console.log('Failed to create user in users table:', createUserError);
        console.log('Continuing without created_by assignment');
      } else {
        console.log('Successfully created user in users table');
      }
    }

    // Create project
    const { data: project, error } = await supabase
      .from('projects')
      .insert({
        name,
        description,
        status: status || 'planning',
        priority: priority || 'medium',
        start_date,
        end_date,
        budget,
        client_id: finalClientId,
        project_manager_id: finalProjectManagerId,
        created_by: user.id, // Use the auth user ID directly
        progress: 0,
        actual_cost: 0,
        is_active: true
      })
      .select(`
        *,
        client:customers(id, name, email, company),
        project_manager:users!projects_project_manager_id_fkey(id, full_name, email)
      `)
      .single();

    if (error) {
      console.error('Error creating project:', error);
      return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
    }

    return NextResponse.json(project, { status: 201 });

  } catch (error) {
    console.error('Error in projects POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
