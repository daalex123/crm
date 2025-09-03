import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST() {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('Creating test data for user:', user.id);

    // Create a test customer
    const { data: customer, error: customerError } = await supabase
      .from('customers')
      .insert({
        name: 'Test Customer',
        email: 'test@example.com',
        company: 'Test Company',
        status: 'active',
        user_id: user.id
      })
      .select()
      .single();

    if (customerError) {
      console.error('Customer creation error:', customerError);
      return NextResponse.json({ error: 'Failed to create customer', details: customerError }, { status: 500 });
    }

    // Create a test project
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert({
        name: 'Test Project',
        description: 'A test project for dashboard',
        status: 'active',
        budget: 10000,
        actual_cost: 5000,
        client_id: customer.id,
        created_by: user.id
      })
      .select()
      .single();

    if (projectError) {
      console.error('Project creation error:', projectError);
      return NextResponse.json({ error: 'Failed to create project', details: projectError }, { status: 500 });
    }

    // Create a test deal
    const { data: deal, error: dealError } = await supabase
      .from('deals')
      .insert({
        title: 'Test Deal',
        description: 'A test deal for dashboard',
        value: 5000,
        stage: 'prospect',
        customer_id: customer.id,
        user_id: user.id
      })
      .select()
      .single();

    if (dealError) {
      console.error('Deal creation error:', dealError);
      return NextResponse.json({ error: 'Failed to create deal', details: dealError }, { status: 500 });
    }

    // Create a test task
    const { data: task, error: taskError } = await supabase
      .from('tasks')
      .insert({
        title: 'Test Task',
        description: 'A test task for dashboard',
        status: 'pending',
        priority: 'medium',
        customer_id: customer.id,
        user_id: user.id
      })
      .select()
      .single();

    if (taskError) {
      console.error('Task creation error:', taskError);
      return NextResponse.json({ error: 'Failed to create task', details: taskError }, { status: 500 });
    }

    return NextResponse.json({
      message: 'Test data created successfully',
      data: {
        customer,
        project,
        deal,
        task
      }
    });

  } catch (error) {
    console.error('Test data creation failed:', error);
    return NextResponse.json({ 
      error: 'Test data creation failed', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
