import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import { formatDateRange, normalizeDate } from "../../utils/date";
import {
  getAchievements,
  createAchievement,
  updateAchievement,
  deleteAchievement,
  uploadAchievementImage,
  deleteAchievementImage,
} from "../../services/api/achievements.api";
import ImageUploadField from "../../components/admin/ImageUploadField";

const EMPTY_FORM = {
  title: "",
  description: "",
  organization: "",
  date: "",
  url: "",
  sortOrder: 0,
};

function toFormValue(ach) {
  return {
    title: ach.title ?? "",
    description: ach.description ?? "",
    organization: ach.organization ?? "",
    date: normalizeDate(ach.date),
    url: ach.url ?? "",
    sortOrder: ach.sortOrder ?? 0,
  };
}

function buildPayload(form) {
  return {
    title: form.title.trim(),
    description: form.description.trim() || null,
    organization: form.organization.trim() || null,
    date: form.date || null,
    url: form.url.trim() || null,
    sortOrder: Number.isInteger(Number(form.sortOrder)) ? Number(form.sortOrder) : 0,
  };
}

function fieldErrors(error) {
  if (!error || !error.message) return {};
  const msg = error.message;
  const map = {};
  if (msg.includes("Title")) map.title = msg;
  else if (msg.includes("Description")) map.description = msg;
  else if (msg.includes("Organization")) map.organization = msg;
  else if (msg.includes("Date")) map.date = msg;
  else if (msg.includes("URL")) map.url = msg;
  else if (msg.includes("Sort order")) map.sortOrder = msg;
  return map;
}

export default function AdminAchievementsPage() {
  const { token, logout } = useAuth();
  const [achievements, setAchievements] = useState([]);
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

  const imageRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await getAchievements({ token, signal: controller.signal });
        if (!controller.signal.aborted) setAchievements(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to load achievements. Please try again.");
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
      if (!payload.title) {
        setAddErrors({ title: "Title is required." });
        return;
      }

      setIsAddSaving(true);
      try {
        const created = await createAchievement(payload, { token });
        setAchievements((prev) => [...prev, created]);
        setAddForm(EMPTY_FORM);
        setIsAdding(false);
        setSuccess("Achievement created successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setAddErrors(errors);
        } else {
          setError("Unable to create achievement. Please try again.");
        }
      } finally {
        setIsAddSaving(false);
      }
    },
    [addForm, token, logout],
  );

  const handleEditStart = useCallback((ach) => {
    setEditingId(ach.id);
    setEditForm(toFormValue(ach));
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
      if (!payload.title) {
        setEditErrors({ title: "Title is required." });
        return;
      }

      setIsEditSaving(true);
      try {
        const updated = await updateAchievement(editingId, payload, { token });
        setAchievements((prev) =>
          prev.map((a) => (a.id === editingId ? updated : a)),
        );

        if (imageRef.current?.hasPending()) {
          await imageRef.current.commit();
        }

        setEditingId(null);
        setSuccess("Achievement updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setEditErrors(errors);
        } else {
          setError("Unable to update achievement. Please try again.");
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
        await deleteAchievement(id, { token });
        setAchievements((prev) => prev.filter((a) => a.id !== id));
        setDeletingId(null);
        setSuccess("Achievement deleted.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to delete achievement. Please try again.");
      } finally {
        setIsDeleting(false);
      }
    },
    [token, logout],
  );

  const handleDeleteCancel = useCallback(() => {
    setDeletingId(null);
  }, []);

  const handleImageUpload = useCallback(
    async (id, formData) => {
      const updated = await uploadAchievementImage(id, formData, { token });
      setAchievements((prev) => prev.map((a) => (a.id === id ? updated : a)));
    },
    [token],
  );

  const handleImageRemove = useCallback(
    async (id) => {
      const updated = await deleteAchievementImage(id, { token });
      setAchievements((prev) => prev.map((a) => (a.id === id ? updated : a)));
    },
    [token],
  );

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Achievements
        </h1>
        <div className="py-8 text-xs text-muted">Loading achievements...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
            Achievements
          </h1>
          <p className="text-sm text-muted/70">
            Manage awards and recognitions displayed on your portfolio.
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
            + Add Achievement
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
            New Achievement
          </h2>
          <form onSubmit={handleAddSubmit} noValidate>
            <div className="max-w-xl">
              <AchievementFormFields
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
                {isAddSaving ? "Saving..." : "Add Achievement"}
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

      {achievements.length === 0 && !isAdding ? (
        <div className="border-t border-border pt-6">
          <p className="text-sm text-muted/70">
            No achievements have been added yet.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {achievements.map((ach) => (
            <li key={ach.id} className="border-t border-border">
              {editingId === ach.id ? (
                <div className="py-5">
                  <form onSubmit={handleEditSubmit} noValidate>
                    <div className="max-w-xl">
                      <AchievementFormFields
                        form={editForm}
                        onChange={handleEditChange}
                        errors={editErrors}
                        disabled={isEditSaving}
                      />
                      <ImageUploadField
                        ref={imageRef}
                        label="Image"
                        currentImageUrl={ach.imageUrl}
                        onUpload={(formData) => handleImageUpload(ach.id, formData)}
                        onRemove={() => handleImageRemove(ach.id)}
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
              ) : deletingId === ach.id ? (
                <div className="py-5">
                  <p className="mb-3 text-sm text-foreground">
                    Delete this achievement?
                  </p>
                  <p className="mb-4 text-xs text-muted/70">
                    This achievement will be removed from your portfolio.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(ach.id)}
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
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {ach.imageUrl && (
                      <img
                        src={ach.imageUrl}
                        alt=""
                        className="h-10 w-10 shrink-0 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="mb-0.5 text-sm font-medium text-foreground">
                        {ach.title}
                      </div>
                    {ach.organization && (
                      <div className="mb-0.5 text-xs text-muted/70">
                        {ach.organization}
                      </div>
                    )}
                    <div className="text-xs text-muted">
                      {formatDateRange(null, ach.date)}
                      {ach.url && (
                        <>
                          <span className="mx-1" aria-hidden="true">·</span>
                          <a
                            href={ach.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-foreground"
                          >
                            Link
                          </a>
                        </>
                      )}
                    </div>
                    </div>
                    </div>
                  <div className="ml-4 flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() => handleEditStart(ach)}
                      className="text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingId(ach.id);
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

function AchievementFormFields({ form, onChange, errors, disabled }) {
  return (
    <>
      <div className="mb-4">
        <label
          htmlFor="ach-title"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Title <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="ach-title"
          name="title"
          type="text"
          value={form.title}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. hackathon winner, publication"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.title && (
          <p className="mt-1 text-xs text-error">{errors.title}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="ach-organization"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Organization
        </label>
        <input
          id="ach-organization"
          name="organization"
          type="text"
          value={form.organization}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. GitHub, IEEE"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.organization && (
          <p className="mt-1 text-xs text-error">{errors.organization}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="ach-date"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Date
        </label>
        <input
          id="ach-date"
          name="date"
          type="date"
          value={form.date}
          onChange={onChange}
          disabled={disabled}
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.date && (
          <p className="mt-1 text-xs text-error">{errors.date}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="ach-description"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Description
        </label>
        <textarea
          id="ach-description"
          name="description"
          value={form.description}
          onChange={onChange}
          disabled={disabled}
          rows={3}
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-error">{errors.description}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="ach-url"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          URL
        </label>
        <input
          id="ach-url"
          name="url"
          type="url"
          value={form.url}
          onChange={onChange}
          disabled={disabled}
          placeholder="https://..."
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.url && (
          <p className="mt-1 text-xs text-error">{errors.url}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="ach-sort"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Sort Order
        </label>
        <input
          id="ach-sort"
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
