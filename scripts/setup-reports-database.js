const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration. Please check your .env.local file.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function runSQLFile(filePath) {
  try {
    console.log(`\n📄 Running ${filePath}...`);
    const sql = fs.readFileSync(filePath, 'utf8');
    
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
      console.error(`❌ Error running ${filePath}:`, error);
      return false;
    }
    
    console.log(`✅ ${filePath} completed successfully`);
    return true;
  } catch (err) {
    console.error(`❌ Error reading/running ${filePath}:`, err.message);
    return false;
  }
}

async function setupReportsDatabase() {
  console.log('🚀 Setting up Reports Database...\n');
  
  const files = [
    'database/reports-rls-policies.sql',
    'database/setup-reports-permissions.sql'
  ];
  
  let allSuccess = true;
  
  for (const file of files) {
    const filePath = path.join(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      const success = await runSQLFile(filePath);
      if (!success) {
        allSuccess = false;
      }
    } else {
      console.error(`❌ File not found: ${filePath}`);
      allSuccess = false;
    }
  }
  
  if (allSuccess) {
    console.log('\n🎉 Reports database setup completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Restart your Next.js development server');
    console.log('2. Test the reports functionality');
    console.log('3. Verify that users can access reports based on their permissions');
  } else {
    console.log('\n❌ Reports database setup failed. Please check the errors above.');
    process.exit(1);
  }
}

// Run the setup
setupReportsDatabase().catch(console.error);
