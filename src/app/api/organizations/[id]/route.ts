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
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to read organizations
    try {
      const canReadOrganizations = await hasPermission('organizations.read');
      if (!canReadOrganizations) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Fetch organization
    const { data: organization, error } = await supabase
      .from('organizations')
      .select(`
        id,
        name,
        description,
        website,
        email,
        phone,
        address,
        industry,
        size,
        logo_url,
        settings,
        status,
        created_at,
        updated_at,
        created_by,
        created_by_user:users!organizations_created_by_fkey(id, full_name, email)
      `)
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching organization:', error);
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
    }

    return NextResponse.json(organization);

  } catch (error) {
    console.error('Error in organization GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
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
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to update organizations
    try {
      const canUpdateOrganizations = await hasPermission('organizations.update');
      if (!canUpdateOrganizations) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    const body = await request.json();
    const { 
      name, 
      description, 
      website, 
      email, 
      phone, 
      address, 
      industry, 
      size, 
      logo_url, 
      settings,
      status
    } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Organization name is required' }, { status: 400 });
    }

    // Update organization
    const { data: organization, error } = await supabase
      .from('organizations')
      .update({
        name,
        description,
        website,
        email,
        phone,
        address,
        industry,
        size,
        logo_url,
        settings,
        status,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select(`
        id,
        name,
        description,
        website,
        email,
        phone,
        address,
        industry,
        size,
        logo_url,
        settings,
        status,
        created_at,
        updated_at,
        created_by,
        created_by_user:users!organizations_created_by_fkey(id, full_name, email)
      `)
      .single();

    if (error) {
      console.error('Error updating organization:', error);
      return NextResponse.json({ error: 'Failed to update organization' }, { status: 500 });
    }

    return NextResponse.json(organization);

  } catch (error) {
    console.error('Error in organization PUT:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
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
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user has permission to delete organizations
    try {
      const canDeleteOrganizations = await hasPermission('organizations.delete');
      if (!canDeleteOrganizations) {
        return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
      }
    } catch (permError) {
      console.error('Permission check failed:', permError);
      return NextResponse.json({ error: 'Permission check failed' }, { status: 403 });
    }

    // Check if organization exists
    const { data: existingOrg, error: fetchError } = await supabase
      .from('organizations')
      .select('id, name')
      .eq('id', id)
      .single();

    if (fetchError || !existingOrg) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
    }

    // Delete organization (this will cascade delete organization_members due to foreign key)
    const { error } = await supabase
      .from('organizations')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting organization:', error);
      return NextResponse.json({ error: 'Failed to delete organization' }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: `Organization "${existingOrg.name}" deleted successfully` 
    });

  } catch (error) {
    console.error('Error in organization DELETE:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
