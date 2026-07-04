import { ChevronLeft, ChevronRight, Copy, ExternalLink, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/axios";
import ImagePreviewModal from "./ImagePreviewModal.jsx";
import LoadingSpinner from "./LoadingSpinner.jsx";

const limit = 12;

function Gallery({ refreshKey }) {
  const [images, setImages] = useState([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);

  const fetchImages = async () => {
    try {
      setIsLoading(true);
      const response = await api.get("/images", {
        params: { page, limit, search },
      });
      setImages(response.data.images || []);
      setTotalPages(response.data.totalPages || 1);
      setTotal(response.data.total || 0);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to load gallery");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timeout = setTimeout(fetchImages, 250);
    return () => clearTimeout(timeout);
  }, [page, search, refreshKey]);

  const deleteImage = async (id) => {
    const confirmed = window.confirm("Delete this image from Cloudinary and MongoDB?");
    if (!confirmed) return;

    try {
      await api.delete(`/images/${id}`);
      toast.success("Image deleted successfully");
      fetchImages();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    }
  };

  const copyUrl = async (url) => {
    await navigator.clipboard.writeText(url);
    toast.success("Cloudinary URL copied");
  };

  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Gallery</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{total} uploaded images stored in MongoDB</p>
        </div>

        <label className="relative block w-full md:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by name, URL, or public ID"
            className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-500/15 dark:border-slate-800 dark:bg-slate-900"
          />
        </label>
      </div>

      {isLoading ? (
        <LoadingSpinner label="Loading images" />
      ) : images.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <h3 className="text-lg font-semibold">No images found</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Upload images or adjust the search term.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {images.map((image) => (
              <article key={image._id} className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  className="block aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-950"
                >
                  <img src={image.imageUrl} alt={image.originalName} className="h-full w-full object-cover transition duration-300 hover:scale-105" />
                </button>

                <div className="space-y-3 p-4">
                  <div>
                    <h3 className="truncate text-sm font-semibold">{image.originalName}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Uploaded {new Date(image.uploadedAt).toLocaleString()}
                    </p>
                  </div>

                  <p className="line-clamp-2 break-all rounded-md bg-slate-100 p-2 text-xs text-slate-600 dark:bg-slate-950 dark:text-slate-300">
                    {image.imageUrl}
                  </p>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => copyUrl(image.imageUrl)}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                      title="Copy Cloudinary URL"
                      aria-label="Copy Cloudinary URL"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <a
                      href={image.imageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 transition hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                      title="Open Cloudinary URL"
                      aria-label="Open Cloudinary URL"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => deleteImage(image._id)}
                      className="inline-flex items-center justify-center rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 dark:border-red-900/80 dark:hover:bg-red-950/40"
                      title="Delete image"
                      aria-label="Delete image"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(value - 1, 1))}
              disabled={page === 1}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <span className="text-sm text-slate-600 dark:text-slate-300">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(value + 1, totalPages))}
              disabled={page === totalPages}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-slate-800"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}

      <ImagePreviewModal image={selectedImage} onClose={() => setSelectedImage(null)} />
    </section>
  );
}

export default Gallery;
