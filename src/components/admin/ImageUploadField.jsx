import { useState, useRef, forwardRef, useImperativeHandle } from "react";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 5 * 1024 * 1024;

function friendlyError(err) {
  const code = err?.code;
  if (code === "FILE_TOO_LARGE") return "File must be 5 MB or smaller.";
  if (code === "INVALID_MULTIPART") return "Invalid file format.";
  if (code === "MISSING_FILE") return "No file selected.";
  if (code === "STORAGE_ERROR") return "Upload service unavailable. Try again.";
  return err?.message || "Upload failed.";
}

const ImageUploadField = forwardRef(function ImageUploadField(
  { label, currentImageUrl, onUpload, onRemove },
  ref,
) {
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [pendingRemoval, setPendingRemoval] = useState(false);
  const inputRef = useRef(null);
  const pendingRef = useRef({ file: null, removal: false });

  useImperativeHandle(ref, () => ({
    hasPending() {
      return !!pendingRef.current.file || pendingRef.current.removal;
    },
    async commit() {
      const { file, removal } = pendingRef.current;
      if (!file && !removal) return;

      if (file) {
        setUploading(true);
        setError("");
        try {
          const formData = new FormData();
          formData.append("file", file);
          await onUpload(formData);
          pendingRef.current = { file: null, removal: false };
          setPendingRemoval(false);
          setSelectedFile(null);
          setPreview(null);
          if (inputRef.current) inputRef.current.value = "";
        } catch (err) {
          setError(friendlyError(err));
          throw err;
        } finally {
          setUploading(false);
        }
      } else if (removal) {
        setUploading(true);
        setError("");
        try {
          await onRemove();
          pendingRef.current = { file: null, removal: false };
          setPendingRemoval(false);
          setSelectedFile(null);
          setPreview(null);
          if (inputRef.current) inputRef.current.value = "";
        } catch (err) {
          setError(friendlyError(err));
          throw err;
        } finally {
          setUploading(false);
        }
      }
    },
  }));

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("File must be JPEG, PNG, or WebP.");
      return;
    }

    if (file.size > MAX_SIZE) {
      setError("File must be under 5 MB.");
      return;
    }

    setSelectedFile(file);

    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);

    pendingRef.current = { file, removal: false };
    setPendingRemoval(false);
  }

  function handleRemove() {
    pendingRef.current = { file: null, removal: true };
    setPendingRemoval(true);
    setSelectedFile(null);
    setPreview(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleCancel() {
    setSelectedFile(null);
    setPreview(null);
    setError("");
    setPendingRemoval(false);
    pendingRef.current = { file: null, removal: false };
    if (inputRef.current) inputRef.current.value = "";
  }

  const displayUrl = preview || (!pendingRemoval ? currentImageUrl : null);

  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground">
        {label}
      </label>

      <div className="flex items-start gap-3">
        {displayUrl && (
          <img
            src={displayUrl}
            alt=""
            className="h-16 w-16 shrink-0 object-cover"
          />
        )}

        <div className="min-w-0 flex-1">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
            aria-label={`Upload ${label}`}
          />
          {selectedFile ? (
            <>
              <p className="truncate text-xs text-muted">
                {selectedFile.name}
                <span className="ml-1 text-muted/60">
                  ({(selectedFile.size / 1024).toFixed(0)} KB)
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-primary">Pending changes</p>
              <div className="mt-2 flex gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : displayUrl && !pendingRemoval ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="text-xs text-muted transition-colors hover:text-foreground"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={uploading}
                className="text-xs text-muted transition-colors hover:text-error"
              >
                Remove
              </button>
            </div>
          ) : pendingRemoval ? (
            <>
              <p className="text-xs text-muted/60">
                Image will be removed when saved.
              </p>
              <div className="mt-2 flex gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-xs text-muted transition-colors hover:text-foreground"
              >
                Choose image
              </button>
              <p className="mt-0.5 text-[11px] text-muted/50">
                JPEG, PNG, or WebP. Max 5 MB.
              </p>
            </>
          )}
        </div>
      </div>

      {error && <p className="mt-1 text-xs text-error">{error}</p>}
    </div>
  );
});

export default ImageUploadField;
