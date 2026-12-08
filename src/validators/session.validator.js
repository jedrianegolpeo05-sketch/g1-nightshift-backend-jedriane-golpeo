const { param, body } = require('express-validator');

const codeParam = param('code')
  .matches(/^[1-9][0-9]{5}$/)
  .withMessage('the join code must be six digits');

const createRules = [
  body('set_id').isInt().withMessage('set_id is required and must be a number'),
];

const statusRules = [
  codeParam,
  body('status').optional().isIn(['RUNNING', 'CLOSED'])
    .withMessage('status must be RUNNING or CLOSED'),
  body('current_position').optional().isInt({ min: 1 })
    .withMessage('current_position must be a number starting at 1'),
];

const joinRules = [
  codeParam,
  body('display_name')
    .exists().withMessage('display_name is required')
    .bail()
    .isString().withMessage('display_name must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 24 })
    .withMessage('display_name must be 2 to 24 characters long'),
];

const answerRules = [
  codeParam,
  body('question_id').isInt({ min: 1 }).withMessage('question_id is required and must be a number'),
  body('choice_id').isInt({ min: 0 }).withMessage('choice_id is required and must be a number'),
];

module.exports = { codeParam, createRules, statusRules, updateRules: statusRules, joinRules, answerRules, };