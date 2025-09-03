import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; taskId: string }> }
) {
  try {
    const { id, taskId } = await params;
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

    // Fetch task files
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
      .eq('task_id', taskId)
      .order('uploaded_at', { ascending: false });

    if (error) {
      console.error('Error fetching task files:', error);
      return NextResponse.json({ error: 'Failed to fetch files' }, { status: 500 });
    }

    return NextResponse.json(files || []);

  } catch (error) {
    console.error('Error in task files GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
