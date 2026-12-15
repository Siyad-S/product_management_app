const cloudinary = require('cloudinary').v2;
const ApiError = require('../utils/ApiError');

const ensureCloudinaryConfigured = () => {
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env;

  if (
    !CLOUDINARY_CLOUD_NAME ||
    !CLOUDINARY_API_KEY ||
    !CLOUDINARY_API_SECRET
  ) {
    throw new ApiError(
      500,
      'Cloudinary credentials are not configured on the server'
    );
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
  });
};

/**
 * Extracts the Cloudinary public_id from a secure_url.
 */
const extractPublicId = (imageUrl) => {
  if (!imageUrl || typeof imageUrl !== 'string') return null;

  try {
    const parsed = new URL(imageUrl);
    if (!parsed.hostname.includes('cloudinary.com')) return null;

    const uploadMarker = '/upload/';
    const markerIndex = parsed.pathname.indexOf(uploadMarker);
    if (markerIndex === -1) return null;

    const afterUpload = parsed.pathname.slice(
      markerIndex + uploadMarker.length
    );
    const withoutVersion = afterUpload.replace(/^v\d+\//, '');
    const publicId = decodeURIComponent(withoutVersion).replace(
      /\.[^/.]+$/,
      ''
    );
    return publicId || null;
  } catch {
    return null;
  }
};

/**
 * Uploads an in-memory image buffer to Cloudinary and returns the secure URL.
 */
const uploadImageBuffer = (buffer, folder = 'product-management-app') => {
  ensureCloudinaryConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error || !result?.secure_url) {
          return reject(
            new ApiError(502, error?.message || 'Cloudinary upload failed')
          );
        }
        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
};

/**
 * Deletes an image from Cloudinary by its URL (no-op for non-Cloudinary URLs).
 */
const deleteImageByUrl = async (imageUrl) => {
  const publicId = extractPublicId(imageUrl);
  if (!publicId) return;

  ensureCloudinaryConfigured();
  await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
};

module.exports = { uploadImageBuffer, deleteImageByUrl };
