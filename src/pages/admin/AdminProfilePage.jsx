import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import { getProfile, createProfile, updateProfile } from "../../services/api/profile.api";

const EMPTY_FORM = {
  name: "",
  headline: "",
  bio: "",
  location: "",
  email: "",
  profileImageUrl: "",
  resumeUrl: "",
};

function toFormValue(profile) {
  if (!profile) return EMPTY_FORM;
  return {
    name: profile.name ?? "",
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    location: profile.location ?? "",
    email: profile.email ?? "",
    profileImageUrl: profile.profileImageUrl ?? "",
    resumeUrl: profile.resumeUrl ?? "",
  };
}

function buildPayload(form) {
  const data = {};
  data.name = form.name.trim();
  data.headline = form.headline.trim();
  data.bio = form.bio.trim();
  data.location = form.location.trim() || null;
  data.email = form.email.trim() || null;
  data.profileImageUrl = form.profileImageUrl.trim() || null;
  data.resumeUrl = form.resumeUrl.trim() || null;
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

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await getProfile({ signal: controller.signal });
        setForm(toFormValue(data));
      } catch (err) {
        if (controller.signal.aborted) return;
        if (err instanceof Error && err.name === "NOT_FOUND") {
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

      if (notConfigured) {
        setIsCreating(true);
      } else {
        setIsSaving(true);
      }

      try {
        let data;
        if (notConfigured) {
          data = await createProfile(payload, { token });
        } else {
          data = await updateProfile(payload, { token });
        }
        setForm(toFormValue(data));
        setNotConfigured(false);
        setSuccess(notConfigured ? "Profile created successfully." : "Profile updated successfully.");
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
          <Field
            label="Profile Image URL"
            name="profileImageUrl"
            type="url"
            value={form.profileImageUrl}
            onChange={handleChange}
            error={fieldError.profileImageUrl}
            disabled={isSaving || isCreating}
          />
          <Field
            label="Resume URL"
            name="resumeUrl"
            type="url"
            value={form.resumeUrl}
            onChange={handleChange}
            error={fieldError.resumeUrl}
            disabled={isSaving || isCreating}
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
