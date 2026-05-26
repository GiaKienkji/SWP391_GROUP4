const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const controller = require('./customers.controller');
const authMiddleware = require('../../middlewares/auth.middleware');

const avatarDir = path.join(__dirname, '../../../uploads/avatars');
fs.mkdirSync(avatarDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, avatarDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `avatar-${req.user.userId}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Chỉ được upload file ảnh'));
    cb(null, true);
  },
});

router.get('/me/profile', authMiddleware, controller.getMyProfile);
router.put('/me/profile', authMiddleware, controller.updateMyProfile);
router.put('/me/avatar', authMiddleware, upload.single('avatar'), controller.updateMyAvatar);

router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
