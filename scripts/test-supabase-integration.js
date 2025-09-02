#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  console.error('Please check your .env.local file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testSupabaseIntegration() {
  console.log('🔍 Testing Supabase Integration...\n');

  try {
    // Test 1: Check if we can connect to Supabase
    console.log('1. Testing Supabase connection...');
    const { data, error } = await supabase.from('customers').select('count').limit(1);
    
    if (error) {
      console.error('❌ Connection failed:', error.message);
      return false;
    }
    console.log('✅ Successfully connected to Supabase\n');

    // Test 2: Check if customers table exists and has correct structure
    console.log('2. Testing customers table structure...');
    const { data: customers, error: customersError } = await supabase
      .from('customers')
      .select('*')
      .limit(1);

    if (customersError) {
      console.error('❌ Customers table error:', customersError.message);
      if (customersError.message.includes('relation "customers" does not exist')) {
        console.error('💡 Please run the database schema setup first');
        console.error('   See SUPABASE_DATABASE_SETUP.md for instructions');
      }
      return false;
    }
    console.log('✅ Customers table exists and is accessible\n');

    // Test 3: Check RLS policies
    console.log('3. Testing Row Level Security...');
    const { data: rlsTest, error: rlsError } = await supabase
      .from('customers')
      .select('*');

    if (rlsError && rlsError.message.includes('permission denied')) {
      console.log('✅ RLS is properly configured (permission denied for unauthenticated user)');
    } else if (rlsError) {
      console.error('❌ RLS test failed:', rlsError.message);
      return false;
    } else {
      console.log('⚠️  RLS might not be properly configured (able to access data without auth)');
    }

    console.log('\n🎉 Supabase integration test completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Set up your database schema (see SUPABASE_DATABASE_SETUP.md)');
    console.log('2. Start your development server: npm run dev');
    console.log('3. Log in and test customer CRUD operations');
    
    return true;

  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
    return false;
  }
}

// Run the test
testSupabaseIntegration().then(success => {
  process.exit(success ? 0 : 1);
});
