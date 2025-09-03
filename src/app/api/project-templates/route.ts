import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function GET() {
  try {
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

    // Fetch project templates (public templates + user's private templates)
    const { data: templates, error } = await supabase
      .from('project_templates')
      .select(`
        id,
        name,
        description,
        template_data,
        is_public,
        created_at,
        updated_at,
        created_by_user:users!project_templates_created_by_fkey(id, full_name, email)
      `)
      .or(`is_public.eq.true,created_by.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching project templates:', error);
      return NextResponse.json({ error: 'Failed to fetch templates' }, { status: 500 });
    }

    return NextResponse.json(templates || []);

  } catch (error) {
    console.error('Error in project templates GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to manage templates
    try {
      const canManageTemplates = await hasPermission('projects.manage_templates');
      if (!canManageTemplates) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, template_data, is_public } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Template name is required' }, { status: 400 });
    }

    if (!template_data) {
      return NextResponse.json({ error: 'Template data is required' }, { status: 400 });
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

    // Create template
    const { data: template, error } = await supabase
      .from('project_templates')
      .insert({
        name,
        description,
        template_data,
        is_public: is_public || false,
        created_by: user.id
      })
      .select(`
        id,
        name,
        description,
        template_data,
        is_public,
        created_at,
        updated_at,
        created_by_user:users!project_templates_created_by_fkey(id, full_name, email)
      `)
      .single();

    if (error) {
      console.error('Error creating template:', error);
      return NextResponse.json({ error: 'Failed to create template' }, { status: 500 });
    }

    return NextResponse.json(template, { status: 201 });

  } catch (error) {
    console.error('Error in project templates POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
