import bcrypt from 'bcryptjs';
import { getSupabaseAdmin } from '../config/supabase.js';

const ALL_PERMISSIONS = {
  dashboard: true,
  orders: true,
  menu: true,
  categories: true,
  homepage: true,
  announcements: true,
  feedback: true,
  settings: true,
};

async function main() {
  const username = process.argv[2];
  const password = process.argv[3];
  const requestedRole = (process.argv[4] || 'OWNER').toUpperCase();

  if (!username || !password || password.length < 8) {
    console.error(
      'Usage: node src/scripts/seedAdmin.js <username> <password-min-8-chars> [OWNER|ADMIN]'
    );
    process.exit(1);
  }

  if (!['OWNER', 'ADMIN'].includes(requestedRole)) {
    console.error('Role must be OWNER or ADMIN.');
    process.exit(1);
  }

  const supabase = getSupabaseAdmin();
  console.log('Supabase URL:', process.env.SUPABASE_URL);
console.log(
  'Key prefix:',
  process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 12)
);
console.log(
  'Key length:',
  process.env.SUPABASE_SERVICE_ROLE_KEY?.length
);
  const passwordHash = await bcrypt.hash(password, 12);

  const { error } = await supabase.from('admin_accounts').upsert(
    {
      username: username.trim(),
      password_hash: passwordHash,
      role: requestedRole,
      permissions: ALL_PERMISSIONS,
      is_active: true,
      created_by: 'cli-seed',
    },
    { onConflict: 'username' }
  );

  if (error) {
    console.error('Failed to seed admin account:', error.message);
    process.exit(1);
  }

  console.log(`Admin account "${username}" (${requestedRole}) provisioned successfully.`);
}

main();
