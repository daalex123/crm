#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const envPath = path.join(process.cwd(), '.env.local');

console.log('🔍 Checking Supabase environment configuration...\n');

// Check if .env.local exists
if (!fs.existsSync(envPath)) {
  console.log('❌ .env.local file not found');
  console.log('📝 Please create a .env.local file in your project root with the following content:\n');
  console.log('# Supabase Configuration');
  console.log('NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co');
  console.log('NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here');
  console.log('SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here\n');
  console.log('💡 Replace the values with your actual Supabase project credentials.');
  console.log('📖 Follow the setup guide at http://localhost:3000/setup');
  process.exit(1);
}

// Read and parse .env.local
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

// Check required variables
const requiredVars = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY'
];

let allConfigured = true;

console.log('📋 Environment Variables Status:\n');

requiredVars.forEach(varName => {
  const value = envVars[varName];
  if (value && value !== `your_${varName.toLowerCase().replace('next_public_supabase_', '').replace('_', '_')}_here`) {
    console.log(`✅ ${varName}: Configured`);
  } else {
    console.log(`❌ ${varName}: Not configured or using placeholder value`);
    allConfigured = false;
  }
});

console.log('');

if (allConfigured) {
  console.log('🎉 All Supabase environment variables are configured!');
  console.log('🚀 You can now start your development server with: npm run dev');
} else {
  console.log('⚠️  Some environment variables are missing or not properly configured.');
  console.log('📖 Please follow the setup guide at http://localhost:3000/setup');
  console.log('🔗 Or visit: https://supabase.com/dashboard/project/_/settings/api');
  process.exit(1);
}
