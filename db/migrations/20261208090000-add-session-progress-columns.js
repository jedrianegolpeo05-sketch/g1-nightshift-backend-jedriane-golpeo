'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('game_sessions');
    if (!table.current_position) {
      await queryInterface.addColumn('game_sessions', 'current_position', {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      });
    }
    if (!table.question_started_at) {
      await queryInterface.addColumn('game_sessions', 'question_started_at', {
        type: Sequelize.DATE,
        allowNull: true,
      });
    }
  },

  async down(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('game_sessions');
    if (table.question_started_at) {
      await queryInterface.removeColumn('game_sessions', 'question_started_at');
    }
    if (table.current_position) {
      await queryInterface.removeColumn('game_sessions', 'current_position');
    }
  },
};