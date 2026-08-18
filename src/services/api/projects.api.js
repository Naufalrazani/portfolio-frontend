import { request } from "./client";

export function getProjects({ token, signal } = {}) {
  return request("/projects", { token, signal });
}

export function getProjectBySlug(slug, { signal } = {}) {
  return request(`/projects/${encodeURIComponent(slug)}`, { signal });
}

export function getProjectById(id, { token, signal } = {}) {
  return request(`/projects/${id}`, { token, signal });
}

export function createProject(data, { token, signal } = {}) {
  return request("/projects", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateProject(id, data, { token, signal } = {}) {
  return request(`/projects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function deleteProject(id, { token, signal } = {}) {
  return request(`/projects/${id}`, {
    method: "DELETE",
    token,
    signal,
  });
}

export function publishProject(id, { token, signal } = {}) {
  return request(`/projects/${id}/publish`, {
    method: "PATCH",
    token,
    signal,
  });
}

export function unpublishProject(id, { token, signal } = {}) {
  return request(`/projects/${id}/unpublish`, {
    method: "PATCH",
    token,
    signal,
  });
}
