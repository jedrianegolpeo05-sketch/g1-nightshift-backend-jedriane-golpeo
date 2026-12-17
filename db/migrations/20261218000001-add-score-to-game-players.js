'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('game_players');
    if (!table.score) {
      await queryInterface.addColumn('game_players', 'score', {
        type: Sequelize.INTEGER, allowNull: false, defaultValue: 0
      });
    }
  },
  async down(queryInterface) {
    await queryInterface.removeColumn('game_players', 'score');
  }
};
