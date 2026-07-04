import { ImagePlus, Loader2, Trash2, Upload, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import { formatBytes, MAX_FILES, validateImageFile } from "../utils/fileValidation";

function ImageUploader({ onUploadComplete }) {
  const inputRef = useRef(null);
  const [selectedImages, setSelectedImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadingText, setUploadingText] = useState("");

  const totalSize = useMemo(
    () => selectedImages.reduce((sum, image) => sum + image.file.size, 0),
    [selectedImages]
  );

  const addFiles = (fileList) => {
    const incomingFiles = Array.from(fileList);
    const availableSlots = MAX_FILES - selectedImages.length;

    if (availableSlots <= 0) {
      toast.error("You can upload up to 20 images at once");
      return;
    }

    const validImages = [];

    for (const file of incomingFiles.slice(0, availableSlots)) {
      const error = validateImageFile(file);
      if (error) {
        toast.error(error);
        continue;
      }

      validImages.push({
        id: `${file.name}-${file.lastModified}-${crypto.randomUUID()}`,
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    if (incomingFiles.length > availableSlots) {
      toast.error("You can upload up to 20 images at once");
    }

    setSelectedImages((images) => [...images, ...validImages]);
  };

  const handleInputChange = (event) => {
    addFiles(event.target.files);
    event.target.value = "";
  };

  const removeImage = (id) => {
    setSelectedImages((images) => {
      const imageToRemove = images.find((image) => image.id === id);
      if (imageToRemove) URL.revokeObjectURL(imageToRemove.previewUrl);
      return images.filter((image) => image.id !== id);
    });
  };

  const clearImages = () => {
    selectedImages.forEach((image) => URL.revokeObjectURL(image.previewUrl));
    setSelectedImages([]);
    setProgress(0);
    setUploadingText("");
  };

  const uploadImages = async () => {
    if (!selectedImages.length) {
      toast.error("Please select at least one image");
      return;
    }

    const formData = new FormData();
    selectedImages.forEach((image) => formData.append("images", image.file));

    try {
      setIsUploading(true);
      setProgress(0);
      setUploadingText(`Uploading Image 1 of ${selectedImages.length}...`);

      const response = await api.post("/images/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          const percent = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
          const currentImage = Math.min(Math.max(Math.ceil((percent / 100) * selectedImages.length), 1), selectedImages.length);
          setProgress(percent);
          setUploadingText(`Uploading Image ${currentImage} of ${selectedImages.length}...`);
        },
      });

      clearImages();
      onUploadComplete(response.data.count || selectedImages.length);
    } catch (error) {
      const message = error.response?.data?.message || "Upload failed. Please try again.";
      toast.error(message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div
          onDragEnter={(event) => {
            event.preventDefault();
            setIsDragging(true);
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            event.preventDefault();
            setIsDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setIsDragging(false);
            addFiles(event.dataTransfer.files);
          }}
          className={`flex min-h-[260px] flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition ${
            isDragging
              ? "border-teal-500 bg-teal-50 dark:bg-teal-950/30"
              : "border-slate-300 bg-slate-50 dark:border-slate-700 dark:bg-slate-950"
          }`}
        >
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-lg bg-teal-100 text-teal-700 dark:bg-teal-900/60 dark:text-teal-200">
            <ImagePlus className="h-7 w-7" />
          </div>
          <h2 className="text-xl font-semibold">Upload multiple product images</h2>
          <p className="mt-2 max-w-xl text-sm text-slate-600 dark:text-slate-300">
            Drag images here or choose files from your device. JPG, JPEG, PNG and WEBP are supported.
          </p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isUploading}
          >
            <Upload className="h-4 w-4" />
            Select Files
          </button>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleInputChange}
            className="hidden"
          />
        </div>

        {selectedImages.length > 0 && (
          <div className="mt-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold">Preview Grid</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {selectedImages.length} of {MAX_FILES} selected · {formatBytes(totalSize)}
                </p>
              </div>
              <button
                type="button"
                onClick={clearImages}
                disabled={isUploading}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                <Trash2 className="h-4 w-4" />
                Clear All Images
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
              {selectedImages.map((image, index) => (
                <div key={image.id} className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-950">
                  <img src={image.previewUrl} alt={image.file.name} className="h-full w-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-slate-950/75 p-2 text-left text-white">
                    <p className="truncate text-xs font-medium">{index + 1}. {image.file.name}</p>
                    <p className="text-[11px] text-slate-300">{formatBytes(image.file.size)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    disabled={isUploading}
                    className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-700 opacity-100 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50 md:opacity-0 md:group-hover:opacity-100"
                    title="Remove image"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-lg font-semibold">Upload Status</h3>
        <div className="mt-4 space-y-4">
          <div className="rounded-lg bg-slate-100 p-4 dark:bg-slate-950">
            <p className="text-sm text-slate-500 dark:text-slate-400">Selected</p>
            <p className="mt-1 text-3xl font-semibold">{selectedImages.length}</p>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span>{uploadingText || "Ready to upload"}</span>
              <span>{progress}%</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div className="h-full rounded-full bg-teal-600 transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <button
            type="button"
            onClick={uploadImages}
            disabled={isUploading || selectedImages.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
          >
            {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {isUploading ? "Uploading..." : "Upload Images"}
          </button>
        </div>
      </aside>
    </section>
  );
}

export default ImageUploader;
