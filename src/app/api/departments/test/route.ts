import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    console.log('Test API received data:', body);

    // Test basic department creation without relationships
    const { data: department, error: createError } = await supabase
      .from('departments')
      .insert({
        name: body.name || 'Test Department',
        description: body.description || 'Test Description',
        created_by: user.id,
        is_active: true
      })
      .select('*')
      .single();

    if (createError) {
      console.error('Test creation error:', createError);
      return NextResponse.json({ 
        error: 'Test creation failed',
        details: createError 
      }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      department,
      message: 'Test department created successfully' 
    });

  } catch (error) {
    console.error('Test API error:', error);
    return NextResponse.json({ 
      error: 'Test API failed',
      details: error 
    }, { status: 500 });
  }
}
