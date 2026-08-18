import { request } from "./client";

export function getProjectImageById(id, { token, signal } = {}) {
  return request(`/project-images/${id}`, { token, signal });
}

export function createProjectImage(data, { token, signal } = {}) {
  return request("/project-images", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateProjectImage(id, data, { token, signal } = {}) {
  return request(`/project-images/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function deleteProjectImage(id, { token, signal } = {}) {
  return request(`/project-images/${id}`, {
    method: "DELETE",
    token,
    signal,
  });
}
