const fs = require('fs');
const path = require('path');
const { v2: cloudinary } = require('cloudinary');
const { getPublicApiUrl } = require('../utils/publicUrl');

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  if (!isCloudinaryConfigured()) {
    return false;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  return true;
}

async function uploadBufferToCloudinary(file) {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: process.env.CLOUDINARY_FOLDER || 'bidfulx-media',
        resource_type: 'image',
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        return resolve(result.secure_url);
      }
    );

    uploadStream.end(file.buffer);
  });
}

async function saveBufferLocally(file) {
  const uploadsPath = path.join(__dirname, '..', '..', 'uploads');
  fs.mkdirSync(uploadsPath, { recursive: true });

  const extension = path.extname(file.originalname || '').toLowerCase() || '.png';
  const safeBaseName = path
    .basename(file.originalname || 'banner', extension)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  const filename = `${Date.now()}-${safeBaseName}${extension}`;
  const fullPath = path.join(uploadsPath, filename);

  await fs.promises.writeFile(fullPath, file.buffer);
  return `${getPublicApiUrl()}/uploads/${filename}`;
}

async function uploadBanner(file) {
  if (!file) {
    throw new Error('Please upload a banner image.');
  }

  if (isCloudinaryConfigured()) {
    return uploadBufferToCloudinary(file);
  }

  return saveBufferLocally(file);
}

module.exports = {
  isCloudinaryConfigured,
  uploadBanner,
};