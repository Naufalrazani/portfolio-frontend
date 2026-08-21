import { useRef, useState, useEffect, useCallback, useMemo } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  publishProject,
  unpublishProject,
} from "../../services/api/projects.api";
import {
  updateProjectImage,
  deleteProjectImage,
  uploadProjectImage,
} from "../../services/api/project-images.api";
import { normalizeDate, validateDateRange } from "../../utils/date";

const STATUSES = [
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "ARCHIVED", label: "Archived" },
];

const EMPTY_FORM = {
  title: "",
  slug: "",
  shortDescription: "",
  description: "",
  technologies: "",
  repositoryUrl: "",
  demoUrl: "",
  category: "",
  status: "IN_PROGRESS",
  published: false,
  featured: false,
  startDate: "",
  endDate: "",
  sortOrder: 0,
};

const EMPTY_IMAGE_FORM = { url: "", altText: "", sortOrder: 0 };

function toFormValue(project) {
  return {
    title: project.title ?? "",
    slug: project.slug ?? "",
    shortDescription: project.shortDescription ?? "",
    description: project.description ?? "",
    technologies: Array.isArray(project.technologies)
      ? project.technologies.join(", ")
      : "",
    repositoryUrl: project.repositoryUrl ?? "",
    demoUrl: project.demoUrl ?? "",
    category: project.category ?? "",
    status: project.status ?? "IN_PROGRESS",
    published: project.published ?? false,
    featured: project.featured ?? false,
    startDate: normalizeDate(project.startDate),
    endDate: normalizeDate(project.endDate),
    sortOrder: project.sortOrder ?? 0,
  };
}

function buildPayload(form) {
  const techs = form.technologies
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return {
    title: form.title.trim(),
    slug: form.slug.trim(),
    shortDescription: form.shortDescription.trim() || null,
    description: form.description.trim(),
    technologies: techs,
    repositoryUrl: form.repositoryUrl.trim() || null,
    demoUrl: form.demoUrl.trim() || null,
    category: form.category.trim() || null,
    status: form.status,
    published: form.published,
    featured: form.featured,
    startDate: form.startDate || null,
    endDate: form.endDate || null,
    sortOrder: Number.isInteger(Number(form.sortOrder)) ? Number(form.sortOrder) : 0,
  };
}

function fieldErrors(error) {
  if (!error || !error.message) return {};
  const msg = error.message;
  const map = {};
  if (msg.includes("Title")) map.title = msg;
  else if (msg.includes("Slug")) map.slug = msg;
  else if (msg.includes("Short description")) map.shortDescription = msg;
  else if (msg.includes("Description")) map.description = msg;
  else if (msg.includes("Technologies")) map.technologies = msg;
  else if (msg.includes("Repository URL")) map.repositoryUrl = msg;
  else if (msg.includes("Demo URL")) map.demoUrl = msg;
  else if (msg.includes("Category")) map.category = msg;
  else if (msg.includes("Status")) map.status = msg;
  else if (msg.includes("Published")) map.published = msg;
  else if (msg.includes("Featured")) map.featured = msg;
  else if (msg.includes("Start date") || msg.includes("start date")) map.startDate = msg;
  else if (msg.includes("End date") || msg.includes("end date")) map.endDate = msg;
  else if (msg.includes("Sort order")) map.sortOrder = msg;
  return map;
}

function imageFieldErrors(error) {
  if (!error || !error.message) return {};
  const msg = error.message;
  const map = {};
  if (msg.includes("URL")) map.url = msg;
  else if (msg.includes("Alt text")) map.altText = msg;
  else if (msg.includes("Sort order")) map.sortOrder = msg;
  return map;
}

export default function AdminProjectsPage() {
  const { token, logout } = useAuth();
  const [projects, setProjects] = useState([]);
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

  const [managingImagesId, setManagingImagesId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const data = await getProjects({ token, signal: controller.signal });
        if (!controller.signal.aborted) setProjects(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to load projects. Please try again.");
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
      if (!payload.title) {
        setAddErrors({ title: "Title is required." });
        return;
      }
      if (!payload.slug) {
        setAddErrors({ slug: "Slug is required." });
        return;
      }
      if (!payload.description) {
        setAddErrors({ description: "Description is required." });
        return;
      }
      if (payload.technologies.length === 0) {
        setAddErrors({ technologies: "At least one technology is required." });
        return;
      }

      const dateError = validateDateRange(payload.startDate, payload.endDate);
      if (dateError) {
        setAddErrors({ endDate: dateError });
        return;
      }

      setIsAddSaving(true);
      try {
        const created = await createProject(payload, { token });
        setProjects((prev) => [...prev, created]);
        setAddForm(EMPTY_FORM);
        setIsAdding(false);
        setSuccess("Project created successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setAddErrors(errors);
        } else if (err instanceof Error && err.status === 409) {
          setAddErrors({ slug: "A project with this slug already exists." });
        } else {
          setError("Unable to create project. Please try again.");
        }
      } finally {
        setIsAddSaving(false);
      }
    },
    [addForm, token, logout],
  );

  const handleEditStart = useCallback((project) => {
    setEditingId(project.id);
    setEditForm(toFormValue(project));
    setEditErrors({});
    setError(null);
    setSuccess(null);
    setIsAdding(false);
    setManagingImagesId(null);
  }, []);

  const handleEditChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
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
      if (!payload.title) {
        setEditErrors({ title: "Title is required." });
        return;
      }
      if (!payload.slug) {
        setEditErrors({ slug: "Slug is required." });
        return;
      }
      if (!payload.description) {
        setEditErrors({ description: "Description is required." });
        return;
      }
      if (payload.technologies.length === 0) {
        setEditErrors({ technologies: "At least one technology is required." });
        return;
      }

      const dateError = validateDateRange(payload.startDate, payload.endDate);
      if (dateError) {
        setEditErrors({ endDate: dateError });
        return;
      }

      setIsEditSaving(true);
      try {
        const updated = await updateProject(editingId, payload, { token });
        setProjects((prev) =>
          prev.map((p) => (p.id === editingId ? updated : p)),
        );
        setEditingId(null);
        setSuccess("Project updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setEditErrors(errors);
        } else if (err instanceof Error && err.status === 409) {
          setEditErrors({ slug: "A project with this slug already exists." });
        } else {
          setError("Unable to update project. Please try again.");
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
        await deleteProject(id, { token });
        setProjects((prev) => prev.filter((p) => p.id !== id));
        setDeletingId(null);
        if (managingImagesId === id) setManagingImagesId(null);
        if (editingId === id) setEditingId(null);
        setSuccess("Project deleted.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to delete project. Please try again.");
      } finally {
        setIsDeleting(false);
      }
    },
    [token, logout, managingImagesId, editingId],
  );

  const handleDeleteCancel = useCallback(() => {
    setDeletingId(null);
  }, []);

  const handleTogglePublished = useCallback(
    async (project) => {
      try {
        const updated = project.published
          ? await unpublishProject(project.id, { token })
          : await publishProject(project.id, { token });
        setProjects((prev) =>
          prev.map((p) => (p.id === project.id ? updated : p)),
        );
        setSuccess(
          project.published ? "Project unpublished." : "Project published.",
        );
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to update publish state.");
      }
    },
    [token, logout],
  );

  const handleImageUpdated = useCallback((projectId, updatedImages) => {
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId ? { ...p, images: updatedImages } : p,
      ),
    );
  }, []);

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Projects
        </h1>
        <div className="py-8 text-xs text-muted">Loading projects...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
            Projects
          </h1>
          <p className="text-sm text-muted/70">
            Manage projects displayed on your portfolio.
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
              setManagingImagesId(null);
            }}
            className="border border-foreground bg-foreground px-4 py-2 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary"
          >
            + Add Project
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
            New Project
          </h2>
          <form onSubmit={handleAddSubmit} noValidate>
            <div className="max-w-2xl">
              <ProjectFormFields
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
                {isAddSaving ? "Saving..." : "Create Project"}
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

      {projects.length === 0 && !isAdding ? (
        <div className="border-t border-border pt-6">
          <p className="text-sm text-muted/70">
            No projects have been added yet.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {projects.map((project) => (
            <li key={project.id} className="border-t border-border">
              {editingId === project.id ? (
                <div className="py-5">
                  <form onSubmit={handleEditSubmit} noValidate>
                    <div className="max-w-2xl">
                      <ProjectFormFields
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
              ) : deletingId === project.id ? (
                <div className="py-5">
                  <p className="mb-3 text-sm text-foreground">
                    Delete this project?
                  </p>
                  <p className="mb-4 text-xs text-muted/70">
                    This will permanently delete the project and all its images.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(project.id)}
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
                <div className="py-5">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-foreground">
                          {project.title}
                        </span>
                        {project.featured && (
                          <span className="rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase text-primary">
                            Featured
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-muted/70">
                        <span>{project.slug}</span>
                        <span aria-hidden="true">·</span>
                        <span>{statusLabel(project.status)}</span>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => handleTogglePublished(project)}
                          className={`transition-colors hover:text-foreground ${
                            project.published
                              ? "text-primary"
                              : "text-muted/50"
                          }`}
                        >
                          {project.published ? "Published" : "Draft"}
                        </button>
                        {project.images?.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>
                              {project.images.length} image
                              {project.images.length !== 1 ? "s" : ""}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    <div className="ml-4 flex shrink-0 gap-3">
                      <button
                        type="button"
                        onClick={() => handleEditStart(project)}
                        className="text-xs text-muted transition-colors hover:text-foreground"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setManagingImagesId(
                            managingImagesId === project.id ? null : project.id,
                          );
                          setError(null);
                          setSuccess(null);
                        }}
                        className="text-xs text-muted transition-colors hover:text-foreground"
                      >
                        {managingImagesId === project.id
                          ? "Hide Images"
                          : "Images"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeletingId(project.id);
                          setError(null);
                          setSuccess(null);
                          setIsAdding(false);
                          setEditingId(null);
                          setManagingImagesId(null);
                        }}
                        className="text-xs text-muted transition-colors hover:text-error"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {managingImagesId === project.id && (
                    <ProjectImageManager
                      project={project}
                      token={token}
                      logout={logout}
                      onImagesUpdated={handleImageUpdated}
                      onError={setError}
                      onSuccess={setSuccess}
                    />
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function statusLabel(status) {
  const s = STATUSES.find((s) => s.value === status);
  return s ? s.label : status;
}

function ProjectFormFields({ form, onChange, errors, disabled }) {
  return (
    <>
      <div className="mb-4">
        <label
          htmlFor="proj-title"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Title <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="proj-title"
          name="title"
          type="text"
          value={form.title}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. Portfolio Website"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.title && (
          <p className="mt-1 text-xs text-error">{errors.title}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="proj-slug"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Slug <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="proj-slug"
          name="slug"
          type="text"
          value={form.slug}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. portfolio-website"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.slug && (
          <p className="mt-1 text-xs text-error">{errors.slug}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="proj-short"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Short Description
        </label>
        <input
          id="proj-short"
          name="shortDescription"
          type="text"
          value={form.shortDescription}
          onChange={onChange}
          disabled={disabled}
          placeholder="One-line summary"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.shortDescription && (
          <p className="mt-1 text-xs text-error">{errors.shortDescription}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="proj-desc"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Description <span className="ml-0.5 text-primary">*</span>
        </label>
        <textarea
          id="proj-desc"
          name="description"
          value={form.description}
          onChange={onChange}
          disabled={disabled}
          rows={4}
          placeholder="Full project description"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.description && (
          <p className="mt-1 text-xs text-error">{errors.description}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="proj-tech"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Technologies <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="proj-tech"
          name="technologies"
          type="text"
          value={form.technologies}
          onChange={onChange}
          disabled={disabled}
          placeholder="Comma-separated, e.g. React, TypeScript, Node.js"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.technologies && (
          <p className="mt-1 text-xs text-error">{errors.technologies}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="proj-category"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Category
        </label>
        <input
          id="proj-category"
          name="category"
          type="text"
          value={form.category}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. Web App, Mobile, Library"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.category && (
          <p className="mt-1 text-xs text-error">{errors.category}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="proj-status"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Status <span className="ml-0.5 text-primary">*</span>
        </label>
        <select
          id="proj-status"
          name="status"
          value={form.status}
          onChange={onChange}
          disabled={disabled}
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground focus:outline-none disabled:opacity-50"
        >
          {STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
        {errors.status && (
          <p className="mt-1 text-xs text-error">{errors.status}</p>
        )}
      </div>
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="proj-repo"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            Repository URL
          </label>
          <input
            id="proj-repo"
            name="repositoryUrl"
            type="url"
            value={form.repositoryUrl}
            onChange={onChange}
            disabled={disabled}
            placeholder="https://github.com/..."
            className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.repositoryUrl && (
            <p className="mt-1 text-xs text-error">{errors.repositoryUrl}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="proj-demo"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            Demo URL
          </label>
          <input
            id="proj-demo"
            name="demoUrl"
            type="url"
            value={form.demoUrl}
            onChange={onChange}
            disabled={disabled}
            placeholder="https://..."
            className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.demoUrl && (
            <p className="mt-1 text-xs text-error">{errors.demoUrl}</p>
          )}
        </div>
      </div>
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="proj-start"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            Start Date
          </label>
          <input
            id="proj-start"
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
            htmlFor="proj-end"
            className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
          >
            End Date
          </label>
          <input
            id="proj-end"
            name="endDate"
            type="date"
            value={form.endDate}
            onChange={onChange}
            disabled={disabled}
            className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.endDate && (
            <p className="mt-1 text-xs text-error">{errors.endDate}</p>
          )}
        </div>
      </div>
      <div className="mb-4">
        <label
          htmlFor="proj-sort"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Sort Order
        </label>
        <input
          id="proj-sort"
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
      <div className="mb-4 flex gap-6">
        <label className="flex items-center gap-2 text-xs text-foreground">
          <input
            type="checkbox"
            name="published"
            checked={form.published}
            onChange={onChange}
            disabled={disabled}
            className="h-3.5 w-3.5 border-border accent-primary"
          />
          Published
        </label>
        <label className="flex items-center gap-2 text-xs text-foreground">
          <input
            type="checkbox"
            name="featured"
            checked={form.featured}
            onChange={onChange}
            disabled={disabled}
            className="h-3.5 w-3.5 border-border accent-primary"
          />
          Featured
        </label>
      </div>
    </>
  );
}

function ProjectImageManager({
  project,
  token,
  logout,
  onImagesUpdated,
  onError,
  onSuccess,
}) {
  const images = useMemo(() => project.images || [], [project.images]);
  const [isAdding, setIsAdding] = useState(false);
  const [addForm, setAddForm] = useState({ altText: "", sortOrder: "" });
  const [addErrors, setAddErrors] = useState({});
  const [isAddSaving, setIsAddSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(EMPTY_IMAGE_FORM);
  const [editErrors, setEditErrors] = useState({});
  const [isEditSaving, setIsEditSaving] = useState(false);

  const [deletingId, setDeletingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const cleanupPreview = useCallback(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const ALLOWED_TYPES = useMemo(
    () => ["image/jpeg", "image/png", "image/webp"],
    [],
  );
  const MAX_SIZE = 5 * 1024 * 1024;

  const handleFileSelect = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!ALLOWED_TYPES.includes(file.type)) {
        setAddErrors({ file: "File must be JPEG, PNG, or WebP." });
        setSelectedFile(null);
        cleanupPreview();
        return;
      }
      if (file.size > MAX_SIZE) {
        setAddErrors({ file: "File must be 5MB or smaller." });
        setSelectedFile(null);
        cleanupPreview();
        return;
      }

      setAddErrors((prev) => {
        const next = { ...prev };
        delete next.file;
        return next;
      });
      setSelectedFile(file);
      cleanupPreview();
      setPreviewUrl(URL.createObjectURL(file));
    },
    [cleanupPreview, ALLOWED_TYPES, MAX_SIZE],
  );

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
      onError(null);
      onSuccess(null);

      if (!selectedFile) {
        setAddErrors({ file: "Please select a file." });
        return;
      }

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("projectId", project.id);
      if (addForm.altText.trim()) {
        formData.append("altText", addForm.altText.trim());
      }
      if (addForm.sortOrder !== "") {
        formData.append("sortOrder", addForm.sortOrder);
      }

      setIsAddSaving(true);
      try {
        const created = await uploadProjectImage(formData, { token });
        onImagesUpdated(project.id, [...images, created]);
        setAddForm({ altText: "", sortOrder: "" });
        setSelectedFile(null);
        cleanupPreview();
        setIsAdding(false);
        onSuccess("Image uploaded successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = imageFieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setAddErrors(errors);
        } else {
          onError("Unable to upload image. Please try again.");
        }
      } finally {
        setIsAddSaving(false);
      }
    },
    [addForm, selectedFile, project.id, token, logout, images, onImagesUpdated, onError, onSuccess, cleanupPreview],
  );

  const handleEditStart = useCallback((img) => {
    setEditingId(img.id);
    setEditForm({
      url: img.url ?? "",
      altText: img.altText ?? "",
      sortOrder: img.sortOrder ?? 0,
    });
    setEditErrors({});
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
      onError(null);
      onSuccess(null);

      const payload = {
        url: editForm.url.trim(),
        altText: editForm.altText.trim() || null,
        sortOrder: Number.isInteger(Number(editForm.sortOrder))
          ? Number(editForm.sortOrder)
          : 0,
      };
      if (!payload.url) {
        setEditErrors({ url: "URL is required." });
        return;
      }

      setIsEditSaving(true);
      try {
        const updated = await updateProjectImage(editingId, payload, { token });
        onImagesUpdated(
          project.id,
          images.map((img) => (img.id === editingId ? updated : img)),
        );
        setEditingId(null);
        onSuccess("Image updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = imageFieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setEditErrors(errors);
        } else {
          onError("Unable to update image. Please try again.");
        }
      } finally {
        setIsEditSaving(false);
      }
    },
    [editForm, editingId, project.id, token, logout, images, onImagesUpdated, onError, onSuccess],
  );

  const handleEditCancel = useCallback(() => {
    setEditingId(null);
    setEditErrors({});
  }, []);

  const handleDeleteConfirm = useCallback(
    async (id) => {
      setIsDeleting(true);
      onError(null);
      onSuccess(null);
      try {
        await deleteProjectImage(id, { token });
        onImagesUpdated(
          project.id,
          images.filter((img) => img.id !== id),
        );
        setDeletingId(null);
        onSuccess("Image deleted.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) onError("Failed to delete image. Please try again.");
      } finally {
        setIsDeleting(false);
      }
    },
    [project.id, token, logout, images, onImagesUpdated, onError, onSuccess],
  );

  const handleDeleteCancel = useCallback(() => {
    setDeletingId(null);
  }, []);

  return (
    <div className="mt-4 border-t border-border/50 pt-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[10px] font-semibold tracking-widest uppercase text-muted">
          Images ({images.length})
        </h3>
        {!isAdding && editingId === null && (
          <button
            type="button"
            onClick={() => {
              setIsAdding(true);
              setAddForm({ altText: "", sortOrder: "" });
              setSelectedFile(null);
              cleanupPreview();
            }}
            className="text-xs text-muted transition-colors hover:text-foreground"
          >
            + Upload Image
          </button>
        )}
      </div>

      {isAdding && (
        <div className="mb-4 border border-border bg-surface p-4">
          <h4 className="mb-3 text-[10px] font-semibold tracking-widest uppercase text-muted">
            Upload Image
          </h4>
          <form onSubmit={handleAddSubmit} noValidate>
            <div className="max-w-lg">
              <div className="mb-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={isAddSaving}
                />
                {selectedFile && previewUrl ? (
                  <div className="mb-2">
                    <div className="mb-2 h-32 w-48 overflow-hidden bg-border/40">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="text-xs text-foreground">
                      {selectedFile.name}{" "}
                      <span className="text-muted">
                        ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                      </span>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isAddSaving}
                    className="mb-2 w-full border border-dashed border-border bg-surface p-6 text-xs text-muted transition-colors hover:border-muted hover:text-foreground disabled:opacity-50"
                  >
                    Click to select image (JPG, PNG, WebP - max 5 MB)
                  </button>
                )}
                {addErrors.file && (
                  <p className="mt-1 text-xs text-error">{addErrors.file}</p>
                )}
              </div>
              {selectedFile && (
                <div className="mb-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="add-alt"
                      className="mb-1 block text-xs font-semibold tracking-wide text-foreground"
                    >
                      Alt Text
                    </label>
                    <input
                      id="add-alt"
                      name="altText"
                      type="text"
                      value={addForm.altText}
                      onChange={handleAddChange}
                      disabled={isAddSaving}
                      placeholder="Describe the image"
                      className="w-full border-b border-border bg-transparent px-0 py-2 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="add-sort"
                      className="mb-1 block text-xs font-semibold tracking-wide text-foreground"
                    >
                      Sort Order
                    </label>
                    <input
                      id="add-sort"
                      name="sortOrder"
                      type="number"
                      value={addForm.sortOrder}
                      onChange={handleAddChange}
                      disabled={isAddSaving}
                      className="w-full border-b border-border bg-transparent px-0 py-2 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
                    />
                  </div>
                </div>
              )}
            </div>
            <div className="mt-3 flex gap-3">
              <button
                type="submit"
                disabled={isAddSaving || !selectedFile}
                className="border border-foreground bg-foreground px-3 py-1.5 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary disabled:opacity-50"
              >
                {isAddSaving ? "Uploading..." : "Upload"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setAddErrors({});
                  setSelectedFile(null);
                  cleanupPreview();
                }}
                className="px-3 py-1.5 text-xs text-muted transition-colors hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {images.length === 0 && !isAdding ? (
        <p className="text-xs text-muted/70">No images yet.</p>
      ) : (
        <ul className="flex flex-col">
          {images.map((img) => (
            <li key={img.id} className="border-t border-border/50">
              {editingId === img.id ? (
                <div className="py-3">
                  <form onSubmit={handleEditSubmit} noValidate>
                    <div className="max-w-lg">
                      <ImageFormFields
                        form={editForm}
                        onChange={handleEditChange}
                        errors={editErrors}
                        disabled={isEditSaving}
                      />
                    </div>
                    <div className="mt-3 flex gap-3">
                      <button
                        type="submit"
                        disabled={isEditSaving}
                        className="border border-foreground bg-foreground px-3 py-1.5 text-xs font-semibold tracking-widest uppercase text-background transition-colors hover:bg-primary disabled:opacity-50"
                      >
                        {isEditSaving ? "Saving..." : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={handleEditCancel}
                        className="px-3 py-1.5 text-xs text-muted transition-colors hover:text-foreground"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : deletingId === img.id ? (
                <div className="py-3">
                  <p className="mb-3 text-xs text-foreground">
                    Delete this image?
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(img.id)}
                      disabled={isDeleting}
                      className="border border-error bg-error px-3 py-1.5 text-xs font-semibold tracking-widest uppercase text-white transition-colors hover:opacity-90 disabled:opacity-50"
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDeleteCancel}
                      className="px-3 py-1.5 text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 py-3">
                  <div className="h-10 w-16 shrink-0 overflow-hidden bg-border/40">
                    <ImagePreview url={img.url} alt={img.altText} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-xs text-foreground">
                      {img.url}
                    </div>
                    <div className="text-[10px] text-muted">
                      {img.altText && (
                        <span className="mr-2">Alt: {img.altText}</span>
                      )}
                      <span>Order: {img.sortOrder}</span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() => handleEditStart(img)}
                      className="text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingId(img.id);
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

function ImagePreview({ url, alt }) {
  const [failed, setFailed] = useState(false);

  if (failed || !url) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-border/40 text-[8px] text-muted">
        No preview
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt || ""}
      className="h-full w-full object-cover"
      onError={() => setFailed(true)}
    />
  );
}

function ImageFormFields({ form, onChange, errors, disabled }) {
  return (
    <>
      <div className="mb-3">
        <label
          htmlFor="img-url"
          className="mb-1 block text-xs font-semibold tracking-wide text-foreground"
        >
          Image URL <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="img-url"
          name="url"
          type="url"
          value={form.url}
          onChange={onChange}
          disabled={disabled}
          placeholder="https://..."
          className="w-full border-b border-border bg-transparent px-0 py-2 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.url && (
          <p className="mt-1 text-xs text-error">{errors.url}</p>
        )}
      </div>
      <div className="mb-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="img-alt"
            className="mb-1 block text-xs font-semibold tracking-wide text-foreground"
          >
            Alt Text
          </label>
          <input
            id="img-alt"
            name="altText"
            type="text"
            value={form.altText}
            onChange={onChange}
            disabled={disabled}
            placeholder="Describe the image"
            className="w-full border-b border-border bg-transparent px-0 py-2 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.altText && (
            <p className="mt-1 text-xs text-error">{errors.altText}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="img-sort"
            className="mb-1 block text-xs font-semibold tracking-wide text-foreground"
          >
            Sort Order
          </label>
          <input
            id="img-sort"
            name="sortOrder"
            type="number"
            value={form.sortOrder}
            onChange={onChange}
            disabled={disabled}
            className="w-full border-b border-border bg-transparent px-0 py-2 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
          />
          {errors.sortOrder && (
            <p className="mt-1 text-xs text-error">{errors.sortOrder}</p>
          )}
        </div>
      </div>
    </>
  );
}
