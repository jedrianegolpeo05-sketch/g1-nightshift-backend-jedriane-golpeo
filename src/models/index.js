'use strict';
const { Sequelize, DataTypes } = require('sequelize');
const env = require('../config/env');

let sequelize;

if (env.DATABASE_URL) {
  sequelize = new Sequelize(env.DATABASE_URL, {
    dialect: env.DB_DIALECT || 'postgres',
    logging: false,
    dialectOptions: env.DB_SSL === 'true' ? { ssl: { require: true, rejectUnauthorized: false } } : {},
  });
} else {
  sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
    host: env.DB_HOST,
    port: env.DB_PORT,
    dialect: env.DB_DIALECT || 'postgres',
    logging: false,
  });
}

const db = {};
const User = require('./user')(sequelize, DataTypes);
const QuestionSet = require('./question-set')(sequelize, DataTypes);
const Question = require('./question')(sequelize, DataTypes);
const Session = require('./session')(sequelize, DataTypes);
const Player = require('./player')(sequelize, DataTypes);
const Answer = require('./answer')(sequelize, DataTypes);
db.User = User;
db.QuestionSet = QuestionSet;
db.Question = Question;
db.Session = Session;
db.Player = Player;
db.Answer = Answer;
db.sequelize = sequelize;
db.Sequelize = Sequelize;
module.exports = db;