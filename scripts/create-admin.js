const { User, sequelize } = require('../src/models');
const password = require('../src/security/password');

async function main() {
  const schoolId = process.env.ADMIN_SCHOOL_ID;
  const plain = process.env.ADMIN_PASSWORD;
  if (!schoolId || !plain) {
    console.log('create-admin: ADMIN_SCHOOL_ID or ADMIN_PASSWORD is not set. Skipped.');
    return;
  }
  if (plain.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');

  const hash = await password.hash(plain);
  const existing = await User.findOne({ where: { school_id: schoolId } });
  if (existing) {
    await existing.update({ role: 'ADMIN', password_hash: hash });
    console.log(`create-admin: updated ADMIN ${schoolId}.`);
  } else {
    await User.create({
      school_id: schoolId,
      full_name: 'Library Administrator',
      email: `${schoolId}@admin.invalid`,
      role: 'ADMIN',
      password_hash: hash,
    });
    console.log(`create-admin: created ADMIN ${schoolId}.`);
  }
}

main()
  .catch((error) => {
    console.error('create-admin failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());