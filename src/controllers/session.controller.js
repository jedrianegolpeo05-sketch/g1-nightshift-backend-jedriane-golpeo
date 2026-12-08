const service = require('../services/session.service');

exports.list = async (req, res, next) => {
  try {
    const data = await service.list();
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};

exports.getOne = async (req, res, next) => {
  try {
    const data = await service.getOne(req.params.code);
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};

exports.create = async (req, res, next) => {
  try {
    const data = await service.create(req.body, req.user);
    res.status(201).json(data);
  } catch (e) {
    next(e);
  }
};

exports.update = async (req, res, next) => {
  try {
    const data = await service.update(req.params.code, req.body, req.user);
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};

exports.join = async (req, res, next) => {
  try {
    const result = await service.join(req.params.code, req.body, req.user);
    res.status(201).json(result);
  } catch (e) {
    next(e);
  }
};

exports.listPlayers = async (req, res, next) => {
  try {
    const data = await service.listPlayers(req.params.code);
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};

exports.start = async (req, res, next) => {
  try {
    const data = await service.start(req.params.code, req.user);
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};

exports.close = async (req, res, next) => {
  try {
    const data = await service.close(req.params.code, req.user);
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};

exports.getQuestion = async (req, res, next) => {
  try {
    const data = await service.getQuestion(req.params.code);
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};

exports.submitAnswer = async (req, res, next) => {
  try {
    const data = await service.submitAnswer(req.params.code, req.body, req.user);
    res.status(201).json(data);
  } catch (e) {
    next(e);
  }
};

exports.getLeaderboard = async (req, res, next) => {
  try {
    const data = await service.getLeaderboard(req.params.code, req.query.limit);
    res.status(200).json(data);
  } catch (e) {
    next(e);
  }
};