const { body } = require('express-validator');

const registerRules = [
  body('school_id')
    .trim()
    .notEmpty().withMessage('School ID is required.')
    .isLength({ min: 1, max: 20 }).withMessage('School ID must be 1-20 characters.')
    .customSanitizer((value) => value.toUpperCase()),
  body('password')
    .notEmpty().withMessage('Password is required.')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters.')
    .matches(/[A-Z]/).withMessage('Password must contain an uppercase letter.')
    .matches(/[a-z]/).withMessage('Password must contain a lowercase letter.')
    .matches(/[0-9]/).withMessage('Password must contain a number.'),
  body('full_name')
    .trim()
    .notEmpty().withMessage('Full name is required.')
    .isLength({ min: 1, max: 100 }).withMessage('Full name must be 1-100 characters.'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required.')
    .isEmail().withMessage('Email must be valid.')
    .normalizeEmail(),
  body('role').optional().customSanitizer(() => undefined),
];

const loginRules = [
  body('school_id').trim().notEmpty().withMessage('School ID is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

module.exports = { registerRules, loginRules };