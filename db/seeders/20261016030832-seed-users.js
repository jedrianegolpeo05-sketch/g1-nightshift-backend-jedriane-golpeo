'use strict';
module.exports = {
  async up(q) {
    await q.bulkDelete('seat', null, {});
    await q.bulkDelete('users', null, {});
    await q.bulkInsert('users', [
      { user_id: 1, school_id: 'SCHOOL001', full_name: 'Host One', role: 'HOST', email: 'host1@school.edu', password_hash: '$2b$10$WVAJgwPo8d12RclkoPYSWuy5LQQ00b/HI0yHJ2b9aAL7E41SowsZu', created_at: new Date() },
      { user_id: 2, school_id: 'SCHOOL002', full_name: 'Player One', role: 'PLAYER', email: 'player1@school.edu', password_hash: '$2b$10$48KPk5Lnl72DTK5diQWuxeqO12xmtjfrfBGlhYiaba7cbilP68gPC', created_at: new Date() },
      { user_id: 3, school_id: 'ADMIN001', full_name: 'Admin One', role: 'ADMIN', email: 'admin1@school.edu', password_hash: '$2b$10$x7YMW7ZAmJ0VTql3TRrss.veCH46TejDSK/CXsnl.VzWPYBb2rKsK', created_at: new Date() }
    ]);

    await q.sequelize.query(`SELECT setval('users_user_id_seq', (SELECT MAX(user_id) FROM users))`);
  },
  async down(q) {
    await q.bulkDelete('seat', null, {});
    await q.bulkDelete('users', null, {});
  }
};