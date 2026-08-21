import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import { formatDateRange, normalizeDate, validateDateRange } from "../../utils/date";
import {
  getEducation,
  createEducation,
  updateEducation,
  deleteEducation,
  uploadEducationImage,
  deleteEducationImage,
} from "../../services/api/education.api";
import ImageUploadField from "../../components/admin/ImageUploadField";

const EMPTY_FORM = {
  institution: "",
  degree: "",
  fieldOfStudy: "",
  description: "",
  startDate: "",
  endDate: "",
  ongoing: false,
  sortOrder: 0,
};

function toFormValue(edu) {
  return {
    institution: edu.institution ?? "",
    degree: edu.degree ?? "",
    fieldOfStudy: edu.fieldOfStudy ?? "",
    description: edu.description ?? "",
    startDate: normalizeDate(edu.startDate),
    endDate: normalizeDate(edu.endDate),
    ongoing: edu.endDate == null && edu.startDate != null,
    sortOrder: edu.sortOrder ?? 0,
  };
}

function buildPayload(form) {
  return {
    institution: form.institution.trim(),
    degree: form.degree.trim() || null,
    fieldOfStudy: form.fieldOfStudy.trim() || null,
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
  if (msg.includes("Institution")) map.institution = msg;
  else if (msg.includes("Degree")) map.degree = msg;
  else if (msg.includes("Field of study")) map.fieldOfStudy = msg;
  else if (msg.includes("Description")) map.description = msg;
  else if (msg.includes("Start date") || msg.includes("start date")) map.startDate = msg;
  else if (msg.includes("End date") || msg.includes("end date")) map.endDate = msg;
  else if (msg.includes("Sort order")) map.sortOrder = msg;
  return map;
}

export default function AdminEducationPage() {
  const { token, logout } = useAuth();
  const [educations, setEducations] = useState([]);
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
        const data = await getEducation({ token, signal: controller.signal });
        if (!controller.signal.aborted) setEducations(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to load education. Please try again.");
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
      if (!payload.institution) {
        setAddErrors({ institution: "Institution is required." });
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
        const created = await createEducation(payload, { token });
        setEducations((prev) => [...prev, created]);
        setAddForm(EMPTY_FORM);
        setIsAdding(false);
        setSuccess("Education added successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setAddErrors(errors);
        } else {
          setError("Unable to add education. Please try again.");
        }
      } finally {
        setIsAddSaving(false);
      }
    },
    [addForm, token, logout],
  );

  const handleEditStart = useCallback((edu) => {
    setEditingId(edu.id);
    setEditForm(toFormValue(edu));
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
      if (!payload.institution) {
        setEditErrors({ institution: "Institution is required." });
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
        const updated = await updateEducation(editingId, payload, { token });
        setEducations((prev) => prev.map((e) => (e.id === editingId ? updated : e)));

        if (imageRef.current?.hasPending()) {
          await imageRef.current.commit();
        }

        setEditingId(null);
        setSuccess("Education updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setEditErrors(errors);
        } else {
          setError("Unable to update education. Please try again.");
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
        await deleteEducation(id, { token });
        setEducations((prev) => prev.filter((e) => e.id !== id));
        setDeletingId(null);
        setSuccess("Education deleted.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to delete education. Please try again.");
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
      const updated = await uploadEducationImage(id, formData, { token });
      setEducations((prev) => prev.map((e) => (e.id === id ? updated : e)));
    },
    [token],
  );

  const handleImageRemove = useCallback(
    async (id) => {
      const updated = await deleteEducationImage(id, { token });
      setEducations((prev) => prev.map((e) => (e.id === id ? updated : e)));
    },
    [token],
  );

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Education
        </h1>
        <div className="py-8 text-xs text-muted">Loading education...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
            Education
          </h1>
          <p className="text-sm text-muted/70">
            Manage education entries displayed on your portfolio.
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
            + Add Education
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
            New Education
          </h2>
          <form onSubmit={handleAddSubmit} noValidate>
            <div className="max-w-xl">
              <EducationFormFields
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
                {isAddSaving ? "Saving..." : "Add Education"}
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

      {educations.length === 0 && !isAdding ? (
        <div className="border-t border-border pt-6">
          <p className="text-sm text-muted/70">
            No education entries have been added yet.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {educations.map((edu) => (
            <li key={edu.id} className="border-t border-border">
              {editingId === edu.id ? (
                <div className="py-5">
                  <form onSubmit={handleEditSubmit} noValidate>
                    <div className="max-w-xl">
                      <EducationFormFields
                        form={editForm}
                        onChange={handleEditChange}
                        errors={editErrors}
                        disabled={isEditSaving}
                      />
                      <ImageUploadField
                        ref={imageRef}
                        label="Image"
                        currentImageUrl={edu.imageUrl}
                        onUpload={(formData) => handleImageUpload(edu.id, formData)}
                        onRemove={() => handleImageRemove(edu.id)}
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
              ) : deletingId === edu.id ? (
                <div className="py-5">
                  <p className="mb-3 text-sm text-foreground">
                    Delete this education entry?
                  </p>
                  <p className="mb-4 text-xs text-muted/70">
                    This education entry will be removed from your portfolio.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(edu.id)}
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
                    {edu.imageUrl && (
                      <img
                        src={edu.imageUrl}
                        alt=""
                        className="h-10 w-10 shrink-0 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="mb-0.5 text-sm font-medium text-foreground">
                        {edu.institution}
                      </div>
                      {edu.degree && (
                        <div className="mb-0.5 text-xs text-muted/70">
                          {edu.degree}{edu.fieldOfStudy ? ` — ${edu.fieldOfStudy}` : ""}
                        </div>
                      )}
                      <div className="text-xs text-muted">
                        {formatDateRange(edu.startDate, edu.endDate)}
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() => handleEditStart(edu)}
                      className="text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingId(edu.id);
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

function EducationFormFields({ form, onChange, errors, disabled }) {
  return (
    <>
      <div className="mb-4">
        <label
          htmlFor="edu-institution"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Institution <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="edu-institution"
          name="institution"
          type="text"
          value={form.institution}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. MIT, Stanford University"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.institution && (
          <p className="mt-1 text-xs text-error">{errors.institution}</p>
        )}
      </div>
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="edu-degree"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            Degree
          </label>
          <input
            id="edu-degree"
            name="degree"
            type="text"
            value={form.degree}
            onChange={onChange}
            disabled={disabled}
            placeholder="e.g. B.S., M.S., Ph.D."
            className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.degree && (
            <p className="mt-1 text-xs text-error">{errors.degree}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="edu-field"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            Field of Study
          </label>
          <input
            id="edu-field"
            name="fieldOfStudy"
            type="text"
            value={form.fieldOfStudy}
            onChange={onChange}
            disabled={disabled}
            placeholder="e.g. Computer Science"
            className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.fieldOfStudy && (
            <p className="mt-1 text-xs text-error">{errors.fieldOfStudy}</p>
          )}
        </div>
      </div>
      <div className="mb-4">
        <label
          htmlFor="edu-description"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Description
        </label>
        <textarea
          id="edu-description"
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
            htmlFor="edu-start"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            Start Date
          </label>
          <input
            id="edu-start"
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
            htmlFor="edu-end"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            End Date
          </label>
          <input
            id="edu-end"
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
          Currently studying here
        </label>
      </div>
      <div className="mb-4">
        <label
          htmlFor="edu-sort"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Sort Order
        </label>
        <input
          id="edu-sort"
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
