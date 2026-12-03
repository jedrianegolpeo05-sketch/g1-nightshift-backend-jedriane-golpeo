const service = require('../services/auth.service');

exports.register = async (req, res, next) => {
  try {
    const data = await service.register(req.body);
    res.status(201).json(data);
  } catch (e) {
    next(e);
  }
};

exports.login = async (req, res, next) => {
  try {
    const data = await service.login(req.body);
    res.status(200).json({
      token: data.token,
      token_type: 'Bearer',
      expires_in: 3600,
      user: data.user,
    });
  } catch (e) {
    next(e);
  }
};

exports.me = async (req, res, next) => {
  try {
    const account = req.account;
    res.status(200).json({
      user_id: account.user_id,
      school_id: account.school_id,
      role: account.role,
    });
  } catch (e) {
    next(e);
  }
};