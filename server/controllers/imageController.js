import fs from "fs/promises";
import cloudinary from "../config/cloudinary.js";
import Image from "../models/Image.js";

const removeLocalFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch {
    // Temporary files are best-effort cleanup only.
  }
};

export const uploadImages = async (req, res, next) => {
  try {
    const files = req.files || [];

    if (!files.length) {
      return res.status(400).json({
        success: false,
        message: "Please select at least one image",
      });
    }

    const uploadedImages = await Promise.all(
      files.map(async (file) => {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: "bulk-image-upload-demo",
          resource_type: "image",
        });

        await removeLocalFile(file.path);

        return {
          originalName: file.originalname,
          public_id: result.public_id,
          imageUrl: result.secure_url,
          format: result.format,
          size: file.size,
          uploadedAt: new Date(),
        };
      })
    );

    const savedImages = await Image.insertMany(uploadedImages);

    res.status(201).json({
      success: true,
      message: `${savedImages.length} Images Uploaded Successfully`,
      count: savedImages.length,
      images: savedImages,
    });
  } catch (error) {
    if (req.files?.length) {
      await Promise.all(req.files.map((file) => removeLocalFile(file.path)));
    }
    next(error);
  }
};

export const getImages = async (req, res, next) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
    const search = req.query.search?.trim() || "";

    const query = search
      ? {
          $or: [
            { originalName: { $regex: search, $options: "i" } },
            { public_id: { $regex: search, $options: "i" } },
            { imageUrl: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    const [images, total] = await Promise.all([
      Image.find(query)
        .sort({ uploadedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Image.countDocuments(query),
    ]);

    res.json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      images,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteImage = async (req, res, next) => {
  try {
    const image = await Image.findById(req.params.id);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    await cloudinary.uploader.destroy(image.public_id);
    await Image.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Image deleted successfully",
      deletedId: req.params.id,
    });
  } catch (error) {
    next(error);
  }
};
