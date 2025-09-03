import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    
    // Get the current user first
    const { data: { user }, error: getUserError } = await supabase.auth.getUser();
    if (getUserError || !user) {
      return NextResponse.json({ error: 'Unauthorized', user: null }, { status: 401 });
    }

    console.log('Test DB - User:', user.id);

    // Test basic table access
    const [customersResult, projectsResult, dealsResult, tasksResult] = await Promise.all([
      supabase.from('customers').select('*').limit(5),
      supabase.from('projects').select('*').limit(5),
      supabase.from('deals').select('*').limit(5),
      supabase.from('tasks').select('*').limit(5)
    ]);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email
      },
      tables: {
        customers: {
          data: customersResult.data || [],
          error: customersResult.error,
          count: customersResult.data?.length || 0
        },
        projects: {
          data: projectsResult.data || [],
          error: projectsResult.error,
          count: projectsResult.data?.length || 0
        },
        deals: {
          data: dealsResult.data || [],
          error: dealsResult.error,
          count: dealsResult.data?.length || 0
        },
        tasks: {
          data: tasksResult.data || [],
          error: tasksResult.error,
          count: tasksResult.data?.length || 0
        }
      }
    });

  } catch (error) {
    console.error('Test DB Error:', error);
    return NextResponse.json({ 
      error: 'Database test failed', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}
