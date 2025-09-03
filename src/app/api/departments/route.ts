import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { Department } from '@/types';

export async function GET() {
  try {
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

    // Fetch all departments with related data
    const { data: departments, error } = await supabase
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
          user:users!user_departments_user_id_fkey(id, full_name, email)
        )
      `)
      .eq('is_active', true)
      .order('name', { ascending: true });

    if (error) {
      console.error('Error fetching departments:', error);
      if (error.message.includes('relation "departments" does not exist')) {
        return NextResponse.json([]);
      }
      return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 });
    }

    // Add user count to each department
    const departmentsWithCounts = (departments || []).map(dept => ({
      ...dept,
      user_count: dept.users?.filter((u: any) => u.is_active).length || 0
    }));

    return NextResponse.json(departmentsWithCounts);

  } catch (error) {
    console.error('Error fetching departments:', error);
    return NextResponse.json({ error: 'Failed to fetch departments' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to create departments
    try {
      const canCreateDepartments = await hasPermission('departments.create');
      if (!canCreateDepartments) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, manager_id, parent_department_id } = body;

    console.log('Creating department with data:', { name, description, manager_id, parent_department_id });

    // Validate required fields
    if (!name || name.trim() === '') {
      return NextResponse.json({ error: 'Department name is required' }, { status: 400 });
    }

    // Validate name length
    if (name.length < 2) {
      return NextResponse.json({ error: 'Department name must be at least 2 characters' }, { status: 400 });
    }

    if (name.length > 255) {
      return NextResponse.json({ error: 'Department name must not exceed 255 characters' }, { status: 400 });
    }

    // Check if department with same name already exists
    const { data: existingDept, error: checkError } = await supabase
      .from('departments')
      .select('id')
      .eq('name', name)
      .eq('is_active', true)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      console.error('Error checking existing department:', checkError);
      return NextResponse.json({ error: 'Failed to validate department name' }, { status: 500 });
    }

    if (existingDept) {
      return NextResponse.json({ error: 'Department with this name already exists' }, { status: 400 });
    }

    // Create the department (without complex relationships for now)
    const { data: department, error: createError } = await supabase
      .from('departments')
      .insert({
        name: name.trim(),
        description: description?.trim() || null,
        manager_id: manager_id || null,
        parent_department_id: parent_department_id || null,
        created_by: user.id,
        is_active: true
      })
      .select('*')
      .single();

    if (createError) {
      console.error('Error creating department:', createError);
      console.error('Create error details:', {
        code: createError.code,
        message: createError.message,
        details: createError.details,
        hint: createError.hint
      });
      
      // Handle specific database errors
      if (createError.code === '23503') {
        return NextResponse.json({ 
          error: 'Invalid manager or parent department reference' 
        }, { status: 400 });
      }
      
      if (createError.code === '23505') {
        return NextResponse.json({ 
          error: 'Department with this name already exists' 
        }, { status: 400 });
      }
      
      return NextResponse.json({ 
        error: 'Failed to create department',
        details: createError.message 
      }, { status: 500 });
    }

    return NextResponse.json(department, { status: 201 });

  } catch (error) {
    console.error('Error creating department:', error);
    return NextResponse.json({ error: 'Failed to create department' }, { status: 500 });
  }
}
