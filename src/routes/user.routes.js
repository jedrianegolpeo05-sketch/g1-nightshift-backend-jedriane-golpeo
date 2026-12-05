const { Router } = require('express');
const controller = require('../controllers/user.controller');
const requireUser = require('../middlewares/require-user');
const validate = require('../middlewares/validate');
const rules = require('../validators/user.validator');
const router = Router();

// ADMIN only - List
router.get('/', requireUser('ADMIN'), controller.list);

// ADMIN only - Update Role
router.patch('/:id/role', requireUser('ADMIN'), rules.updateRoleRules, validate, controller.updateRole);

// ADMIN can view anyone, PLAYER can view self only
router.get('/:id', requireUser('ADMIN', 'PLAYER'), controller.getById);

// ADMIN only - Delete
router.delete('/:id', requireUser('ADMIN'), controller.remove);

module.exports = router;