-- Setup admin profile for user: 3f9dffe1-bbf0-4517-bb20-d885d6389284

-- First, check current profile status
SELECT id, email, role, name FROM profiles WHERE id = '3f9dffe1-bbf0-4517-bb20-d885d6389284';

-- Create or update profile to be admin
INSERT INTO profiles (id, email, role, name)
SELECT 
  id, 
  email, 
  'admin', 
  COALESCE(raw_user_meta_data->>'name', 'Admin User')
FROM auth.users
WHERE id = '3f9dffe1-bbf0-4517-bb20-d885d6389284'
ON CONFLICT (id) 
DO UPDATE SET role = 'admin';

-- Verify the profile was created/updated
SELECT id, email, role, name FROM profiles WHERE id = '3f9dffe1-bbf0-4517-bb20-d885d6389284';
