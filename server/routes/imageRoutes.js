import express from "express";
import {
  deleteImage,
  getImages,
  uploadImages as uploadImagesController,
} from "../controllers/imageController.js";
import { uploadImages } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post("/upload", uploadImages, uploadImagesController);
router.get("/", getImages);
router.delete("/:id", deleteImage);

export default router;
