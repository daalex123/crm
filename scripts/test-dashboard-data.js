const { createClient } = require('@supabase/supabase-js');

// You'll need to add your Supabase URL and anon key here
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testDatabase() {
  console.log('Testing database connection...');
  
  try {
    // Test basic connection
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    console.log('Auth status:', { user: user?.id, error: authError });
    
    if (!user) {
      console.log('No authenticated user. Testing with service role...');
      // You might need to use service role key for testing
      return;
    }

    // Test table access
    const tables = ['customers', 'contacts', 'deals', 'projects', 'project_tasks', 'tasks'];
    
    for (const table of tables) {
      try {
        const { data, error, count } = await supabase
          .from(table)
          .select('*', { count: 'exact' })
          .limit(5);
        
        console.log(`\n${table}:`, {
          count: count || 0,
          sampleData: data?.length || 0,
          error: error?.message || null
        });
        
        if (data && data.length > 0) {
          console.log('Sample record:', JSON.stringify(data[0], null, 2));
        }
      } catch (err) {
        console.error(`Error testing ${table}:`, err.message);
      }
    }
    
  } catch (error) {
    console.error('Database test failed:', error);
  }
}

testDatabase();
