export const MAX_FILES = 20;
export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export const validateImageFile = (file) => {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Only JPG, PNG and WEBP files are allowed";
  }

  if (file.size > MAX_FILE_SIZE) {
    return "File exceeds 10 MB limit";
  }

  return null;
};

export const formatBytes = (bytes) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
};
