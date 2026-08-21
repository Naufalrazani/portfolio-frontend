import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../../features/admin/auth/useAuth";
import { handleAuthError } from "../../features/admin/auth/auth.utils";
import { formatDateRange, normalizeDate } from "../../utils/date";
import {
  getCertificates,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  uploadCertificateImage,
  deleteCertificateImage,
} from "../../services/api/certificates.api";
import ImageUploadField from "../../components/admin/ImageUploadField";

const EMPTY_FORM = {
  name: "",
  issuer: "",
  issueDate: "",
  credentialUrl: "",
  imageUrl: "",
  description: "",
  sortOrder: 0,
};

function toFormValue(cert) {
  return {
    name: cert.name ?? "",
    issuer: cert.issuer ?? "",
    issueDate: normalizeDate(cert.issueDate),
    credentialUrl: cert.credentialUrl ?? "",
    imageUrl: cert.imageUrl ?? "",
    description: cert.description ?? "",
    sortOrder: cert.sortOrder ?? 0,
  };
}

function buildPayload(form) {
  return {
    name: form.name.trim(),
    issuer: form.issuer.trim(),
    issueDate: form.issueDate || null,
    credentialUrl: form.credentialUrl.trim() || null,
    imageUrl: form.imageUrl.trim() || null,
    description: form.description.trim() || null,
    sortOrder: Number.isInteger(Number(form.sortOrder)) ? Number(form.sortOrder) : 0,
  };
}

function fieldErrors(error) {
  if (!error || !error.message) return {};
  const msg = error.message;
  const map = {};
  if (msg.includes("Name")) map.name = msg;
  else if (msg.includes("Issuer")) map.issuer = msg;
  else if (msg.includes("Issue date") || msg.includes("issue date")) map.issueDate = msg;
  else if (msg.includes("Credential URL")) map.credentialUrl = msg;
  else if (msg.includes("Image URL")) map.imageUrl = msg;
  else if (msg.includes("Description")) map.description = msg;
  else if (msg.includes("Sort order")) map.sortOrder = msg;
  return map;
}

export default function AdminCertificatesPage() {
  const { token, logout } = useAuth();
  const [certs, setCerts] = useState([]);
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
        const data = await getCertificates({ token, signal: controller.signal });
        if (!controller.signal.aborted) setCerts(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to load certificates. Please try again.");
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
      if (!payload.issuer) {
        setAddErrors({ issuer: "Issuer is required." });
        return;
      }

      setIsAddSaving(true);
      try {
        const created = await createCertificate(payload, { token });
        setCerts((prev) => [...prev, created]);
        setAddForm(EMPTY_FORM);
        setIsAdding(false);
        setSuccess("Certificate created successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setAddErrors(errors);
        } else {
          setError("Unable to create certificate. Please try again.");
        }
      } finally {
        setIsAddSaving(false);
      }
    },
    [addForm, token, logout],
  );

  const handleEditStart = useCallback((cert) => {
    setEditingId(cert.id);
    setEditForm(toFormValue(cert));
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
      if (!payload.issuer) {
        setEditErrors({ issuer: "Issuer is required." });
        return;
      }

      setIsEditSaving(true);
      try {
        const updated = await updateCertificate(editingId, payload, { token });
        setCerts((prev) => prev.map((c) => (c.id === editingId ? updated : c)));

        if (imageRef.current?.hasPending()) {
          await imageRef.current.commit();
        }

        setEditingId(null);
        setSuccess("Certificate updated successfully.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (handled) return;
        const errors = fieldErrors(err);
        if (Object.keys(errors).length > 0) {
          setEditErrors(errors);
        } else {
          setError("Unable to update certificate. Please try again.");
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
        await deleteCertificate(id, { token });
        setCerts((prev) => prev.filter((c) => c.id !== id));
        setDeletingId(null);
        setSuccess("Certificate deleted.");
      } catch (err) {
        const handled = await handleAuthError(err, logout);
        if (!handled) setError("Failed to delete certificate. Please try again.");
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
      const updated = await uploadCertificateImage(id, formData, { token });
      setCerts((prev) => prev.map((c) => (c.id === id ? updated : c)));
    },
    [token],
  );

  const handleImageRemove = useCallback(
    async (id) => {
      const updated = await deleteCertificateImage(id, { token });
      setCerts((prev) => prev.map((c) => (c.id === id ? updated : c)));
    },
    [token],
  );

  if (isLoading) {
    return (
      <div>
        <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
          Certificates
        </h1>
        <div className="py-8 text-xs text-muted">Loading certificates...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="mb-2 text-xs font-semibold tracking-widest uppercase text-muted">
            Certificates
          </h1>
          <p className="text-sm text-muted/70">
            Manage certifications displayed on your portfolio.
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
            + Add Certificate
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
            New Certificate
          </h2>
          <form onSubmit={handleAddSubmit} noValidate>
            <div className="max-w-xl">
              <CertificateFormFields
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
                {isAddSaving ? "Saving..." : "Add Certificate"}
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

      {certs.length === 0 && !isAdding ? (
        <div className="border-t border-border pt-6">
          <p className="text-sm text-muted/70">
            No certificates have been added yet.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {certs.map((cert) => (
            <li key={cert.id} className="border-t border-border">
              {editingId === cert.id ? (
                <div className="py-5">
                  <form onSubmit={handleEditSubmit} noValidate>
                    <div className="max-w-xl">
                      <CertificateFormFields
                        form={editForm}
                        onChange={handleEditChange}
                        errors={editErrors}
                        disabled={isEditSaving}
                      />
                      <ImageUploadField
                        ref={imageRef}
                        label="Image"
                        currentImageUrl={cert.imageUrl}
                        onUpload={(formData) => handleImageUpload(cert.id, formData)}
                        onRemove={() => handleImageRemove(cert.id)}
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
              ) : deletingId === cert.id ? (
                <div className="py-5">
                  <p className="mb-3 text-sm text-foreground">
                    Delete this certificate?
                  </p>
                  <p className="mb-4 text-xs text-muted/70">
                    This certificate will be removed from your portfolio.
                  </p>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(cert.id)}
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
                    {cert.imageUrl && (
                      <img
                        src={cert.imageUrl}
                        alt=""
                        className="h-10 w-10 shrink-0 object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="mb-0.5 text-sm font-medium text-foreground">
                        {cert.name}
                      </div>
                    <div className="mb-0.5 text-xs text-muted/70">
                      {cert.issuer}
                    </div>
                    <div className="text-xs text-muted">
                      {formatDateRange(null, cert.issueDate)}
                      {cert.credentialUrl && (
                        <>
                          <span className="mx-1" aria-hidden="true">·</span>
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-foreground"
                          >
                            Credential
                          </a>
                        </>
                      )}
                    </div>
                    </div>
                  </div>
                  <div className="ml-4 flex shrink-0 gap-3">
                    <button
                      type="button"
                      onClick={() => handleEditStart(cert)}
                      className="text-xs text-muted transition-colors hover:text-foreground"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDeletingId(cert.id);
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

function CertificateFormFields({ form, onChange, errors, disabled }) {
  return (
    <>
      <div className="mb-4">
        <label
          htmlFor="cert-name"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Name <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="cert-name"
          name="name"
          type="text"
          value={form.name}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. AWS Solutions Architect"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.name && (
          <p className="mt-1 text-xs text-error">{errors.name}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="cert-issuer"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Issuer <span className="ml-0.5 text-primary">*</span>
        </label>
        <input
          id="cert-issuer"
          name="issuer"
          type="text"
          value={form.issuer}
          onChange={onChange}
          disabled={disabled}
          placeholder="e.g. Amazon Web Services"
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.issuer && (
          <p className="mt-1 text-xs text-error">{errors.issuer}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="cert-date"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Issue Date
        </label>
        <input
          id="cert-date"
          name="issueDate"
          type="date"
          value={form.issueDate}
          onChange={onChange}
          disabled={disabled}
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.issueDate && (
          <p className="mt-1 text-xs text-error">{errors.issueDate}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="cert-credential-url"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Credential URL
        </label>
        <input
          id="cert-credential-url"
          name="credentialUrl"
          type="url"
          value={form.credentialUrl}
          onChange={onChange}
          disabled={disabled}
          placeholder="https://..."
          className="w-full border-b border-border bg-transparent px-0 py-2.5 text-sm text-foreground placeholder:text-muted/40 focus:outline-none disabled:opacity-50"
        />
        {errors.credentialUrl && (
          <p className="mt-1 text-xs text-error">{errors.credentialUrl}</p>
        )}
      </div>
      <div className="mb-4">
        <label
          htmlFor="cert-description"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Description
        </label>
        <textarea
          id="cert-description"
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
          htmlFor="cert-sort"
          className="mb-1.5 block text-xs font-semibold tracking-wide text-foreground"
        >
          Sort Order
        </label>
        <input
          id="cert-sort"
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
