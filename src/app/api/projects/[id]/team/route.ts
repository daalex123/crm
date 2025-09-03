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

    // Fetch project team members
    const { data: teamMembers, error } = await supabase
      .from('project_team_members')
      .select(`
        id,
        role,
        assigned_at,
        is_active,
        user:users!project_team_members_user_id_fkey(id, full_name, email, avatar_url),
        assigned_by_user:users!project_team_members_assigned_by_fkey(id, full_name, email)
      `)
      .eq('project_id', id)
      .eq('is_active', true)
      .order('assigned_at', { ascending: false });

    if (error) {
      console.error('Error fetching project team:', error);
      return NextResponse.json({ error: 'Failed to fetch project team' }, { status: 500 });
    }

    return NextResponse.json(teamMembers || []);

  } catch (error) {
    console.error('Error in project team GET:', error);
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

    // Check if user has permission to manage project team
    try {
      const canManageTeam = await hasPermission('projects.manage_team');
      if (!canManageTeam) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { user_id, role } = body;

    // Validate required fields
    if (!user_id || !role) {
      return NextResponse.json({ error: 'User ID and role are required' }, { status: 400 });
    }

    // Check if user is already a team member
    const { data: existingMember } = await supabase
      .from('project_team_members')
      .select('id')
      .eq('project_id', id)
      .eq('user_id', user_id)
      .eq('is_active', true)
      .single();

    if (existingMember) {
      return NextResponse.json({ error: 'User is already a team member' }, { status: 400 });
    }

    // Add team member
    const { data: teamMember, error } = await supabase
      .from('project_team_members')
      .insert({
        project_id: id,
        user_id,
        role,
        assigned_by: user.id
      })
      .select(`
        id,
        role,
        assigned_at,
        is_active,
        user:users!project_team_members_user_id_fkey(id, full_name, email, avatar_url),
        assigned_by_user:users!project_team_members_assigned_by_fkey(id, full_name, email)
      `)
      .single();

    if (error) {
      console.error('Error adding team member:', error);
      return NextResponse.json({ error: 'Failed to add team member' }, { status: 500 });
    }

    return NextResponse.json(teamMember, { status: 201 });

  } catch (error) {
    console.error('Error in project team POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
