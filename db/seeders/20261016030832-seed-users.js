'use strict';
module.exports = {
  async up(q) {
    await q.bulkDelete('seat', null, {});
    await q.bulkDelete('users', null, {});
    await q.bulkInsert('users', [
      { user_id: 1, school_id: 'SCHOOL001', full_name: 'Host One', role: 'HOST', email: 'host1@school.edu', created_at: new Date() },
      { user_id: 2, school_id: 'SCHOOL002', full_name: 'Player One', role: 'PLAYER', email: 'player1@school.edu', created_at: new Date() }
    ]);
  },
  async down(q) {
    await q.bulkDelete('seat', null, {});
    await q.bulkDelete('users', null, {});
  }
};
