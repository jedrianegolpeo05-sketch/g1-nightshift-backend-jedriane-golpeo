'use strict';
module.exports = {
  async up(q) {
    await q.bulkDelete('questions', null, {});
    await q.bulkInsert('questions', [
      { id: 1, question_set_id: 1, question_text: 'What is the capital of the Philippines?', question_type: 'MULTIPLE_CHOICE', options: JSON.stringify(['Manila', 'Cebu', 'Davao', 'Baguio']), correct_answer: 'Manila', points: 1, order_index: 1, created_at: new Date(), updated_at: new Date() },
      { id: 2, question_set_id: 1, question_text: 'Which planet is known as the Red Planet?', question_type: 'MULTIPLE_CHOICE', options: JSON.stringify(['Venus', 'Mars', 'Jupiter', 'Saturn']), correct_answer: 'Mars', points: 1, order_index: 2, created_at: new Date(), updated_at: new Date() },
      { id: 3, question_set_id: 1, question_text: 'What is 8 + 7?', question_type: 'MULTIPLE_CHOICE', options: JSON.stringify(['13', '14', '15', '16']), correct_answer: '15', points: 1, order_index: 3, created_at: new Date(), updated_at: new Date() },
      { id: 4, question_set_id: 1, question_text: 'Which language runs in a web browser?', question_type: 'MULTIPLE_CHOICE', options: JSON.stringify(['Java', 'C', 'Python', 'JavaScript']), correct_answer: 'JavaScript', points: 1, order_index: 4, created_at: new Date(), updated_at: new Date() },
      { id: 5, question_set_id: 1, question_text: 'What is the largest ocean on Earth?', question_type: 'MULTIPLE_CHOICE', options: JSON.stringify(['Atlantic', 'Indian', 'Arctic', 'Pacific']), correct_answer: 'Pacific', points: 1, order_index: 5, created_at: new Date(), updated_at: new Date() },
    ]);
    await q.sequelize.query(`SELECT setval('questions_id_seq', (SELECT MAX(id) FROM questions))`);
  },
  async down(q) {
    await q.bulkDelete('questions', null, {});
  }
};
