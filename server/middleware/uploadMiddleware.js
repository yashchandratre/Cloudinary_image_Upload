import fs from "fs";
import multer from "multer";
import path from "path";

const uploadDirectory = "uploads";
const allowedMimeTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const maxFileSize = 10 * 1024 * 1024;
const maxFiles = 20;

if (!fs.existsSync(uploadDirectory)) {
  fs.mkdirSync(uploadDirectory, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDirectory);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    cb(new Error("Only JPG, PNG and WEBP files are allowed"));
    return;
  }

  cb(null, true);
};

const multerUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxFileSize,
    files: maxFiles,
  },
});

export const uploadImages = (req, res, next) => {
  const upload = multerUpload.array("images", maxFiles);

  upload(req, res, (error) => {
    if (!error) {
      next();
      return;
    }

    if (error instanceof multer.MulterError) {
      if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "File exceeds 10 MB limit",
        });
      }

      if (error.code === "LIMIT_FILE_COUNT") {
        return res.status(400).json({
          success: false,
          message: "You can upload up to 20 images at once",
        });
      }
    }

    res.status(400).json({
      success: false,
      message: error.message || "Image upload failed",
    });
  });
};
