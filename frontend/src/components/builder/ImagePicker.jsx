import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { Spinner } from "../common/Feedback";
import { useAuth } from "../../context/AuthContext";
import { uploadService } from "../../services/miscService";
import { compressImage, validateImage } from "../../utils/image";

/**
 * Image upload: signed-in users upload to Cloudinary through the API; if storage
 * isn't configured (or for guests) the image is compressed and kept inside the CV.
 */
export default function ImagePicker({
  value,
  onChange,
  type = "photo",
  label = "Profile photo",
  round = true,
}) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const { isAuthenticated } = useAuth();

  const onFile = async (file) => {
    const err = validateImage(file, 5);
    if (err) {
      toast.error(err);
      return;
    }
    setBusy(true);
    try {
      let url = null;
      if (isAuthenticated) {
        try {
          url = (await uploadService.image(file, type)).image.url;
        } catch (e) {
          if (e.status !== 503)
            toast.error(
              `${e.message} Storing the image inside your CV instead.`,
            );
        }
      }
      if (!url)
        url = await compressImage(file, type === "photo" ? 1200 : 1400, 0.94);
      onChange(url);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => input.current?.click()}
        className={`relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden border-2 border-dashed border-ink-200 bg-ink-50 text-ink-300 transition hover:border-cobalt-400 hover:text-cobalt-500 dark:border-ink-600 dark:bg-ink-900 ${round ? "rounded-full" : "rounded-xl"}`}
        aria-label={`Upload ${label}`}
      >
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImagePlus size={24} />
        )}
        {busy && (
          <span className="absolute inset-0 grid place-items-center bg-white/80 dark:bg-ink-900/80">
            <Spinner />
          </span>
        )}
      </button>
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-ink-400">JPG, PNG or WEBP · max 5 MB</p>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            className="btn-outline px-3 py-1.5 text-xs"
            onClick={() => input.current?.click()}
            disabled={busy}
          >
            {value ? "Change" : "Upload"}
          </button>
          {value && (
            <button
              type="button"
              className="btn-ghost px-2 py-1.5 text-xs text-red-600"
              onClick={() => onChange("")}
            >
              <Trash2 size={13} />
              Remove
            </button>
          )}
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
      />
    </div>
  );
}
