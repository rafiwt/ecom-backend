const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

// Use memory storage to process the image stream with sharp
const multerStorage = multer.memoryStorage();

// Multer filter for images only
const multerFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image')) {
        cb(null, true);
    } else {
        cb(new Error('Not an image! Please upload only images.'), false);
    }
};

const upload = multer({
    storage: multerStorage,
    fileFilter: multerFilter,
});

/**
 * Service to handle image resizing, conversion to WEBP, and saving.
 * 
 * @param {Buffer} fileBuffer - The image buffer from multer
 * @param {string} folder - The sub-directory in public/ (e.g., 'categories', 'products')
 * @param {number} width - Optional width to resize
 * @param {number} height - Optional height to resize
 * @returns {string} - The relative URL path to the saved image
 */
const uploadAndProcessImage = async (fileBuffer, folder = 'uploads', width = null, height = null) => {
    if (!fileBuffer) return null;

    const filename = `${uuidv4()}.webp`;
    const uploadPath = path.join(__dirname, '..', '..', 'public', folder);

    // Ensure directory exists
    if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true });
    }

    const dest = path.join(uploadPath, filename);

    const sharpInstance = sharp(fileBuffer);

    if (width || height) {
        sharpInstance.resize(width, height, { fit: 'inside', withoutEnlargement: true });
    }

    await sharpInstance
        .webp({ quality: 80 })
        .toFile(dest);

    return `/${folder}/${filename}`;
};

module.exports = {
    upload,
    uploadAndProcessImage,
};
