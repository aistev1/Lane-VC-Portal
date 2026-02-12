# Permanent Admin Setup Guide

## Current Situation
Your admin user `admin@lanevc.com` doesn't have a profile in the database with `role='admin'`.

## PERMANENT FIX - Choose ONE method:

### Method 1: Via Supabase Dashboard (RECOMMENDED - 2 minutes)

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard
   - Select your project: `hmpysmclsnysxkksthff`

2. **Create/Verify Admin User**:
   - Go to **Authentication** → **Users**
   - If `admin@lanevc.com` doesn't exist, click **"Add User"**:
     - Email: `admin@lanevc.com`
     - Password: `admin123`
     - ✅ Enable "Auto Confirm User"
   - Copy the User ID (looks like: `a1b2c3d4-e5f6-...`)

3. **Set Admin Role**:
   - Go to **SQL Editor** → **New Query**
   - Paste this SQL (replace `YOUR_USER_ID` with the actual ID from step 2):

```sql
-- Replace YOUR_USER_ID_HERE with the actual user ID
INSERT INTO profiles (id, email, role, name)
VALUES ('YOUR_USER_ID_HERE', 'admin@lanevc.com', 'admin', 'Admin User')
ON CONFLICT (id) 
DO UPDATE SET role = 'admin', email = 'admin@lanevc.com';
```

   - Click **"Run"**
   - Should see: "Success. No rows returned"

4. **Verify**:
```sql
SELECT id, email, role, name FROM profiles WHERE email = 'admin@lanevc.com';
```
   - Should show: role = 'admin'

5. **Test**:
   - Log out from your app
   - Log back in with: `admin@lanevc.com` / `admin123`
   - Try deleting a document ✅

---

### Method 2: Quick SQL (if you have existing user)

If you're already logged in with a different email, run this SQL to make THAT user an admin:

```sql
-- Find your user ID
SELECT id, email FROM auth.users;

-- Make yourself admin (replace with YOUR user ID)
UPDATE profiles 
SET role = 'admin' 
WHERE id = 'YOUR_USER_ID_HERE';
```

Then refresh browser and you'll have admin access.

---

## What Was Fixed (Technical Details)

1. **Enhanced Admin Middleware**:
   - Better error logging
   - Handles missing profiles gracefully
   - Uses `maybeSingle()` instead of `single()` to avoid errors

2. **Restored Admin-Only Protection**:
   - Document delete now requires admin role
   - Better security for sensitive operations

3. **Improved Error Messages**:
   - Clear console logs show exactly what's happening
   - Easier to debug authentication issues

---

## After Setup

Once you complete Method 1 or 2 above:
- ✅ Delete documents will work
- ✅ Upload documents will work  
- ✅ All admin features enabled
- ✅ Proper role-based access control

---

## Troubleshooting

**"Admin access required" error?**
→ Make sure you ran the SQL and logged out/in again

**Can't find user ID?**
→ Log in to the app first, then check Supabase → Authentication → Users

**SQL error "duplicate key"?**
→ Profile already exists. Use the UPDATE query instead:
```sql
UPDATE profiles SET role = 'admin' WHERE email = 'admin@lanevc.com';
```
