const service = require('../services/auth.service');
const { conflict } = require('../errors/app-error');

function toJson(user) {
  if (!user) return null;
  return {
    user_id: user.user_id,
    school_id: user.school_id,
    full_name: user.full_name,
    email: user.email,
    role: user.role,
  };
}

function mapConstraintError(e) {
  if (e && e.name === 'SequelizeUniqueConstraintError') {
    const fields = e.fields || {};
    if (fields.school_id || (e.message && e.message.includes('school_id'))) {
      return conflict('SCHOOL_ID_TAKEN', 'School ID already exists.');
    }
    if (fields.email || (e.message && e.message.includes('email'))) {
      return conflict('EMAIL_TAKEN', 'Email already exists.');
    }
    return conflict('ALREADY_EXISTS', 'Resource already exists.');
  }
  return e;
}

exports.register = async (req, res, next) => {
  try {
    const data = await service.register(req.body);
    res.status(201).json({ user: toJson(data.user) });
  } catch (e) {
    next(mapConstraintError(e));
  }
};

exports.login = async (req, res, next) => {
  try {
    const data = await service.login(req.body);
    res.status(200).json({
      token: data.token,
      token_type: 'Bearer',
      expires_in: 3600,
      user: toJson(data.user),
    });
  } catch (e) {
    next(e);
  }
};

exports.me = async (req, res, next) => {
  try {
    res.status(200).json({ user: toJson(req.account) });
  } catch (e) {
    next(e);
  }
};