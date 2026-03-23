import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Uploads an image (Base64 string) to Cloudinary
 * @param fileStr - Base64 string of the image
 * @param folder - Folder name in Cloudinary (e.g. 'kyc', 'settings')
 * @returns {Promise<string>} - The secure URL of the uploaded image
 */
export const uploadImage = async (fileStr: string, folder: string) => {
  try {
    // If it's already a URL (e.g. from a previous upload), just return it
    if (fileStr.startsWith('http')) {
      return fileStr;
    }

    const uploadResponse = await cloudinary.uploader.upload(fileStr, {
      folder: `merchant_platform/${folder}`,
      resource_type: 'auto',
      timeout: 120000,
    });
    
    return uploadResponse.secure_url;
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw new Error('Failed to upload image to Cloudinary');
  }
};
