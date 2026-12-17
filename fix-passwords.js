const { User, sequelize } = require('./src/models');
const password = require('./src/security/password');

async function main() {
  const hash = await password.hash('nightshift123');
  console.log('Bagong hash:', hash);

  for (const id of ['SCHOOL001', 'ADMIN001', 'SCHOOL002']) {
    const [count] = await User.update(
      { password_hash: hash },
      { where: { school_id: id } }
    );
    console.log(id, 'na-update:', count);
  }
  await sequelize.close();
}
main().catch(e => { console.error(e); process.exit(1); });