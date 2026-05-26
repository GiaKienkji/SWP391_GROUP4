const service = require('./customers.service');
const { success, error } = require('../../utils/response');

async function getAll(req, res) {
  try { return success(res, await service.getAll()); } catch (err) { return error(res, err.message); }
}

async function getById(req, res) {
  try { return success(res, await service.getById(req.params.id)); } catch (err) { return error(res, err.message); }
}

async function getMyProfile(req, res) {
  try { return success(res, await service.getMyProfile(req.user.userId)); }
  catch (err) { return error(res, err.message, 400); }
}

async function updateMyProfile(req, res) {
  try { return success(res, await service.updateMyProfile(req.user.userId, req.body), 'Cập nhật hồ sơ thành công'); }
  catch (err) { return error(res, err.message, 400); }
}

async function updateMyAvatar(req, res) {
  try {
    if (!req.file) return error(res, 'Vui lòng chọn ảnh đại diện', 400);
    const avatarUrl = `/uploads/avatars/${req.file.filename}`;
    return success(res, await service.updateMyAvatar(req.user.userId, avatarUrl), 'Cập nhật ảnh đại diện thành công');
  } catch (err) {
    return error(res, err.message, 400);
  }
}

async function create(req, res) {
  try { return success(res, await service.create(req.body), 'Created', 201); } catch (err) { return error(res, err.message, 400); }
}

async function update(req, res) {
  try { return success(res, await service.update(req.params.id, req.body), 'Updated'); } catch (err) { return error(res, err.message, 400); }
}

async function remove(req, res) {
  try { return success(res, await service.remove(req.params.id), 'Deleted'); } catch (err) { return error(res, err.message, 400); }
}

module.exports = { getAll, getById, getMyProfile, updateMyProfile, updateMyAvatar, create, update, remove };
