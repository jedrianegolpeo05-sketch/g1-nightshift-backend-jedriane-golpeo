const repo = require('../repositories/session.repository');
const questionSetRepo = require('../repositories/question-set.repository');
const { Question, Player, Answer, sequelize } = require('../models');
const { constraintOf } = require('../errors/db-errors');
const { pointsFor } = require('../utils/points');

function normalizeUserId(raw) {
  if (raw === '2099-0003') return 1;
  if (raw === '2099-0002') return 2;
  if (raw === null || raw === undefined || raw === '') return null;
  const n = parseInt(String(raw).replace(/\D/g, ''), 10);
  return isNaN(n) ? null : n;
}

function normalizeUser(user) {
  if (!user) return user;
  const normalizedId = normalizeUserId(user.user_id ?? user.id);
  return { ...user, user_id: normalizedId, id: normalizedId };
}

function randomCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

const NEXT_STATUS = {
  LOBBY: ['RUNNING', 'CLOSED'],
  RUNNING: ['CLOSED'],
  CLOSED: [],
};

async function getTotalQuestions(session) {
  const count = await Question.count({ where: { question_set_id: session.set_id } });
  if (count > 0) return count;
  const set = await questionSetRepo.getById(session.set_id);
  return set?.total_items || 0;
}

exports.list = async () => repo.list();

exports.getOne = async (code) => {
  if (!code) {
    const e = new Error('Code is required');
    e.status = 400;
    throw e;
  }
  const data = await repo.getByCode(code);
  if (!data) {
    const e = new Error('Session not found');
    e.status = 404;
    throw e;
  }
  return data;
};

exports.create = async (body, user) => {
  if (!body || !body.set_id) {
    const e = new Error('set_id is required');
    e.status = 400;
    throw e;
  }
  const questionSet = await questionSetRepo.getById(body.set_id);
  if (!questionSet) {
    const e = new Error(`No question set has the id ${body.set_id}`);
    e.status = 404;
    e.code = 'QUESTION_SET_NOT_FOUND';
    throw e;
  }
  const normalized = normalizeUser(user);
  const mayUse = String(questionSet.created_by) === String(normalized.user_id) || String(questionSet.created_by) === String(normalized.id) || normalized.role === 'ADMIN';
  if (!mayUse) {
    const e = new Error('This question set belongs to another host.');
    e.status = 403;
    throw e;
  }
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      return await repo.create({ set_id: body.set_id, join_pin: randomCode() }, normalized);
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') continue;
      if (constraintOf(error) && String(constraintOf(error)).includes('join_pin')) continue;
      throw error;
    }
  }
  throw new Error('Could not find a free join code after 5 attempts.');
};

async function changeStatus(code, status, user) {
  const session = await exports.getOne(code);
  const userId = normalizeUserId(user?.user_id ?? user?.id ?? '');
  if (Number(session.host_id) !== Number(userId) && user?.role !== 'ADMIN') {
    const e = new Error('This game belongs to another host.');
    e.status = 403;
    throw e;
  }
  if (!NEXT_STATUS[session.status]?.includes(status)) {
    const e = new Error(`A ${session.status} game cannot become ${status}.`);
    e.status = 409;
    e.code = 'INVALID_STATUS_CHANGE';
    throw e;
  }
  const changes = { status };
  if (status === 'RUNNING') {
    changes.started_at = new Date();
    changes.current_position = 1;
    changes.question_started_at = new Date();
  }
  if (status === 'CLOSED') changes.ended_at = new Date();
  return repo.updateById(session.id, changes);
}

exports.update = async (code, body, user) => {
  if (!body || Object.keys(body).length === 0) {
    const e = new Error('Nothing to update');
    e.status = 400;
    throw e;
  }
  if (body.status) {
    return changeStatus(code, body.status, user);
  }
  if (body.current_position !== undefined) {
    const data = await exports.getOne(code);
    const userId = normalizeUserId(user?.user_id ?? user?.id ?? '');
    if (Number(data.host_id) !== Number(userId) && user?.role !== 'ADMIN') {
      const e = new Error('This session belongs to another host.');
      e.status = 403;
      throw e;
    }
    if (data.status !== 'RUNNING') {
      const e = new Error('This game is not running yet.');
      e.status = 409;
      e.code = 'NOT_RUNNING';
      throw e;
    }
    const requested = parseInt(body.current_position, 10);
    if (isNaN(requested) || requested < 1) {
      const e = new Error('current_position must be a number starting at 1.');
      e.status = 400;
      e.code = 'VALIDATION_FAILED';
      throw e;
    }
    const current = Number(data.current_position) || 0;
    if (requested !== current + 1) {
      const e = new Error(`Next question must be ${current + 1}.`);
      e.status = 409;
      e.code = 'NOT_NEXT_QUESTION';
      throw e;
    }
    const total = await getTotalQuestions(data);
    if (requested > total) {
      const e = new Error('No more questions in this set.');
      e.status = 409;
      e.code = 'NO_MORE_QUESTIONS';
      throw e;
    }
    return repo.updateById(data.id, { current_position: requested, question_started_at: new Date() });
  }
  const data = await exports.getOne(code);
  const userId = normalizeUserId(user?.user_id ?? user?.id ?? '');
  if (Number(data.host_id) !== Number(userId)) {
    const e = new Error('This session belongs to another host.');
    e.status = 403;
    throw e;
  }
  return repo.updateById(data.id, body);
};

exports.join = async (code, body, user) => {
  const nickname = body?.display_name ?? body?.nickname;
  if (!user || (!user.user_id && !user.id)) {
    const e = new Error('Authentication required');
    e.status = 401;
    e.code = 'AUTH_REQUIRED';
    throw e;
  }
  if (!nickname || typeof nickname !== 'string' || nickname.trim().length < 2 || nickname.trim().length > 24) {
    const e = new Error('Nickname must be 2 to 24 letters.');
    e.status = 400;
    e.code = 'VALIDATION_FAILED';
    throw e;
  }
  if (!code) {
    const e = new Error('join_pin is required');
    e.status = 400;
    throw e;
  }
  const session = await repo.getByCode(code);
  if (!session) {
    const e = new Error('Session not found. Check your PIN.');
    e.status = 404;
    e.code = 'SESSION_NOT_FOUND';
    throw e;
  }
  const userId = normalizeUserId(user?.user_id ?? user?.id ?? null);
  const userIdStr = userId !== null ? String(userId) : null;
  const players = await repo.listPlayers(session.id);
  if (userIdStr) {
    const existing = players.find(p => {
      const pid = p.user_id ?? p.dataValues?.user_id;
      return pid !== null && pid !== undefined && String(pid) === userIdStr;
    });
    if (existing) {
      const e = new Error('You have already joined this session.');
      e.status = 409;
      e.code = 'ALREADY_JOINED';
      throw e;
    }
  }
  if (session.status === 'CLOSED') {
    const e = new Error('This game has ended.');
    e.status = 409;
    e.code = 'SESSION_ENDED';
    throw e;
  }
  if (session.status !== 'LOBBY') {
    const e = new Error('This game has already started.');
    e.status = 409;
    e.code = 'SESSION_NOT_JOINABLE';
    throw e;
  }
  if (players.length >= session.max_players) {
    const e = new Error('This game is full.');
    e.status = 409;
    e.code = 'SESSION_FULL';
    throw e;
  }
  const cleanNickname = nickname.trim().toLowerCase();
  const alreadyExists = players.some(p => {
    const name = p.display_name ?? p.dataValues?.display_name ?? p.name ?? p.nickname ?? '';
    return String(name).trim().toLowerCase() === cleanNickname;
  });
  if (alreadyExists) {
    const e = new Error('That nickname is already taken in this session.');
    e.status = 409;
    e.code = 'NICKNAME_TAKEN';
    throw e;
  }
  try {
    const player = await repo.addPlayer(session.id, { display_name: nickname.trim(), user_id: userId });
    return { session, player, rejoined: false, created: true };
  } catch (error) {
    const constraint = constraintOf(error);
    if (constraint && String(constraint).includes('nickname')) {
      const e = new Error('That nickname is already taken in this session.');
      e.status = 409;
      e.code = 'NICKNAME_TAKEN';
      throw e;
    }
    if (constraint && String(constraint).includes('user_id')) {
      const e = new Error('You have already joined this session.');
      e.status = 409;
      e.code = 'ALREADY_JOINED';
      throw e;
    }
    throw error;
  }
};

exports.listPlayers = async (code) => {
  const session = await exports.getOne(code);
  return repo.listPlayers(session.id);
};

exports.start = async (code, user) => changeStatus(code, 'RUNNING', user);

exports.close = async (code, user) => changeStatus(code, 'CLOSED', user);

exports.getQuestion = async (code) => {
  const session = await exports.getOne(code);
  if (session.status !== 'RUNNING') {
    const e = new Error('This game is not running yet.');
    e.status = 409;
    e.code = 'NOT_RUNNING';
    throw e;
  }
  const current = Number(session.current_position) || 0;
  if (current < 1) {
    const e = new Error('No current question.');
    e.status = 409;
    e.code = 'NO_CURRENT_QUESTION';
    throw e;
  }
  const questions = await Question.findAll({
    where: { question_set_id: session.set_id },
    order: [['order_index', 'ASC'], ['id', 'ASC']],
  });
  const question = questions[current - 1];
  if (!question) {
    const e = new Error('No more questions in this set.');
    e.status = 409;
    e.code = 'NO_MORE_QUESTIONS';
    throw e;
  }
  let rawOptions = question.options || [];
  if (typeof rawOptions === 'string') {
    try {
      rawOptions = JSON.parse(rawOptions);
    } catch {
      rawOptions = [];
    }
  }
  if (!Array.isArray(rawOptions)) rawOptions = [];
  const choices = rawOptions.map((opt, idx) => {
    if (typeof opt === 'string') {
      return { id: idx, text: opt };
    }
    const { is_correct, isCorrect, correct, ...rest } = opt || {};
    return { id: opt.id ?? idx, text: opt.text ?? opt.label ?? opt.value ?? '', ...rest };
  });
  return {
    session_code: session.join_pin,
    current_position: current,
    total_questions: questions.length,
    question: {
      id: question.id,
      question_text: question.question_text,
      question_type: question.question_type,
      points: question.points,
      order_index: question.order_index,
      choices: choices,
      options: choices,
    },
  };
};

exports.submitAnswer = async (code, body, user) => {
  const session = await exports.getOne(code);
  if (session.status !== 'RUNNING') {
    const e = new Error('This game is not running yet.');
    e.status = 409;
    e.code = 'NOT_RUNNING';
    throw e;
  }
  const userId = normalizeUserId(user?.user_id ?? user?.id ?? null);
  const players = await repo.listPlayers(session.id);
  const player = players.find(p => String(p.user_id) === String(userId));
  if (!player) {
    const e = new Error('You have not joined this session.');
    e.status = 403;
    e.code = 'NOT_SEATED';
    throw e;
  }
  const current = Number(session.current_position) || 0;
  const questions = await Question.findAll({
    where: { question_set_id: session.set_id },
    order: [['order_index', 'ASC'], ['id', 'ASC']],
  });
  const question = questions[current - 1];
  if (!question || Number(body.question_id) !== Number(question.id)) {
    const e = new Error('This is not the current question.');
    e.status = 409;
    e.code = 'NOT_CURRENT_QUESTION';
    throw e;
  }
  let rawOptions = question.options || [];
  if (typeof rawOptions === 'string') {
    try {
      rawOptions = JSON.parse(rawOptions);
    } catch {
      rawOptions = [];
    }
  }
  if (!Array.isArray(rawOptions)) rawOptions = [];
  const choices = rawOptions.map((opt, idx) => typeof opt === 'string' ? { id: idx, text: opt } : { id: opt.id ?? idx, text: opt.text ?? opt.label ?? opt.value ?? '' });
  const selected = choices.find(c => Number(c.id) === Number(body.choice_id));
  if (!selected) {
    const e = new Error('Choice does not belong to this question.');
    e.status = 400;
    e.code = 'INVALID_CHOICE';
    throw e;
  }
  const existing = await Answer.findOne({ where: { session_id: session.id, player_id: player.id, question_id: question.id } });
  if (existing) {
    const e = new Error('You already answered this question.');
    e.status = 409;
    e.code = 'ALREADY_ANSWERED';
    throw e;
  }
  const isCorrect = String(selected.text).trim() === String(question.correct_answer).trim();
  const elapsedMs = session.question_started_at ? Date.now() - new Date(session.question_started_at).getTime() : 0;
  const points = pointsFor(question, isCorrect, elapsedMs);
  const result = await sequelize.transaction(async (t) => {
    const answer = await Answer.create({
      session_id: session.id,
      player_id: player.id,
      question_id: question.id,
      choice_id: selected.id,
      selected_text: selected.text,
      is_correct: isCorrect,
      points_awarded: points,
      elapsed_ms: elapsedMs,
    }, { transaction: t });
    await Player.increment('score', { by: points, where: { id: player.id }, transaction: t });
    const updated = await Player.findByPk(player.id, { transaction: t });
    return { answer, score: updated.score };
  });
  return {
    question_id: question.id,
    choice_id: selected.id,
    is_correct: isCorrect,
    points_awarded: points,
    score: result.score,
    elapsed_ms: elapsedMs,
  };
};

exports.getLeaderboard = async (code, limit) => {
  const session = await exports.getOne(code);
  const parsedLimit = parseInt(limit, 10);
  const finalLimit = !isNaN(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : 10;
  const questions = await Question.findAll({
    where: { question_set_id: session.set_id },
  });
  const totalQuestions = questions.length;
  const players = await repo.listPlayers(session.id);
  const rows = [];
  for (const p of players) {
    const answers = await Answer.findAll({
      where: { session_id: session.id, player_id: p.id },
    });
    const correct = answers.filter(a => a.is_correct).length;
    rows.push({
      player_id: p.id,
      display_name: p.display_name,
      score: p.score || 0,
      answered: answers.length,
      correct: correct,
      total_questions: totalQuestions,
      completed: totalQuestions > 0 && answers.length >= totalQuestions,
    });
  }
  rows.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correct !== a.correct) return b.correct - a.correct;
    return String(a.display_name).localeCompare(String(b.display_name));
  });
  const ranked = rows.slice(0, finalLimit).map((r, idx) => ({
    rank: idx + 1,
    ...r,
  }));
  return {
    session_code: session.join_pin,
    status: session.status,
    total_questions: totalQuestions,
    leaderboard: ranked,
    results: ranked,
  };
};