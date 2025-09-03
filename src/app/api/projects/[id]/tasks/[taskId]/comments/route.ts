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

    // Fetch task comments
    const { data: comments, error } = await supabase
      .from('project_comments')
      .select(`
        id,
        content,
        parent_comment_id,
        created_at,
        updated_at,
        author:users!project_comments_author_id_fkey(id, full_name, email, avatar_url)
      `)
      .eq('project_id', id)
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching task comments:', error);
      return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
    }

    return NextResponse.json(comments || []);

  } catch (error) {
    console.error('Error in task comments GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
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

    // Check if user has permission to read projects (basic permission for commenting)
    try {
      const canReadProjects = await hasPermission('projects.read');
      if (!canReadProjects) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { content, parent_comment_id } = body;

    // Validate required fields
    if (!content) {
      return NextResponse.json({ error: 'Comment content is required' }, { status: 400 });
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

    // Create comment
    const { data: comment, error } = await supabase
      .from('project_comments')
      .insert({
        project_id: id,
        task_id: taskId,
        content,
        parent_comment_id: parent_comment_id || null,
        author_id: user.id
      })
      .select(`
        id,
        content,
        parent_comment_id,
        created_at,
        updated_at,
        author:users!project_comments_author_id_fkey(id, full_name, email, avatar_url)
      `)
      .single();

    if (error) {
      console.error('Error creating comment:', error);
      return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
    }

    return NextResponse.json(comment, { status: 201 });

  } catch (error) {
    console.error('Error in task comments POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
