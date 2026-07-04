import { ImagePlus, Images, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import Gallery from "./components/Gallery.jsx";
import ImageUploader from "./components/ImageUploader.jsx";

const tabs = [
  { id: "upload", label: "Upload", icon: ImagePlus },
  { id: "gallery", label: "Gallery", icon: Images },
];

function App() {
  const [activeTab, setActiveTab] = useState("upload");
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem("theme") === "dark");
  const [refreshGalleryKey, setRefreshGalleryKey] = useState(0);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const handleUploadComplete = (count) => {
    setRefreshGalleryKey((key) => key + 1);
    setActiveTab("gallery");
    toast.success(`${count} Images Uploaded Successfully`);
  };

  return (
    <div className="min-h-screen bg-stone-50 text-slate-950 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Toaster position="top-right" />

      <header className="border-b border-slate-200 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-sm font-medium text-teal-700 dark:text-teal-300">Cloudinary + MongoDB</p>
            <h1 className="text-2xl font-semibold tracking-normal sm:text-3xl">Bulk Image Upload Dashboard</h1>
          </div>

          <div className="flex items-center gap-2">
            <nav className="flex rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? "bg-white text-slate-950 shadow-sm dark:bg-slate-800 dark:text-white"
                        : "text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setDarkMode((value) => !value)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === "upload" ? (
          <ImageUploader onUploadComplete={handleUploadComplete} />
        ) : (
          <Gallery refreshKey={refreshGalleryKey} />
        )}
      </main>
    </div>
  );
}

export default App;
