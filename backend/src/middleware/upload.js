const multer = require('multer');
const path = require('path');

// Allowed MIME types
const ALLOWED_MIME_TYPES = {
  'image/jpeg': true,
  'image/jpg': true,
  'image/png': true,
  'image/webp': true,
  'application/pdf': true,
};

// Allowed image-only MIME types
const IMAGE_MIME_TYPES = {
  'image/jpeg': true,
  'image/jpg': true,
  'image/png': true,
  'image/webp': true,
};

// Disk storage config — saves to <project-root>/uploads/
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads'));
  },
  filename: (req, file, cb) => {
    // Generate unique filename: fieldname-timestamp-randomhex.ext
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// File filter for images + PDFs
const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(
      new Error(
        'Unsupported file type. Allowed: jpeg, jpg, png, webp, pdf.'
      ),
      false
    );
  }
};

// Image-only file filter
const imageFilter = (req, file, cb) => {
  if (IMAGE_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(
      new Error('Unsupported file type. Allowed: jpeg, jpg, png, webp.'),
      false
    );
  }
};

// Upload single file (images + PDF), field name: 'file', max 5 MB
const uploadSingle = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
}).single('file');

// Upload single image, field name: 'image', max 5 MB
const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
}).single('image');

module.exports = { uploadSingle, uploadImage };
