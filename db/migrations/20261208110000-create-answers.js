'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('answers', {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      session_id: { type: Sequelize.INTEGER, allowNull: false },
      player_id: { type: Sequelize.INTEGER, allowNull: false },
      question_id: { type: Sequelize.INTEGER, allowNull: false },
      choice_id: { type: Sequelize.INTEGER, allowNull: false },
      selected_text: { type: Sequelize.STRING, allowNull: true },
      is_correct: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      points_awarded: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      elapsed_ms: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });
    await queryInterface.addConstraint('answers', {
      fields: ['session_id', 'player_id', 'question_id'],
      type: 'unique',
      name: 'answers_session_player_question_unique'
    });
    await queryInterface.addColumn('game_players', 'score', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 });
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('game_players', 'score');
    await queryInterface.dropTable('answers');
  }
};