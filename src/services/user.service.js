const userRepository = require('../repositories/user.repository');
const { notFound, conflict, forbidden } = require('../errors/app-error');

async function listUsers() {
  const users = await userRepository.findAll();
  return users.map((u) => ({
    user_id: u.user_id,
    school_id: u.school_id,
    full_name: u.full_name,
    email: u.email,
    role: u.role,
  }));
}

async function updateRole(targetId, newRole, actor) {
  const target = await userRepository.findById(targetId);
  if (!target) {
    throw notFound('USER_NOT_FOUND', 'User not found.');
  }
  if (target.user_id === actor.user_id) {
    throw conflict('CANNOT_CHANGE_OWN_ROLE', 'You cannot change your own role.');
  }
  await userRepository.update(target, { role: newRole }); const updatedRole = newRole;
  return {
    user_id: target.user_id,
    school_id: target.school_id,
    full_name: target.full_name,
    email: target.email,
    role: updatedRole,
  };
}

async function getUserById(targetId, actor) {
  const target = await userRepository.findById(targetId);
  if (!target) {
    throw notFound('USER_NOT_FOUND', 'User not found.');
  }
  // PLAYER can only view self, ADMIN can view anyone
  if (actor.role === 'PLAYER' && actor.user_id !== target.user_id) {
    throw forbidden('You cannot view other users.');
  }
  return {
    user_id: target.user_id,
    school_id: target.school_id,
    full_name: target.full_name,
    email: target.email,
    role: target.role,
  };
}

async function deleteUser(targetId, actor) {
  const target = await userRepository.findById(targetId);
  if (!target) {
    throw notFound('USER_NOT_FOUND', 'User not found.');
  }
  if (target.user_id === actor.user_id) {
    throw conflict('CANNOT_DELETE_SELF', 'You cannot delete yourself.');
  }
  await userRepository.destroy(target);
  return { message: 'User deleted.' };
}

module.exports = { listUsers, updateRole, getUserById, deleteUser };
