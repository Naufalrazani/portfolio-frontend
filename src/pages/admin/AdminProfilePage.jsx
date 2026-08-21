import { useState, useEffect, useCallback, useRef, forwardRef, useImperativeHandle } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import {
  getProfile,
  createProfile,
  updateProfile,
  uploadProfileImage,
  deleteProfileImage,
  uploadProfileResume,
  deleteProfileResume,
} from "../../services/api/profile.api";
import ImageUploadField from "../../components/admin/ImageUploadField";

const EMPTY_FORM = {
  name: "",
  headline: "",
  bio: "",
  location: "",
  email: "",
};

function toFormValue(profile) {
  if (!profile) return EMPTY_FORM;
  return {
    name: profile.name ?? "",
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    location: profile.location ?? "",
    email: profile.email ?? "",
  };
}

function buildPayload(form) {
  const data = {};
  data.name = form.name.trim();
  data.headline = form.headline.trim();
  data.bio = form.bio.trim();
  data.location = form.location.trim() || null;
  data.email = form.email.trim() || null;
  return data;
}

function fieldErrors(error) {
  if (!error || !error.message) return {};
  const msg = error.message;
  const map = {};
  if (msg.includes("Name")) map.name = msg;
  else if (msg.includes("Headline")) map.headline = msg;
  else if (msg.includes("Bio")) map.bio = msg;
  else if (msg.includes("Location")) map.location = msg;
  else if (msg.includes("Email")) map.email = msg;
  else if (msg.includes("Profile image")) map.profileImageUrl = msg;
  else if (msg.includes("Resume")) map.resumeUrl = msg;
  return map;
}

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminProfilePage() {
  const { token, logout } = useAuth();
  const [form, setForm] = useState(EMPTY_FORM);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState(null);
  const [fieldError, setFieldError] = useState({});
  const [success, setSuccess] = useState(null);
  const [notConfigured, setNotConfigured] = useState(false);
  const [profileData, setProfileData] = useState(null);

  const imageRef = useRef(null);
  const resumeRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await getProfile({ signal: controller.signal });
        setForm(toFormValue(data));
        setProfileData(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof Error && (err.code === "NOT_FOUND" || err.status === 404)) {
          setNotConfigured(true);
          return;
        }
        handleAuthError(err, logout);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    load();

    return () => controller.abort();
  }, [token, logout]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldError((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setSuccess(null);
    setError(null);
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError(null);
      setFieldError({});
      setSuccess(null);

      const payload = buildPayload(form);

      if (!payload.name) {
        setFieldError({ name: "Name is required." });
        return;
      }
      if (!payload.headline) {
        setFieldError({ headline: "Headline is required." });
        return;
      }
      if (!payload.bio) {
        setFieldError({ bio: "Bio is required." });
        return;
      }

      const hasImagePending = imageRef.current?.hasPending();
      const hasResumePending = resumeRef.current?.hasPending();

      if (notConfigured) {
        setIsCreating(true);
      } else {
        setIsSaving(true);
      }

      try {
        let data;
        const isNew = notConfigured;
        if (isNew) {
          data = await createProfile(payload, { token });
          setForm(toFormValue(data));
          setProfileData(data);
          setNotConfigured(false);
        }

        if (hasImagePending) {
          await imageRef.current.commit();
        }
        if (hasResumePending) {
          await resumeRef.current.commit();
        }

        if (!isNew) {
          data = await updateProfile(payload, { token });
          setForm(toFormValue(data));
          setProfileData(data);
        }
        setSuccess(isNew ? "Profile created successfully." : "Profile updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;

        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setFieldError(errors);
        } else if (err instanceof Error && err.status === 409) {
          setError("A profile already exists. Please edit the existing profile.");
        } else {
          setError("Unable to save your profile right now. Please try again.");
        }
      } finally {
        setIsSaving(false);
        setIsCreating(false);
      }
    },
    [form, token, logout, notConfigured],
  );

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Profile
        </h1>
        <div className="py-8 text-xs text-muted">Loading profile...</div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
        Profile
      </h1>
      <p className="mb-8 text-sm text-muted/70">
        {notConfigured
          ? "Profile information has not been configured yet."
          : "Manage the information displayed on your public portfolio."}
      </p>

      {success && (
        <div role="status" className="mb-6 text-xs text-primary">
          {success}
        </div>
      )}

      {error && (
        <div role="alert" className="mb-6 text-xs text-error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="max-w-xl">
          <Field
            label="Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            error={fieldError.name}
            required
            disabled={isSaving || isCreating}
          />
          <Field
            label="Professional Title"
            name="headline"
            value={form.headline}
            onChange={handleChange}
            error={fieldError.headline}
            required
            disabled={isSaving || isCreating}
          />
          <Field
            label="Location"
            name="location"
            value={form.location}
            onChange={handleChange}
            error={fieldError.location}
            disabled={isSaving || isCreating}
          />
          <Textarea
            label="Bio"
            name="bio"
            value={form.bio}
            onChange={handleChange}
            error={fieldError.bio}
            required
            disabled={isSaving || isCreating}
          />
          <Field
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={fieldError.email}
            disabled={isSaving || isCreating}
          />
          <ImageUploadField
            ref={imageRef}
            label="Profile Image"
            currentImageUrl={profileData?.profileImageUrl}
            onUpload={(formData) => uploadProfileImage(formData.get("file"), { token })}
            onRemove={() => deleteProfileImage({ token })}
          />
          <ResumeUploadField
            ref={resumeRef}
            currentResumeUrl={profileData?.resumeUrl}
            onUpload={(file) => uploadProfileResume(file, { token })}
            onRemove={() => deleteProfileResume({ token })}
          />
        </div>

        <div className="mt-8">
          <button
            type="submit"
            disabled={isSaving || isCreating}
            className="border border-foreground bg-foreground px-5 py-2.5 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary disabled:opacity-50"
          >
            {isSaving || isCreating ? "Saving..." : notConfigured ? "Create Profile" : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, name, type = "text", value, onChange, error, required, disabled }) {
  return (
    <div className="mb-4">
      <label
        htmlFor={`profile-${name}`}
        className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
      >
        {label}
        {required && <span className="ml-0.5 text-primary">*</span>}
      </label>
      <input
        id={`profile-${name}`}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
      />
      {error && (
        <p className="mt-1 text-xs text-error">{error}</p>
      )}
    </div>
  );
}

function Textarea({ label, name, value, onChange, error, required, disabled }) {
  return (
    <div className="mb-4">
      <label
        htmlFor={`profile-${name}`}
        className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
      >
        {label}
        {required && <span className="ml-0.5 text-primary">*</span>}
      </label>
      <textarea
        id={`profile-${name}`}
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        rows={5}
        className="w-full resize-y border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
      />
      {error && (
        <p className="mt-1 text-xs text-error">{error}</p>
      )}
    </div>
  );
}

const ResumeUploadField = forwardRef(function ResumeUploadField({ currentResumeUrl, onUpload, onRemove }, ref) {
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
          await onUpload(file);
          pendingRef.current = { file: null, removal: false };
          setPendingRemoval(false);
          setSelectedFile(null);
          if (inputRef.current) inputRef.current.value = "";
        } catch (err) {
          const code = err?.code;
          if (code === "FILE_TOO_LARGE") setError("File must be 10 MB or smaller.");
          else if (code === "INVALID_FILE_TYPE") setError("File must be PDF.");
          else setError(err?.message || "Upload failed.");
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
          if (inputRef.current) inputRef.current.value = "";
        } catch (err) {
          setError(err?.message || "Remove failed.");
          throw err;
        } finally {
          setUploading(false);
        }
      }
    },
  }));

  function getFilenameFromUrl(url) {
    if (!url) return "resume.pdf";
    const stem = url.split("/").pop().split("?")[0];
    if (stem.endsWith(".pdf")) return stem;
    return `${stem}.pdf`;
  }

  async function handleDownload() {
    if (!currentResumeUrl) return;
    try {
      const resp = await fetch(currentResumeUrl);
      if (!resp.ok) throw new Error("Failed to download resume.");
      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = getFilenameFromUrl(currentResumeUrl);
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
    } catch {
      setError("Failed to download resume.");
    }
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    if (file.type !== "application/pdf") {
      setError("File must be PDF.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File must be under 10 MB.");
      return;
    }
    setSelectedFile(file);
    pendingRef.current = { file, removal: false };
    setPendingRemoval(false);
  }

  function handleRemove() {
    pendingRef.current = { file: null, removal: true };
    setPendingRemoval(true);
    setSelectedFile(null);
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleCancel() {
    setSelectedFile(null);
    setError("");
    setPendingRemoval(false);
    pendingRef.current = { file: null, removal: false };
    if (inputRef.current) inputRef.current.value = "";
  }

  const displayName = currentResumeUrl
    ? getFilenameFromUrl(currentResumeUrl)
    : null;

  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground">
        Resume (PDF)
      </label>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload resume"
      />

      {selectedFile ? (
        <div>
          <p className="truncate text-xs text-muted">
            {selectedFile.name}
            <span className="ml-1 text-muted/60">
              PDF &middot; {formatFileSize(selectedFile.size)}
            </span>
          </p>
          <p className="mt-0.5 text-[11px] text-primary">Pending changes</p>
          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={uploading}
              className="px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : pendingRemoval ? (
        <div>
          <p className="text-xs text-muted/60">Resume will be removed when saved.</p>
          <div className="mt-2 flex gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : displayName ? (
        <div className="flex items-center gap-3">
          <span className="truncate text-xs text-foreground">{displayName}</span>
          <button
            type="button"
            onClick={handleDownload}
            className="text-xs text-muted transition-colors hover:text-foreground"
          >
            Download CV
          </button>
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
      ) : (
        <div>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="text-xs text-muted transition-colors hover:text-foreground"
          >
            Choose PDF
          </button>
          <p className="mt-0.5 text-[11px] text-muted/50">
            PDF only. Max 10 MB.
          </p>
        </div>
      )}

      {error && (
        <p className="mt-1 text-xs text-error">{error}</p>
      )}
    </div>
  );
});
