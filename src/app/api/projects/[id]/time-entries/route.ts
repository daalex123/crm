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

    // Fetch project time entries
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
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching project time entries:', error);
      return NextResponse.json({ error: 'Failed to fetch time entries' }, { status: 500 });
    }

    return NextResponse.json(timeEntries || []);

  } catch (error) {
    console.error('Error in project time entries GET:', error);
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

    // Validate that the current user exists in the users table
    const { data: currentUserExists, error: userCheckError } = await supabase
      .from('users')
      .select('id')
      .eq('id', user.id)
      .single();

    // If user doesn't exist in users table, try to create them
    if (userCheckError || !currentUserExists) {
      console.log('Current user not found in users table, attempting to create...');
      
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
      } else {
        console.log('Successfully created user in users table');
      }
    }

    // Create time entry
    const { data: timeEntry, error } = await supabase
      .from('project_time_entries')
      .insert({
        project_id: id,
        task_id,
        user_id: user.id,
        description,
        start_time,
        end_time,
        duration_minutes,
        billable: billable !== undefined ? billable : true
      })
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
      console.error('Error creating time entry:', error);
      return NextResponse.json({ error: 'Failed to create time entry' }, { status: 500 });
    }

    return NextResponse.json(timeEntry, { status: 201 });

  } catch (error) {
    console.error('Error in project time entries POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
