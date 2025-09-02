# Supabase Authentication Setup

## 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in to your account
3. Click "New Project"
4. Choose your organization
5. Enter project details:
   - Name: `crm-app` (or your preferred name)
   - Database Password: Choose a strong password
   - Region: Choose the closest region to your users
6. Click "Create new project"

## 2. Get Your Project Credentials

1. In your Supabase dashboard, go to **Settings** → **API**
2. Copy the following values:
   - **Project URL** (looks like: `https://your-project-id.supabase.co`)
   - **anon public** key (starts with `eyJ...`)
   - **service_role** key (starts with `eyJ...`)

## 3. Set Up Environment Variables

Create a `.env.local` file in your project root with the following content:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

Replace the values with your actual Supabase project credentials.

## 4. Configure Authentication Settings

In your Supabase dashboard:

1. Go to **Authentication** → **Settings**
2. Configure the following:
   - **Site URL**: `http://localhost:3000` (for development)
   - **Redirect URLs**: Add `http://localhost:3000/auth/callback`
   - **Email Templates**: Customize as needed

## 5. Enable Authentication Providers

1. Go to **Authentication** → **Providers**
2. Enable the providers you want to use:
   - **Email**: Enable for email/password authentication
   - **Google**: Enable for Google OAuth (optional)
   - **GitHub**: Enable for GitHub OAuth (optional)

## 6. Database Setup (Optional)

If you want to store additional user data:

1. Go to **Table Editor**
2. Create a `profiles` table with the following structure:
   ```sql
   CREATE TABLE profiles (
     id UUID REFERENCES auth.users(id) PRIMARY KEY,
     email TEXT,
     full_name TEXT,
     avatar_url TEXT,
     role TEXT DEFAULT 'user',
     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
   );
   ```

3. Enable Row Level Security (RLS):
   ```sql
   ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
   ```

4. Create policies:
   ```sql
   -- Users can view their own profile
   CREATE POLICY "Users can view own profile" ON profiles
     FOR SELECT USING (auth.uid() = id);

   -- Users can update their own profile
   CREATE POLICY "Users can update own profile" ON profiles
     FOR UPDATE USING (auth.uid() = id);
   ```

## 7. Test the Setup

1. Start your development server: `npm run dev`
2. Navigate to `http://localhost:3000`
3. You should be redirected to the login page
4. Try creating an account and logging in

## Troubleshooting

- **CORS errors**: Make sure your Site URL and Redirect URLs are correctly configured
- **Environment variables**: Ensure your `.env.local` file is in the project root and contains the correct values
- **Database connection**: Check that your Supabase project is active and the credentials are correct

For more information, visit the [Supabase Auth documentation](https://supabase.com/docs/guides/auth).
