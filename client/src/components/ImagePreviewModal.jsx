import { Copy, ExternalLink, X } from "lucide-react";
import toast from "react-hot-toast";

function ImagePreviewModal({ image, onClose }) {
  if (!image) return null;

  const copyUrl = async () => {
    await navigator.clipboard.writeText(image.imageUrl);
    toast.success("Cloudinary URL copied");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-4xl overflow-hidden rounded-lg bg-white shadow-soft dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="min-w-0">
            <h2 className="truncate text-base font-semibold">{image.originalName}</h2>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{image.imageUrl}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            title="Close preview"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] bg-slate-100 p-4 dark:bg-slate-950">
          <img src={image.imageUrl} alt={image.originalName} className="mx-auto max-h-[62vh] rounded-md object-contain" />
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-600 dark:text-slate-300">
            {image.format?.toUpperCase()} · {(image.size / (1024 * 1024)).toFixed(2)} MB
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={copyUrl}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              <Copy className="h-4 w-4" />
              Copy URL
            </button>
            <a
              href={image.imageUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-teal-700"
            >
              <ExternalLink className="h-4 w-4" />
              Open
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ImagePreviewModal;
