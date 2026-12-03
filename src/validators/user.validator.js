const { body } = require('express-validator');

const updateRoleRules = [
  body('role')
    .exists().withMessage('role is required.')
    .isIn(['PLAYER', 'HOST', 'ADMIN']).withMessage('role must be PLAYER, HOST, or ADMIN.'),
];

module.exports = { updateRoleRules };