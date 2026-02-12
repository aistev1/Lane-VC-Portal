# Quick Admin Fix

## The Problem
The `admin@lanevc.com` user doesn't exist in Supabase Authentication yet, so the SQL insert failed.

## Solution (Choose ONE):

### Option A: Create Admin User in Supabase Dashboard

1. **Go to**: https://supabase.com/dashboard/project/hmpysmclsnysxkksthff/auth/users
2. **Click**: "Add User" button (top right)
3. **Fill in**:
   - Email: `admin@lanevc.com`
   - Password: `admin123`
   - ✅ Check "Auto Confirm User"
4. **Click**: "Create"
5. **Copy the User ID** from the created user
6. **Go to SQL Editor**: https://supabase.com/dashboard/project/hmpysmclsnysxkksthff/sql/new
7. **Run this SQL** (replace `USER_ID_HERE` with the copied ID):

```sql
INSERT INTO profiles (id, email, role, name)
VALUES ('USER_ID_HERE', 'admin@lanevc.com', 'admin', 'Admin User');
```

### Option B: Use Your Current Logged-In Account as Admin (Faster)

1. **Find your current user ID**: 
   - Go to: https://supabase.com/dashboard/project/hmpysmclsnysxkksthff/auth/users
   - Find the email you're currently logged in with
   - Copy the User ID

2. **Go to SQL Editor**: https://supabase.com/dashboard/project/hmpysmclsnysxkksthff/sql/new

3. **Run this SQL** to check if profile exists:
```sql
SELECT * FROM profiles WHERE id = 'YOUR_USER_ID_HERE';
```

4. **If profile exists**, update it:
```sql
UPDATE profiles SET role = 'admin' WHERE id = 'YOUR_USER_ID_HERE';
```

5. **If profile doesn't exist**, create it:
```sql
INSERT INTO profiles (id, email, role, name)
SELECT id, email, 'admin', COALESCE(raw_user_meta_data->>'name', 'Admin User')
FROM auth.users
WHERE id = 'YOUR_USER_ID_HERE';
```

## Verification

After running the SQL, verify it worked:

```sql
SELECT id, email, role, name FROM profiles WHERE role = 'admin';
```

You should see your admin user listed.

## Final Step

1. **Logout** from the app
2. **Login again** with the admin account
3. **Try deleting a document** - it should now work!

## If Still Having Issues

Check the backend terminal logs when you try to delete. You should see:
```
🔍 Admin middleware - Checking role for user: YOUR_USER_ID
✅ Role from database: admin
```

If you see `❌ Role not found`, the profile wasn't created correctly.
