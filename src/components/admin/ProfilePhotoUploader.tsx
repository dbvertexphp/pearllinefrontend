import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Trash2, Upload } from "lucide-react";
import {
  MAX_PROFILE_IMAGE_BYTES,
  PROFILE_IMAGE_TYPES,
  removeAdminProfileImage,
  uploadAdminProfileImage,
} from "../../lib/api";
import { springBouncy, springSnappy } from "../../lib/motion";
import AdminAvatar from "./AdminAvatar";

export type PhotoStatus = { type: "success" | "error"; text: string } | null;

interface ProfilePhotoUploaderProps {
  name?: string;
  image?: string;
  onStatus: (status: PhotoStatus) => void;
}

function validateFile(file: File): string | null {
  if (!PROFILE_IMAGE_TYPES.includes(file.type))
    return "Please choose a JPG, PNG or WEBP image.";
  if (file.size > MAX_PROFILE_IMAGE_BYTES)
    return "Image must be 2 MB or smaller.";
  return null;
}

export default function ProfilePhotoUploader({
  name,
  image,
  onStatus,
}: ProfilePhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [dragging, setDragging] = useState(false);

  // Free the object URL whenever the preview changes or the component unmounts.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleFile(file: File | undefined) {
    if (!file || busy) return;
    const problem = validateFile(file);
    if (problem) {
      onStatus({ type: "error", text: problem });
      return;
    }

    onStatus(null);
    setPreviewUrl(URL.createObjectURL(file));
    setBusy("upload");
    try {
      await uploadAdminProfileImage(file);
      onStatus({ type: "success", text: "Profile photo updated." });
    } catch (error) {
      onStatus({
        type: "error",
        text:
          error instanceof Error ?
            error.message
          : "Upload failed. Please try again.",
      });
    } finally {
      setPreviewUrl(undefined);
      setBusy(null);
    }
  }

  async function handleRemove() {
    if (busy) return;
    onStatus(null);
    setBusy("remove");
    try {
      await removeAdminProfileImage();
      onStatus({ type: "success", text: "Profile photo removed." });
    } catch (error) {
      onStatus({
        type: "error",
        text:
          error instanceof Error ?
            error.message
          : "Could not remove the photo.",
      });
    } finally {
      setBusy(null);
    }
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    void handleFile(event.target.files?.[0]);
    event.target.value = ""; // allow picking the same file again
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files?.[0]);
  }

  return (
    <div className="flex shrink-0 flex-col items-center gap-2.5">
      <motion.button
        type="button"
        className="group relative rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-700 disabled:cursor-wait"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        disabled={busy !== null}
        aria-label={image ? "Change profile photo" : "Upload profile photo"}
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: dragging ? 1.08 : 1, rotate: 0 }}
        transition={springBouncy}
        whileHover={busy ? undefined : { scale: 1.05 }}
        whileTap={busy ? undefined : { scale: 0.95 }}>
        {/* soft pulsing ring */}
        <motion.span
          className="absolute -inset-1 rounded-full border-2 border-[#42b2cc]/40"
          animate={{ scale: [1, 1.18], opacity: [0.7, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
          aria-hidden="true"
        />

        <AdminAvatar
          name={name}
          image={image}
          previewUrl={previewUrl}
          className={`size-24 bg-linear-to-br from-[#d7eff2] to-[#bfe6ec] ring-4 transition-[box-shadow] ${
            dragging ? "ring-[#42b2cc]" : "ring-white"
          } shadow-[0_10px_30px_-12px_rgba(39,139,166,0.6)]`}
          textClassName="text-3xl text-[#276477]"
        />

        {/* hover / drag overlay */}
        <span
          className={`absolute inset-0 grid place-items-center rounded-full bg-[#163745]/55 text-white transition-opacity duration-300 ${
            dragging ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          } ${busy ? "hidden" : ""}`}
          aria-hidden="true">
          <span className="flex flex-col items-center gap-0.5 text-[11px] font-semibold">
            <Camera className="size-5" />
            {dragging ? "Drop" : "Change"}
          </span>
        </span>

        {/* busy overlay with spinning arc */}
        <AnimatePresence>
          {busy && (
            <motion.span
              className="absolute inset-0 grid place-items-center rounded-full bg-white/55 backdrop-blur-[1px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden="true">
              <motion.span
                className="size-10 rounded-full border-[3px] border-[#3a9bb2]/20 border-t-[#3a9bb2]"
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              />
            </motion.span>
          )}
        </AnimatePresence>

        {/* camera badge */}
        <motion.span
          className="absolute -bottom-0.5 -right-0.5 grid size-8 place-items-center rounded-full border-2 border-white bg-[#278ba6] text-white shadow-md"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ ...springBouncy, delay: 0.45 }}
          aria-hidden="true">
          <Camera className="size-4" />
        </motion.span>
      </motion.button>

      <input
        ref={inputRef}
        type="file"
        accept={PROFILE_IMAGE_TYPES.join(",")}
        className="sr-only"
        tabIndex={-1}
        onChange={handleInputChange}
      />

      <div className="flex items-center gap-1">
        <motion.button
          type="button"
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-semibold text-[#2b7f95] transition-colors hover:bg-[#eaf6f8] disabled:opacity-50"
          onClick={() => inputRef.current?.click()}
          disabled={busy !== null}
          whileTap={{ scale: 0.94 }}
          transition={springSnappy}>
          <Upload className="size-3.5" />
          {busy === "upload" ?
            "Uploading..."
          : image ?
            "Change"
          : "Upload"}
        </motion.button>
        <AnimatePresence initial={false}>
          {image && (
            <motion.button
              type="button"
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[13px] font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50"
              onClick={handleRemove}
              disabled={busy !== null}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              whileTap={{ scale: 0.94 }}>
              <Trash2 className="size-3.5" />
              {busy === "remove" ? "Removing..." : "Remove"}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
