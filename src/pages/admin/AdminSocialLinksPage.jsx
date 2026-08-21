import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import {
  getSocialLinks,
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
} from "../../services/api/social-links.api";

const EMPTY_FORM = { platform: "", url: "", label: "", sortOrder: 0 };

function toFormValue(link) {
  return {
    platform: link.platform ?? "",
    url: link.url ?? "",
    label: link.label ?? "",
    sortOrder: link.sortOrder ?? 0,
  };
}

function buildPayload(form) {
  return {
    platform: form.platform.trim(),
    url: form.url.trim(),
    label: form.label.trim() || null,
    sortOrder: Number.isInteger(Number(form.sortOrder)) ? Number(form.sortOrder) : 0,
  };
}

function fieldErrors(error) {
  if (!error || !error.message) return {};
  const msg = error.message;
  const map = {};
  if (msg.includes("Platform")) map.platform = msg;
  else if (msg.includes("URL")) map.url = msg;
  else if (msg.includes("Label")) map.label = msg;
  else if (msg.includes("Sort order")) map.sortOrder = msg;
  return map;
}

export default function AdminSocialLinksPage() {
  const { token, logout } = useAuth();
  const [links, setLinks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const [isAdding, setIsAdding] = useState(false);
  const [addForm, setAddForm] = useState(EMPTY_FORM);
  const [addErrors, setAddErrors] = useState({});
  const [isAddSaving, setIsAddSaving] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_FORM);
  const [editErrors, setEditErrors] = useState({});
  const [isEditSaving, setIsEditSaving] = useState(false);

  const [deletingId, setDeletingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await getSocialLinks({ token, signal: controller.signal });
        if (!controller.signal.aborted) setLinks(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to load social links. Please try again.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    load();

    return () => controller.abort();
  }, [token, logout]);

  const handleAddChange = useCallback((e) => {
    const { name, value } = e.target;
    setAddForm((prev) => ({ ...prev, [name]: value }));
    setAddErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleAddSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setAddErrors({});
      setError(null);
      setSuccess(null);

      const payload = buildPayload(addForm);
      if (!payload.platform) {
        setAddErrors({ platform: "Platform is required." });
        return;
      }
      if (!payload.url) {
        setAddErrors({ url: "URL is required." });
        return;
      }

      setIsAddSaving(true);
      try {
        const created = await createSocialLink(payload, { token });
        setLinks((prev) => [...prev, created]);
        setAddForm(EMPTY_FORM);
        setIsAdding(false);
        setSuccess("Social link added successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setAddErrors(errors);
        } else if (err instanceof Error && err.status === 409) {
          setAddErrors({ platform: "A social link with this platform already exists." });
        } else {
          setError("Unable to add social link. Please try again.");
        }
      } finally {
        setIsAddSaving(false);
      }
    },
    [addForm, token, logout],
  );

  const handleEditStart = useCallback((link) => {
    setEditingId(link.id);
    setEditForm(toFormValue(link));
    setEditErrors({});
    setError(null);
    setSuccess(null);
    setIsAdding(false);
  }, []);

  const handleEditChange = useCallback((e) => {
    const { name, value } = e.target;
    setEditForm((prev) => ({ ...prev, [name]: value }));
    setEditErrors((prev) => {
      if (!(name in prev)) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }, []);

  const handleEditSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setEditErrors({});
      setError(null);
      setSuccess(null);

      const payload = buildPayload(editForm);
      if (!payload.platform) {
        setEditErrors({ platform: "Platform is required." });
        return;
      }
      if (!payload.url) {
        setEditErrors({ url: "URL is required." });
        return;
      }

      setIsEditSaving(true);
      try {
        const updated = await updateSocialLink(editingId, payload, { token });
        setLinks((prev) => prev.map((l) => (l.id === editingId ? updated : l)));
        setEditingId(null);
        setSuccess("Social link updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setEditErrors(errors);
        } else if (err instanceof Error && err.status === 409) {
          setEditErrors({ platform: "A social link with this platform already exists." });
        } else {
          setError("Unable to update social link. Please try again.");
        }
      } finally {
        setIsEditSaving(false);
      }
    },
    [editForm, editingId, token, logout],
  );

  const handleEditCancel = useCallback(() => {
    setEditingId(null);
    setEditErrors({});
  }, []);

  const handleDeleteConfirm = useCallback(
    async (id) => {
      setIsDeleting(true);
      setError(null);
      setSuccess(null);
      try {
        await deleteSocialLink(id, { token });
        setLinks((prev) => prev.filter((l) => l.id !== id));
        setDeletingId(null);
        setSuccess("Social link deleted.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to delete social link. Please try again.");
      } finally {
        setIsDeleting(false);
      }
    },
    [token, logout],
  );

  const handleDeleteCancel = useCallback(() => {
    setDeletingId(null);
  }, []);

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Social Links
        </h1>
        <div className="py-8 text-xs text-muted">Loading social links...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
            Social Links
          </h1>
          <p className="text-sm text-muted/70">
            Manage links displayed on your portfolio.
          </p>
        </div>
        {!isAdding && editingId === null && (
          <button
            type="button"
            onClick={() => {
              setIsAdding(true);
              setAddForm(EMPTY_FORM);
              setError(null);
              setSuccess(null);
            }}
            className="border border-foreground bg-foreground px-4 py-2 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary"
          >
            + Add Social Link
          </button>
        )}
      </div>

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

      {isAdding && (
        <div className="mb-8 border-t border-border pt-6">
          <h2 className="mb-4 text-[10px] font-semibold tracking-widest uppercase text-muted">
            New Social Link
          </h2>
          <form onSubmit={handleAddSubmit} noValidate>
            <div className="max-w-xl">
              <LinkFormFields
                form={addForm}
                onChange={handleAddChange}
                errors={addErrors}
                disabled={isAddSaving}
              />
            </div>
            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                disabled={isAddSaving}
                className="border border-foreground bg-foreground px-4 py-2 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary disabled:opacity-50"
              >
                {isAddSaving ? "Saving..." : "Add Link"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setAddErrors({});
                }}
                className="px-4 py-2 text-xs text-muted transition-colors hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {links.length === 0 && !isAdding ? (
        <div className="border-t border-border pt-6">
          <p className="text-sm text-muted/70">
            No social links have been added yet.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {links.map((link) => (
            <li key={link.id} className="border-t border-border">
              {editingId === link.id ? (
                <div className="py-5">
                  <form onSubmit={handleEditSubmit} noValidate>
                    <div className="max-w-xl">
                      <LinkFormFields
                        form={editForm}
                        onChange={handleEditChange}
                        errors={editErrors}
                        disabled={isEditSaving}
                      />
                    </div>
                    <div className="mt-4 flex gap-3">
                      <button
                        type="submit"
                        disabled={isEditSaving}
                        className="border border-foreground bg-foreground px-4 py-2 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary disabled:opacity-50"
                      >
                        {isEditSaving ? "Saving..." : "Save Changes"}
                      </button>
                      <button
                        type="button"
                        onClick={handleEditCancel}
                        className="px-4 py-2 text-xs text-muted transition-colors hover:text-foreground"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : deletingId === link.id ? (
                <div className="py-5">
                  <p className="mb-3 text-sm text-foreground">
                    Delete this social link?
                  </p>
                  <p className="mb-4 text-xs text-muted/70">
                    This social link will be removed from your portfolio.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(link.id)}
                      disabled={isDeleting}
                      className="border border-error bg-error px-4 py-2 text-xs font-semibold tracking-widest uppercase text-white transition-colors hover:opacity-90 disabled:opacity-50"
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteCancel}
                      className="px-4 py-2 text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-start justify-between py-5">
                  <div className="min-w-0 flex-1">
                    <div className="mb-0.5 text-sm font-medium text-foreground">
                      {link.platform}
                    </div>
                    <div className="mb-0.5 truncate text-xs text-muted/70">
                      {link.url}
                    </div>
                    {link.label && (
                      <div className="text-xs text-muted">
                        {link.label}
                      </div>
                    )}
                  </div>
                  <div className="ml-4 flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() => handleEditStart(link)}
                      className="text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingId(link.id);
                        setError(null);
                        setSuccess(null);
                        setIsAdding(false);
                        setEditingId(null);
                      }}
                      className="text-xs text-muted transition-colors hover:text-error"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LinkFormFields({ form, onChange, errors, disabled }) {
  return (
    <>
      <div className="mb-4">
        <label
          htmlFor="social-platform"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Platform <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="social-platform"
          name="platform"
          type="text"
          value={form.platform}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. github, linkedin, twitter"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.platform && (
          <p className="mt-1 text-xs text-error">{errors.platform}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="social-url"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          URL <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="social-url"
          name="url"
          type="url"
          value={form.url}
          onChange={onChange}
          disabled={disabled}
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.url && (
          <p className="mt-1 text-xs text-error">{errors.url}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="social-label"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Label
        </label>
        <input
          id="social-label"
          name="label"
          type="text"
          value={form.label}
          onChange={onChange}
          disabled={disabled}
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.label && (
          <p className="mt-1 text-xs text-error">{errors.label}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="social-sort"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Sort Order
        </label>
        <input
          id="social-sort"
          name="sortOrder"
          type="number"
          value={form.sortOrder}
          onChange={onChange}
          disabled={disabled}
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.sortOrder && (
          <p className="mt-1 text-xs text-error">{errors.sortOrder}</p>
        )}
      </div>
    </>
  );
}
