import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
} from "../../services/api/skills.api";

const EMPTY_FORM = { name: "", category: "", sortOrder: 0 };

function toFormValue(skill) {
  return {
    name: skill.name ?? "",
    category: skill.category ?? "",
    sortOrder: skill.sortOrder ?? 0,
  };
}

function buildPayload(form) {
  return {
    name: form.name.trim(),
    category: form.category.trim() || null,
    sortOrder: Number.isInteger(Number(form.sortOrder)) ? Number(form.sortOrder) : 0,
  };
}

function fieldErrors(error) {
  if (!error || !error.message) return {};
  const msg = error.message;
  const map = {};
  if (msg.includes("Name")) map.name = msg;
  else if (msg.includes("Category")) map.category = msg;
  else if (msg.includes("Sort order")) map.sortOrder = msg;
  return map;
}

function groupByCategory(skills) {
  const groups = [];
  const map = new Map();
  for (const skill of skills) {
    const key = skill.category ?? "";
    if (!map.has(key)) {
      map.set(key, []);
      groups.push({ category: key || "Uncategorized", skills: map.get(key) });
    }
    map.get(key).push(skill);
  }
  return groups;
}

export default function AdminSkillsPage() {
  const { token, logout } = useAuth();
  const [skills, setSkills] = useState([]);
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
        const data = await getSkills({ token, signal: controller.signal });
        if (!controller.signal.aborted) setSkills(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to load skills. Please try again.");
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
      if (!payload.name) {
        setAddErrors({ name: "Name is required." });
        return;
      }

      setIsAddSaving(true);
      try {
        const created = await createSkill(payload, { token });
        setSkills((prev) => [...prev, created]);
        setAddForm(EMPTY_FORM);
        setIsAdding(false);
        setSuccess("Skill added successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setAddErrors(errors);
        } else if (err instanceof Error && err.status === 409) {
          setAddErrors({ name: "A skill with this name already exists." });
        } else {
          setError("Unable to add skill. Please try again.");
        }
      } finally {
        setIsAddSaving(false);
      }
    },
    [addForm, token, logout],
  );

  const handleEditStart = useCallback((skill) => {
    setEditingId(skill.id);
    setEditForm(toFormValue(skill));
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
      if (!payload.name) {
        setEditErrors({ name: "Name is required." });
        return;
      }

      setIsEditSaving(true);
      try {
        const updated = await updateSkill(editingId, payload, { token });
        setSkills((prev) => prev.map((s) => (s.id === editingId ? updated : s)));
        setEditingId(null);
        setSuccess("Skill updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setEditErrors(errors);
        } else if (err instanceof Error && err.status === 409) {
          setEditErrors({ name: "A skill with this name already exists." });
        } else {
          setError("Unable to update skill. Please try again.");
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
        await deleteSkill(id, { token });
        setSkills((prev) => prev.filter((s) => s.id !== id));
        setDeletingId(null);
        setSuccess("Skill deleted.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to delete skill. Please try again.");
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
          Skills
        </h1>
        <div className="py-8 text-xs text-muted">Loading skills...</div>
      </div>
    );
  }

  const groups = groupByCategory(skills);

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
            Skills
          </h1>
          <p className="text-sm text-muted/70">
            Manage skills displayed on your portfolio.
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
            + Add Skill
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
            New Skill
          </h2>
          <form onSubmit={handleAddSubmit} noValidate>
            <div className="max-w-xl">
              <SkillFormFields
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
                {isAddSaving ? "Saving..." : "Add Skill"}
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

      {skills.length === 0 && !isAdding ? (
        <div className="border-t border-border pt-6">
          <p className="text-sm text-muted/70">
            No skills have been added yet.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {groups.map((group) => (
            <li key={group.category} className="border-t border-border">
              <div className="py-5">
                <h3 className="mb-3 text-[10px] font-semibold tracking-widest uppercase text-primary">
                  {group.category}
                </h3>
                <ul className="flex flex-col">
                  {group.skills.map((skill) => (
                    <li key={skill.id} className="border-t border-border/50">
                      {editingId === skill.id ? (
                        <div className="py-4">
                          <form onSubmit={handleEditSubmit} noValidate>
                            <div className="max-w-xl">
                              <SkillFormFields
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
                      ) : deletingId === skill.id ? (
                        <div className="py-4">
                          <p className="mb-3 text-sm text-foreground">
                            Delete this skill?
                          </p>
                          <p className="mb-4 text-xs text-muted/70">
                            This skill will be removed from your portfolio.
                          </p>
                          <div className="flex gap-3">
                            <button
                              type="button"
                              onClick={() => handleDeleteConfirm(skill.id)}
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
                        <div className="flex items-center justify-between py-3 pl-4">
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-foreground">
                              {skill.name}
                            </div>
                          </div>
                          <div className="ml-4 flex shrink-0 gap-3">
                            <button
                              type="button"
                              onClick={() => handleEditStart(skill)}
                              className="text-xs text-muted transition-colors hover:text-foreground"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeletingId(skill.id);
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
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SkillFormFields({ form, onChange, errors, disabled }) {
  return (
    <>
      <div className="mb-4">
        <label
          htmlFor="skill-name"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Name <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="skill-name"
          name="name"
          type="text"
          value={form.name}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. JavaScript, React, Node.js"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-error">{errors.name}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="skill-category"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Category
        </label>
        <input
          id="skill-category"
          name="category"
          type="text"
          value={form.category}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. Programming, Framework, Tool"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.category && (
          <p className="mt-1 text-xs text-error">{errors.category}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="skill-sort"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Sort Order
        </label>
        <input
          id="skill-sort"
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
