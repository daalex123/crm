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

    // Fetch organizations
    const { data: organizations, error } = await supabase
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
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching organizations:', error);
      return NextResponse.json({ error: 'Failed to fetch organizations' }, { status: 500 });
    }

    return NextResponse.json(organizations || []);

  } catch (error) {
    console.error('Error in organizations GET:', error);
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

    // Check if user has permission to create organizations
    try {
      const canCreateOrganizations = await hasPermission('organizations.create');
      if (!canCreateOrganizations) {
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
      status = 'active'
    } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Organization name is required' }, { status: 400 });
    }

    // Create organization
    const { data: organization, error } = await supabase
      .from('organizations')
      .insert({
        name,
        description,
        website,
        email,
        phone,
        address,
        industry,
        size,
        logo_url,
        settings: settings || {
          timezone: 'UTC',
          currency: 'USD',
          date_format: 'MM/DD/YYYY',
          time_format: '12h',
          language: 'en',
          notifications: {
            email: true,
            sms: false,
            push: true
          },
          features: {
            projects: true,
            tasks: true,
            time_tracking: true,
            file_management: true,
            reporting: true
          }
        },
        status,
        created_by: user.id
      })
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
      console.error('Error creating organization:', error);
      return NextResponse.json({ error: 'Failed to create organization' }, { status: 500 });
    }

    // Add the creator as an owner member
    const { error: memberError } = await supabase
      .from('organization_members')
      .insert({
        organization_id: organization.id,
        user_id: user.id,
        role: 'owner',
        status: 'active',
        invited_by: user.id
      });

    if (memberError) {
      console.error('Error adding creator as organization member:', memberError);
      // Don't fail the request, just log the error
    }

    return NextResponse.json(organization, { status: 201 });

  } catch (error) {
    console.error('Error in organizations POST:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
