'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('questions', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      question_set_id: { type: Sequelize.INTEGER, allowNull: false },
      question_text: { type: Sequelize.TEXT, allowNull: false },
      question_type: { type: Sequelize.STRING, defaultValue: 'MULTIPLE_CHOICE' },
      options: { type: Sequelize.JSON },
      correct_answer: { type: Sequelize.STRING, allowNull: false },
      points: { type: Sequelize.INTEGER, defaultValue: 1 },
      order_index: { type: Sequelize.INTEGER, defaultValue: 0 },
      created_at: { allowNull: false, type: Sequelize.DATE },
      updated_at: { allowNull: false, type: Sequelize.DATE }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('questions');
  }
};