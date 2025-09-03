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

    // Fetch the department with related data
    const { data: department, error } = await supabase
      .from('departments')
      .select(`
        *,
        manager:users!departments_manager_id_fkey(id, full_name, email),
        parent_department:departments!departments_parent_department_id_fkey(id, name),
        sub_departments:departments!departments_parent_department_id_fkey(id, name, description, is_active),
        users:user_departments!user_departments_department_id_fkey(
          id,
          role,
          is_active,
          assigned_at,
          user:users!user_departments_user_id_fkey(id, full_name, email)
        )
      `)
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (error) {
      console.error('Error fetching department:', error);
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Department not found' }, { status: 404 });
      }
      return NextResponse.json({ error: 'Failed to fetch department' }, { status: 500 });
    }

    // Add user count
    const departmentWithCount = {
      ...department,
      user_count: department.users?.filter((u: any) => u.is_active).length || 0
    };

    return NextResponse.json(departmentWithCount);

  } catch (error) {
    console.error('Error fetching department:', error);
    return NextResponse.json({ error: 'Failed to fetch department' }, { status: 500 });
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
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to update departments
    try {
      const canUpdateDepartments = await hasPermission('departments.update');
      if (!canUpdateDepartments) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, manager_id, parent_department_id } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Department name is required' }, { status: 400 });
    }

    // Check if department exists
    const { data: existingDept } = await supabase
      .from('departments')
      .select('id')
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (!existingDept) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    // Check if another department with same name already exists (excluding current one)
    const { data: duplicateDept } = await supabase
      .from('departments')
      .select('id')
      .eq('name', name)
      .eq('is_active', true)
      .neq('id', id)
      .single();

    if (duplicateDept) {
      return NextResponse.json({ error: 'Department with this name already exists' }, { status: 400 });
    }

    // Update the department (without complex relationships for now)
    const { data: department, error: updateError } = await supabase
      .from('departments')
      .update({
        name,
        description,
        manager_id,
        parent_department_id,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) {
      console.error('Error updating department:', updateError);
      return NextResponse.json({ error: 'Failed to update department' }, { status: 500 });
    }

    return NextResponse.json(department);

  } catch (error) {
    console.error('Error updating department:', error);
    return NextResponse.json({ error: 'Failed to update department' }, { status: 500 });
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
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to delete departments
    try {
      const canDeleteDepartments = await hasPermission('departments.delete');
      if (!canDeleteDepartments) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Check if department exists
    const { data: existingDept } = await supabase
      .from('departments')
      .select('id')
      .eq('id', id)
      .eq('is_active', true)
      .single();

    if (!existingDept) {
      return NextResponse.json({ error: 'Department not found' }, { status: 404 });
    }

    // Check if department has active users
    const { data: activeUsers } = await supabase
      .from('user_departments')
      .select('id')
      .eq('department_id', id)
      .eq('is_active', true)
      .limit(1);

    if (activeUsers && activeUsers.length > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete department with active users. Please reassign users first.' 
      }, { status: 400 });
    }

    // Check if department has sub-departments
    const { data: subDepartments } = await supabase
      .from('departments')
      .select('id')
      .eq('parent_department_id', id)
      .eq('is_active', true)
      .limit(1);

    if (subDepartments && subDepartments.length > 0) {
      return NextResponse.json({ 
        error: 'Cannot delete department with sub-departments. Please delete or reassign sub-departments first.' 
      }, { status: 400 });
    }

    // Soft delete the department
    const { error: deleteError } = await supabase
      .from('departments')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (deleteError) {
      console.error('Error deleting department:', deleteError);
      return NextResponse.json({ error: 'Failed to delete department' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Department deleted successfully' });

  } catch (error) {
    console.error('Error deleting department:', error);
    return NextResponse.json({ error: 'Failed to delete department' }, { status: 500 });
  }
}
