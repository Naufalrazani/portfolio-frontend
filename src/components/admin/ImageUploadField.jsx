import { useState, useRef } from "react";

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

export default function ImageUploadField({
  label,
  currentImageUrl,
  onUpload,
  onRemove,
}) {
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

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
  }

  async function handleUpload() {
    if (!selectedFile) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      await onUpload(formData);
      setSelectedFile(null);
      setPreview(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove() {
    setRemoving(true);
    setError("");
    try {
      await onRemove();
      setSelectedFile(null);
      setPreview(null);
      if (inputRef.current) inputRef.current.value = "";
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setRemoving(false);
    }
  }

  function handleCancel() {
    setSelectedFile(null);
    setPreview(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  }

  const displayUrl = preview || currentImageUrl;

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
          {displayUrl && !selectedFile ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading || removing}
                className="text-xs text-muted transition-colors hover:text-foreground"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={uploading || removing}
                className="text-xs text-muted transition-colors hover:text-error"
              >
                {removing ? "Removing..." : "Remove"}
              </button>
            </div>
          ) : selectedFile ? (
            <>
              <p className="truncate text-xs text-muted">
                {selectedFile.name}
                <span className="ml-1 text-muted/60">
                  ({(selectedFile.size / 1024).toFixed(0)} KB)
                </span>
              </p>
              <div className="mt-2 flex gap-3">
                <button
                  type="button"
                  onClick={handleUpload}
                  disabled={uploading}
                  className="border border-foreground bg-foreground px-3 py-1 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary disabled:opacity-50"
                >
                  {uploading ? "Uploading..." : "Upload"}
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={uploading}
                  className="px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
                aria-label={`Upload ${label}`}
              />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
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

      {error && (
        <p className="mt-1 text-xs text-error">{error}</p>
      )}
    </div>
  );
}
