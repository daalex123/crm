import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { updateProjectProgress } from '@/lib/project-progress';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; milestoneId: string }> }
) {
  try {
    const { id, milestoneId } = await params;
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
    const { name, description, due_date, status } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Milestone name is required' }, { status: 400 });
    }

    // Update milestone
    const { data: milestone, error } = await supabase
      .from('project_milestones')
      .update({
        name,
        description,
        due_date,
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', milestoneId)
      .eq('project_id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating milestone:', error);
      return NextResponse.json({ error: 'Failed to update milestone' }, { status: 500 });
    }

    // Update project progress after milestone update
    try {
      await updateProjectProgress(id);
    } catch (progressError) {
      console.error('Error updating project progress:', progressError);
      // Don't fail the request if progress update fails
    }

    return NextResponse.json(milestone);

  } catch (error) {
    console.error('Error in milestone PUT:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; milestoneId: string }> }
) {
  try {
    const { id, milestoneId } = await params;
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

    // Delete milestone
    const { error } = await supabase
      .from('project_milestones')
      .delete()
      .eq('id', milestoneId)
      .eq('project_id', id);

    if (error) {
      console.error('Error deleting milestone:', error);
      return NextResponse.json({ error: 'Failed to delete milestone' }, { status: 500 });
    }

    // Update project progress after milestone deletion
    try {
      await updateProjectProgress(id);
    } catch (progressError) {
      console.error('Error updating project progress:', progressError);
      // Don't fail the request if progress update fails
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error in milestone DELETE:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
