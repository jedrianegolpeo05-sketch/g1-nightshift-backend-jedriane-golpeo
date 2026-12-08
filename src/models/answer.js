'use strict';
module.exports = (sequelize, DataTypes) => {
  const Answer = sequelize.define('Answer', {
    session_id: { type: DataTypes.INTEGER, allowNull: false },
    player_id: { type: DataTypes.INTEGER, allowNull: false },
    question_id: { type: DataTypes.INTEGER, allowNull: false },
    choice_id: { type: DataTypes.INTEGER, allowNull: false },
    selected_text: { type: DataTypes.STRING, allowNull: true },
    is_correct: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    points_awarded: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    elapsed_ms: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  }, { tableName: 'answers', underscored: true, timestamps: true });
  return Answer;
};