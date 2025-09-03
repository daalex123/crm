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
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to read departments
    try {
      const canReadDepartments = await hasPermission('departments.read');
      if (!canReadDepartments) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed, allowing access:', permError);
    }

    // Fetch users in the department
    const { data: userDepartments, error } = await supabase
      .from('user_departments')
      .select(`
        id,
        role,
        is_active,
        assigned_at,
        user:users!user_departments_user_id_fkey(id, full_name, email, avatar_url)
      `)
      .eq('department_id', id)
      .eq('is_active', true)
      .order('assigned_at', { ascending: false });

    if (error) {
      console.error('Error fetching department users:', error);
      return NextResponse.json({ error: 'Failed to fetch department users' }, { status: 500 });
    }

    return NextResponse.json(userDepartments || []);

  } catch (error) {
    console.error('Error fetching department users:', error);
    return NextResponse.json({ error: 'Failed to fetch department users' }, { status: 500 });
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
    const { user_id, role = 'member' } = body;

    // Validate required fields
    if (!user_id) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Validate role
    if (!['member', 'manager', 'head'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role. Must be member, manager, or head' }, { status: 400 });
    }

    // Check if department exists
    const { data: department } = await supabase
      .from('departments')
      .select('id')
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (!department) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    // Check if user exists
    const { data: targetUser } = await supabase
      .from('users')
      .select('id')
      .eq('id', user_id)
      .eq('is_active', true)
      .single();

    if (!targetUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user is already assigned to this department
    const { data: existingAssignment } = await supabase
      .from('user_departments')
      .select('id, is_active')
      .eq('user_id', user_id)
      .eq('department_id', id)
      .single();

    if (existingAssignment) {
      if (existingAssignment.is_active) {
        return NextResponse.json({ error: 'User is already assigned to this department' }, { status: 400 });
      } else {
        // Reactivate the assignment
        const { data: reactivatedAssignment, error: reactivateError } = await supabase
          .from('user_departments')
          .update({
            role,
            is_active: true,
            assigned_by: user.id,
            assigned_at: new Date().toISOString(),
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

        if (reactivateError) {
          console.error('Error reactivating user assignment:', reactivateError);
          return NextResponse.json({ error: 'Failed to assign user to department' }, { status: 500 });
        }

        return NextResponse.json(reactivatedAssignment, { status: 201 });
      }
    }

    // Create new assignment
    const { data: userDepartment, error: createError } = await supabase
      .from('user_departments')
      .insert({
        user_id,
        department_id: id,
        role,
        assigned_by: user.id,
        is_active: true
      })
      .select(`
        id,
        role,
        is_active,
        assigned_at,
        user:users!user_departments_user_id_fkey(id, full_name, email, avatar_url)
      `)
      .single();

    if (createError) {
      console.error('Error creating user assignment:', createError);
      return NextResponse.json({ error: 'Failed to assign user to department' }, { status: 500 });
    }

    return NextResponse.json(userDepartment, { status: 201 });

  } catch (error) {
    console.error('Error assigning user to department:', error);
    return NextResponse.json({ error: 'Failed to assign user to department' }, { status: 500 });
  }
}
