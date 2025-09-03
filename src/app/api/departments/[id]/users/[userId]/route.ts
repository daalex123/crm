import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const { id, userId } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to assign users to departments
    try {
      const canAssignUsers = await hasPermission('departments.assign_users');
      if (!canAssignUsers) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { role } = body;

    // Validate role
    if (!role || !['member', 'manager', 'head'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role. Must be member, manager, or head' }, { status: 400 });
    }

    // Check if assignment exists
    const { data: existingAssignment } = await supabase
      .from('user_departments')
      .select('id')
      .eq('user_id', userId)
      .eq('department_id', id)
      .eq('is_active', true)
      .single();

    if (!existingAssignment) {
      return NextResponse.json({ error: 'User assignment not found' }, { status: 404 });
    }

    // Update the assignment
    const { data: userDepartment, error: updateError } = await supabase
      .from('user_departments')
      .update({
        role,
        updated_at: new Date().toISOString()
      })
      .eq('id', existingAssignment.id)
      .select(`
        id,
        role,
        is_active,
        assigned_at,
        user:users!user_departments_user_id_fkey(id, full_name, email, avatar_url)
      `)
      .single();

    if (updateError) {
      console.error('Error updating user assignment:', updateError);
      return NextResponse.json({ error: 'Failed to update user assignment' }, { status: 500 });
    }

    return NextResponse.json(userDepartment);

  } catch (error) {
    console.error('Error updating user assignment:', error);
    return NextResponse.json({ error: 'Failed to update user assignment' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  try {
    const { id, userId } = await params;
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to assign users to departments
    try {
      const canAssignUsers = await hasPermission('departments.assign_users');
      if (!canAssignUsers) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Check if assignment exists
    const { data: existingAssignment } = await supabase
      .from('user_departments')
      .select('id')
      .eq('user_id', userId)
      .eq('department_id', id)
      .eq('is_active', true)
      .single();

    if (!existingAssignment) {
      return NextResponse.json({ error: 'User assignment not found' }, { status: 404 });
    }

    // Soft delete the assignment
    const { error: deleteError } = await supabase
      .from('user_departments')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', existingAssignment.id);

    if (deleteError) {
      console.error('Error removing user assignment:', deleteError);
      return NextResponse.json({ error: 'Failed to remove user from department' }, { status: 500 });
    }

    return NextResponse.json({ message: 'User removed from department successfully' });

  } catch (error) {
    console.error('Error removing user from department:', error);
    return NextResponse.json({ error: 'Failed to remove user from department' }, { status: 500 });
  }
}
