import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import { formatDateRange, normalizeDate, validateDateRange } from "../../utils/date";
import {
  getExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
  uploadExperienceImage,
  deleteExperienceImage,
} from "../../services/api/experience.api";
import ImageUploadField from "../../components/admin/ImageUploadField";

const EMPTY_FORM = {
  role: "",
  organization: "",
  location: "",
  description: "",
  startDate: "",
  endDate: "",
  ongoing: false,
  sortOrder: 0,
};

function toFormValue(exp) {
  return {
    role: exp.role ?? "",
    organization: exp.organization ?? "",
    location: exp.location ?? "",
    description: exp.description ?? "",
    startDate: normalizeDate(exp.startDate),
    endDate: normalizeDate(exp.endDate),
    ongoing: exp.endDate == null,
    sortOrder: exp.sortOrder ?? 0,
  };
}

function buildPayload(form) {
  return {
    role: form.role.trim(),
    organization: form.organization.trim(),
    location: form.location.trim() || null,
    description: form.description.trim() || null,
    startDate: form.startDate || null,
    endDate: form.ongoing ? null : form.endDate || null,
    sortOrder: Number.isInteger(Number(form.sortOrder)) ? Number(form.sortOrder) : 0,
  };
}

function fieldErrors(error) {
  if (!error || !error.message) return {};
  const msg = error.message;
  const map = {};
  if (msg.includes("Role")) map.role = msg;
  else if (msg.includes("Organization")) map.organization = msg;
  else if (msg.includes("Location")) map.location = msg;
  else if (msg.includes("Description")) map.description = msg;
  else if (msg.includes("Start date") || msg.includes("start date")) map.startDate = msg;
  else if (msg.includes("End date") || msg.includes("end date")) map.endDate = msg;
  else if (msg.includes("Sort order")) map.sortOrder = msg;
  return map;
}

export default function AdminExperiencePage() {
  const { token, logout } = useAuth();
  const [experiences, setExperiences] = useState([]);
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
        const data = await getExperiences({ token, signal: controller.signal });
        if (!controller.signal.aborted) setExperiences(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to load experiences. Please try again.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    load();

    return () => controller.abort();
  }, [token, logout]);

  const handleAddChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setAddForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "ongoing" && checked ? { endDate: "" } : {}),
    }));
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
      if (!payload.role) {
        setAddErrors({ role: "Role is required." });
        return;
      }
      if (!payload.organization) {
        setAddErrors({ organization: "Organization is required." });
        return;
      }
      if (!payload.startDate) {
        setAddErrors({ startDate: "Start date is required." });
        return;
      }

      if (!addForm.ongoing) {
        const dateError = validateDateRange(payload.startDate, payload.endDate);
        if (dateError) {
          setAddErrors({ endDate: dateError });
          return;
        }
      }

      setIsAddSaving(true);
      try {
        const created = await createExperience(payload, { token });
        setExperiences((prev) => [...prev, created]);
        setAddForm(EMPTY_FORM);
        setIsAdding(false);
        setSuccess("Experience added successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setAddErrors(errors);
        } else {
          setError("Unable to add experience. Please try again.");
        }
      } finally {
        setIsAddSaving(false);
      }
    },
    [addForm, token, logout],
  );

  const handleEditStart = useCallback((exp) => {
    setEditingId(exp.id);
    setEditForm(toFormValue(exp));
    setEditErrors({});
    setError(null);
    setSuccess(null);
    setIsAdding(false);
  }, []);

  const handleEditChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "ongoing" && checked ? { endDate: "" } : {}),
    }));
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
      if (!payload.role) {
        setEditErrors({ role: "Role is required." });
        return;
      }
      if (!payload.organization) {
        setEditErrors({ organization: "Organization is required." });
        return;
      }
      if (!payload.startDate) {
        setEditErrors({ startDate: "Start date is required." });
        return;
      }

      if (!editForm.ongoing) {
        const dateError = validateDateRange(payload.startDate, payload.endDate);
        if (dateError) {
          setEditErrors({ endDate: dateError });
          return;
        }
      }

      setIsEditSaving(true);
      try {
        const updated = await updateExperience(editingId, payload, { token });
        setExperiences((prev) => prev.map((e) => (e.id === editingId ? updated : e)));

        if (imageRef.current?.hasPending()) {
          await imageRef.current.commit();
        }

        setEditingId(null);
        setSuccess("Experience updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setEditErrors(errors);
        } else {
          setError("Unable to update experience. Please try again.");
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
        await deleteExperience(id, { token });
        setExperiences((prev) => prev.filter((e) => e.id !== id));
        setDeletingId(null);
        setSuccess("Experience deleted.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to delete experience. Please try again.");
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
      const updated = await uploadExperienceImage(id, formData, { token });
      setExperiences((prev) => prev.map((e) => (e.id === id ? updated : e)));
    },
    [token],
  );

  const handleImageRemove = useCallback(
    async (id) => {
      const updated = await deleteExperienceImage(id, { token });
      setExperiences((prev) => prev.map((e) => (e.id === id ? updated : e)));
    },
    [token],
  );

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Experience
        </h1>
        <div className="py-8 text-xs text-muted">Loading experience...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
            Experience
          </h1>
          <p className="text-sm text-muted/70">
            Manage work experience displayed on your portfolio.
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
            + Add Experience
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
            New Experience
          </h2>
          <form onSubmit={handleAddSubmit} noValidate>
            <div className="max-w-xl">
              <ExperienceFormFields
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
                {isAddSaving ? "Saving..." : "Add Experience"}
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

      {experiences.length === 0 && !isAdding ? (
        <div className="border-t border-border pt-6">
          <p className="text-sm text-muted/70">
            No experiences have been added yet.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {experiences.map((exp) => (
            <li key={exp.id} className="border-t border-border">
              {editingId === exp.id ? (
                <div className="py-5">
                  <form onSubmit={handleEditSubmit} noValidate>
                    <div className="max-w-xl">
                      <ExperienceFormFields
                        form={editForm}
                        onChange={handleEditChange}
                        errors={editErrors}
                        disabled={isEditSaving}
                      />
                      <ImageUploadField
                        ref={imageRef}
                        label="Image"
                        currentImageUrl={exp.imageUrl}
                        onUpload={(formData) => handleImageUpload(exp.id, formData)}
                        onRemove={() => handleImageRemove(exp.id)}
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
              ) : deletingId === exp.id ? (
                <div className="py-5">
                  <p className="mb-3 text-sm text-foreground">
                    Delete this experience?
                  </p>
                  <p className="mb-4 text-xs text-muted/70">
                    This experience will be removed from your portfolio.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(exp.id)}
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
                    {exp.imageUrl && (
                      <img
                        src={exp.imageUrl}
                        alt=""
                        className="h-10 w-10 shrink-0 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="mb-0.5 text-sm font-medium text-foreground">
                        {exp.role}
                      </div>
                    <div className="mb-0.5 text-xs text-muted/70">
                      {exp.organization}
                    </div>
                    <div className="text-xs text-muted">
                      {formatDateRange(exp.startDate, exp.endDate)}
                      {exp.location ? ` · ${exp.location}` : ""}
                    </div>
                    </div>
                  </div>
                  <div className="ml-4 flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() => handleEditStart(exp)}
                      className="text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingId(exp.id);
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

function ExperienceFormFields({ form, onChange, errors, disabled }) {
  return (
    <>
      <div className="mb-4">
        <label
          htmlFor="exp-role"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Role <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="exp-role"
          name="role"
          type="text"
          value={form.role}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. Software Engineer"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.role && (
          <p className="mt-1 text-xs text-error">{errors.role}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="exp-organization"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Organization <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="exp-organization"
          name="organization"
          type="text"
          value={form.organization}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. Acme Corp"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.organization && (
          <p className="mt-1 text-xs text-error">{errors.organization}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="exp-location"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Location
        </label>
        <input
          id="exp-location"
          name="location"
          type="text"
          value={form.location}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. Remote"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.location && (
          <p className="mt-1 text-xs text-error">{errors.location}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="exp-description"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Description
        </label>
        <textarea
          id="exp-description"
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
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="exp-start"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            Start Date <span className="ml-0.5 text-primary">*</span>
          </label>
          <input
            id="exp-start"
            name="startDate"
            type="date"
            value={form.startDate}
            onChange={onChange}
            disabled={disabled}
            className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.startDate && (
            <p className="mt-1 text-xs text-error">{errors.startDate}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="exp-end"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            End Date
          </label>
          <input
            id="exp-end"
            name="endDate"
            type="date"
            value={form.ongoing ? "" : form.endDate}
            onChange={onChange}
            disabled={disabled || form.ongoing}
            className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.endDate && (
            <p className="mt-1 text-xs text-error">{errors.endDate}</p>
          )}
        </div>
      </div>
      <div className="mb-4">
        <label className="flex items-center gap-2 text-xs text-foreground">
          <input
            type="checkbox"
            name="ongoing"
            checked={form.ongoing}
            onChange={onChange}
            disabled={disabled}
            className="h-3.5 w-3.5 border-border accent-primary"
          />
          Currently working here
        </label>
      </div>
      <div className="mb-4">
        <label
          htmlFor="exp-sort"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Sort Order
        </label>
        <input
          id="exp-sort"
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
