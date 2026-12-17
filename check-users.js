const { User, sequelize } = require('./src/models');

async function main() {
  const users = await User.findAll({
    attributes: ['school_id', 'role', 'password_hash'],
    where: { school_id: ['SCHOOL001', 'ADMIN001'] }
  });
  users.forEach(u => {
    console.log(u.school_id, '|', u.role, '|', u.password_hash);
  });
  await sequelize.close();
}
main().catch(e => { console.error(e); process.exit(1); });