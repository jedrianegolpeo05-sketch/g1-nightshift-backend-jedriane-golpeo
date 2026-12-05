const service = require('../services/user.service');

exports.list = async (req, res, next) => {
  try {
    const users = await service.listUsers();
    res.status(200).json(users);
  } catch (e) {
    next(e);
  }
};

exports.updateRole = async (req, res, next) => {
  try {
    const user = await service.updateRole(Number(req.params.id), req.body.role, req.user);
    res.status(200).json(user);
  } catch (e) {
    next(e);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const user = await service.getUserById(Number(req.params.id), req.user);
    res.status(200).json(user);
  } catch (e) {
    next(e);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const result = await service.deleteUser(Number(req.params.id), req.user);
    res.status(200).json(result);
  } catch (e) {
    next(e);
  }
};