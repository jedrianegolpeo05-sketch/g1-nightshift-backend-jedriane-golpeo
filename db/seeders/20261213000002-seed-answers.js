'use strict';
module.exports = {
  async up(q) {
    const [sessions] = await q.sequelize.query(`SELECT id FROM game_sessions ORDER BY id LIMIT 1`);
    const [players] = await q.sequelize.query(`SELECT id, session_id FROM game_players ORDER BY id LIMIT 5`);
    const [questions] = await q.sequelize.query(`SELECT id, options, correct_answer, points FROM questions ORDER BY id`);
    if (!sessions.length || !players.length || !questions.length) return;
    const sessionId = sessions[0].id;
    await q.bulkDelete('answers', null, {});
    const rows = [];
    for (const ques of questions) {
      const player = players[0];
      let opts = [];
      try { opts = JSON.parse(ques.options || '[]'); } catch {}
      const idx = opts.indexOf(ques.correct_answer);
      rows.push({
        session_id: player.session_id || sessionId,
        player_id: player.id,
        question_id: ques.id,
        choice_id: idx >= 0 ? idx : 0,
        selected_text: ques.correct_answer,
        is_correct: true,
        points_awarded: ques.points || 1,
        elapsed_ms: 1200,
        created_at: new Date(),
        updated_at: new Date(),
      });
    }
    if (rows.length) await q.bulkInsert('answers', rows);
  },
  async down(q) { await q.bulkDelete('answers', null, {}); }
};
