const userRepository = require('../repositories/user.repository');
const password = require('../security/password');
const token = require('../security/token');
const { unauthorized, conflict } = require('../errors/app-error');

async function register({ school_id, password: plainPassword, full_name, email }) {
  const existing = await userRepository.findBySchoolId(school_id);
  if (existing) {
    throw conflict('SCHOOL_ID_TAKEN', 'School ID already exists.');
  }

  const password_hash = await password.hash(plainPassword);
  const user = await userRepository.create({
    school_id,
    password_hash,
    full_name,
    email,
    role: 'PLAYER',
  });

  return {
    user: {
      user_id: user.user_id,
      school_id: user.school_id,
      full_name: user.full_name,
      email: user.email,
      role: user.role,
    },
  };
}

async function login({ school_id, password: plainPassword }) {
  const account = await userRepository.findForLogin(school_id);
  const ok = await password.matches(plainPassword, account ? account.password_hash : null);
  if (!ok) {
    throw unauthorized('School ID or password is incorrect.', 'INVALID_CREDENTIALS');
  }

  return {
    token: token.issue(account),
    user: {
      user_id: account.user_id,
      school_id: account.school_id,
      role: account.role,
    },
  };
}

module.exports = { register, login };