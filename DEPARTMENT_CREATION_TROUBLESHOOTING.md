# Department Creation Troubleshooting Guide

## Issue: POST /api/departments 400 Error

If you're getting a 400 error when trying to create a department, follow these steps to diagnose and fix the issue.

## 🔍 **Step 1: Check the Console Logs**

The enhanced API now includes detailed logging. Check your browser's developer console and server logs for:

1. **Form data being submitted**: Look for "Form values being submitted:"
2. **API request data**: Look for "Creating department with data:"
3. **Database errors**: Look for "Error creating department:" with detailed error codes

## 🔧 **Step 2: Run Database Debug Script**

Execute this SQL script in your Supabase SQL editor to check the database state:

```sql
-- Copy and paste database/debug-department-creation.sql
```

This will show you:
- Table structure
- Foreign key constraints
- User count
- Department count
- RLS policies

## 🚀 **Step 3: Test with Simple API**

Try creating a department using the test endpoint:

```javascript
// In browser console or test script
fetch('/api/departments/test', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'Test Department' })
})
.then(r => r.json())
.then(console.log);
```

## 🐛 **Common Issues and Solutions**

### Issue 1: "Department name is required"
**Cause**: Empty or missing name field
**Solution**: Ensure the form has a valid name

### Issue 2: "Department with this name already exists"
**Cause**: Duplicate department name
**Solution**: Use a different name or check existing departments

### Issue 3: "Invalid manager or parent department reference"
**Cause**: Invalid UUID references
**Solution**: 
- Ensure manager_id exists in users table
- Ensure parent_department_id exists in departments table
- Or leave these fields empty

### Issue 4: "Failed to validate department name"
**Cause**: Database connection or permission issues
**Solution**: Run the relationship fix script

### Issue 5: "Permission check failed"
**Cause**: Missing department permissions
**Solution**: Run the permission setup script

## 📋 **Step 4: Verify Database Setup**

Make sure you've run the complete setup:

```sql
-- Run this in Supabase SQL editor
-- Copy and paste database/complete-relationship-fix.sql
```

## 🔍 **Step 5: Check Form Validation**

The form now includes these validations:
- Name is required and not empty
- Name must be 2-255 characters
- Description is optional
- Manager and parent department are optional

## 📊 **Step 6: Monitor Network Tab**

In your browser's developer tools:
1. Go to Network tab
2. Try creating a department
3. Look at the POST request to `/api/departments`
4. Check the request payload and response

## 🛠️ **Step 7: Enhanced Error Messages**

The API now provides specific error messages for:
- **23503**: Foreign key constraint violation
- **23505**: Unique constraint violation
- **PGRST116**: No rows returned (expected for new departments)

## 🔄 **Step 8: Fallback Options**

If the main API fails, the department page will:
1. Try the simple API first
2. Fall back to the complex API
3. Show detailed error messages

## 📝 **Debugging Checklist**

- [ ] Check browser console for form data
- [ ] Check server logs for API errors
- [ ] Run database debug script
- [ ] Test with simple API endpoint
- [ ] Verify database setup is complete
- [ ] Check user permissions
- [ ] Verify foreign key constraints exist
- [ ] Test with minimal data (name only)

## 🆘 **Still Having Issues?**

If you're still getting 400 errors after following these steps:

1. **Share the console logs** - Both browser and server
2. **Share the database debug results**
3. **Try the test API endpoint** and share results
4. **Check if the departments table exists** and has the right structure

The enhanced error handling should now provide much more specific information about what's causing the 400 error.
