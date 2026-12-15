const multer = require('multer');
const ApiError = require('../utils/ApiError');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new ApiError(400, 'Only JPG, PNG, WEBP, or GIF images are allowed')
      );
    }
    cb(null, true);
  },
});

const uploadSingleImage = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        const message =
          err.code === 'LIMIT_FILE_SIZE'
            ? 'Image size must be 5MB or less'
            : err.message;
        return next(new ApiError(400, message));
      }
      return next(err);
    }

    if (typeof req.body?.variants === 'string') {
      try {
        req.body.variants = JSON.parse(req.body.variants);
      } catch {
        return next(new ApiError(400, 'Invalid variants payload'));
      }
    }

    next();
  });
};

module.exports = { uploadSingleImage };
