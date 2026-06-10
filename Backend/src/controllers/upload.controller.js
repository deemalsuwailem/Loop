const minioClient = require('../config/minio');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');

const BUCKET_NAME = process.env.MINIO_BUCKET || 'loop-event-management';
const EXTERNAL_URL = process.env.MINIO_EXTERNAL_URL || 'http://localhost:9000';

exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image file' });
    }

    // Generate unique name
    const fileExt = path.extname(req.file.originalname);
    const uniqueName = `${crypto.randomBytes(16).toString('hex')}${fileExt}`;

    let imageUrl = '';

    try {
      // Upload to MinIO
      await minioClient.putObject(
        BUCKET_NAME,
        uniqueName,
        req.file.buffer,
        req.file.size,
        { 'Content-Type': req.file.mimetype }
      );

      // Construct public image URL
      imageUrl = `${EXTERNAL_URL}/${BUCKET_NAME}/${uniqueName}`;
    } catch (s3Error) {
      console.warn('MinIO/S3 upload failed. Falling back to local filesystem storage...', s3Error.message);

      // Local fallback folder
      const uploadDir = path.join(__dirname, '../../public/uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      const filePath = path.join(uploadDir, uniqueName);
      await fs.promises.writeFile(filePath, req.file.buffer);

      // Construct local server image URL
      const host = req.get('host') || 'localhost:5001';
      imageUrl = `${req.protocol}://${host}/uploads/${uniqueName}`;
    }

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      url: imageUrl,
      filename: uniqueName
    });
  } catch (err) {
    console.error('Image upload error:', err);
    res.status(500).json({ success: false, message: 'Failed to upload image', error: err.message });
  }
};
