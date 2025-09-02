# Supabase Database Setup Guide

## 1. Create Database Tables

### Option A: Using Supabase Dashboard (Recommended)

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor**
3. Copy and paste the contents of `database/schema.sql`
4. Click **Run** to execute the SQL

### Option B: Using Supabase CLI

```bash
# Install Supabase CLI (if not already installed)
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_REF

# Run the schema
supabase db reset
```

## 2. Set Up Row Level Security (RLS)

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the contents of `database/rls-policies.sql`
3. Click **Run** to execute the RLS policies

## 3. Verify Setup

### Check Tables Created
Go to **Table Editor** and verify these tables exist:
- `customers`
- `contacts`
- `deals`
- `tasks`
- `activities`

### Check RLS Policies
Go to **Authentication** → **Policies** and verify RLS is enabled for all tables.

## 4. Test the Integration

1. Start your development server: `npm run dev`
2. Log in to your application
3. Navigate to the Customers page
4. Try creating, editing, and deleting customers

## 5. Database Schema Overview

### Customers Table
- `id` (UUID, Primary Key)
- `name` (VARCHAR, Required)
- `email` (VARCHAR, Unique, Required)
- `phone` (VARCHAR, Optional)
- `company` (VARCHAR, Optional)
- `industry` (VARCHAR, Optional)
- `status` (VARCHAR, Default: 'active')
- `notes` (TEXT, Optional)
- `address` (JSONB, Optional)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)
- `user_id` (UUID, Foreign Key to auth.users)

### Key Features
- **User Isolation**: Each user can only see their own customers
- **Automatic Timestamps**: `created_at` and `updated_at` are managed automatically
- **JSONB Address**: Flexible address storage
- **Foreign Key Constraints**: Proper relationships between tables

## 6. Troubleshooting

### Common Issues

#### "Table doesn't exist" Error
- Make sure you ran the schema.sql file
- Check that you're connected to the correct Supabase project

#### "Permission denied" Error
- Make sure RLS policies are set up correctly
- Verify the user is authenticated

#### "Foreign key constraint" Error
- Make sure the `user_id` is properly set when creating records
- Check that the user exists in the auth.users table

### Debugging Steps

1. **Check Authentication**:
   ```sql
   SELECT auth.uid();
   ```

2. **Check User Data**:
   ```sql
   SELECT * FROM auth.users WHERE id = auth.uid();
   ```

3. **Check Customer Data**:
   ```sql
   SELECT * FROM customers WHERE user_id = auth.uid();
   ```

## 7. Next Steps

After setting up the database:

1. **Test CRUD Operations**: Create, read, update, delete customers
2. **Set Up Other Tables**: Repeat for contacts, deals, tasks, activities
3. **Add Sample Data**: Use the Supabase dashboard to add test data
4. **Configure Email Templates**: Set up email verification in Supabase Auth

## 8. Production Considerations

### Security
- RLS policies ensure data isolation
- All API routes check authentication
- User ID is automatically set from JWT token

### Performance
- Indexes are created for common queries
- Foreign key constraints maintain data integrity
- JSONB fields allow flexible data storage

### Scalability
- UUID primary keys prevent conflicts
- Proper indexing for large datasets
- Efficient queries with user_id filtering

For more information, visit the [Supabase Documentation](https://supabase.com/docs).
