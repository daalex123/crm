import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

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

    // Fetch project files
    const { data: files, error } = await supabase
      .from('project_files')
      .select(`
        id,
        file_name,
        file_path,
        file_size,
        file_type,
        uploaded_at,
        description,
        uploaded_by_user:users!project_files_uploaded_by_fkey(id, full_name, email),
        task:project_tasks(id, title)
      `)
      .eq('project_id', id)
      .is('task_id', null)
      .order('uploaded_at', { ascending: false });

    if (error) {
      console.error('Error fetching project files:', error);
      return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 });
    }

    return NextResponse.json(files || []);

  } catch (error) {
    console.error('Error in project files GET:', error);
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

    // Check if user has permission to manage files
    try {
      const canManageFiles = await hasPermission('projects.manage_files');
      if (!canManageFiles) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File;
    const taskId = formData.get('task_id') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size must be less than 10MB' }, { status: 400 });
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

    // Create upload directory if it doesn't exist
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'projects', id);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const fileExtension = file.name.split('.').pop();
    const fileName = `${timestamp}_${file.name}`;
    const filePath = join(uploadDir, fileName);

    // Save file to filesystem
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // Save file record to database
    const { data: fileRecord, error } = await supabase
      .from('project_files')
      .insert({
        project_id: id,
        task_id: taskId || null,
        file_name: file.name,
        file_path: `/uploads/projects/${id}/${fileName}`,
        file_size: file.size,
        file_type: file.type,
        uploaded_by: user.id
      })
      .select(`
        id,
        file_name,
        file_path,
        file_size,
        file_type,
        uploaded_at,
        description,
        uploaded_by_user:users!project_files_uploaded_by_fkey(id, full_name, email),
        task:project_tasks(id, title)
      `)
      .single();

    if (error) {
      console.error('Error creating file record:', error);
      return NextResponse.json({ error: 'Failed to save file record' }, { status: 500 });
    }

    return NextResponse.json(fileRecord, { status: 201 });

  } catch (error) {
    console.error('Error in project files POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
