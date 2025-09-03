import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { hasPermission } from '@/lib/permissions';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
  try {
    const { templateId } = await params;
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

    // Update template
    const { data: template, error } = await supabase
      .from('project_templates')
      .update({
        name,
        description,
        template_data,
        is_public: is_public || false,
        updated_at: new Date().toISOString()
      })
      .eq('id', templateId)
      .eq('created_by', user.id) // Only allow updating own templates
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
      console.error('Error updating template:', error);
      return NextResponse.json({ error: 'Failed to update template' }, { status: 500 });
    }

    return NextResponse.json(template);

  } catch (error) {
    console.error('Error in template PUT:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ templateId: string }> }
) {
  try {
    const { templateId } = await params;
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

    // Delete template (only own templates)
    const { error } = await supabase
      .from('project_templates')
      .delete()
      .eq('id', templateId)
      .eq('created_by', user.id);

    if (error) {
      console.error('Error deleting template:', error);
      return NextResponse.json({ error: 'Failed to delete template' }, { status: 500 });
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Error in template DELETE:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
