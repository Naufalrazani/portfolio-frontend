import { ApiError, request } from "./client";

const BASE_URL = import.meta.env.VITE_API_URL;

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

export async function uploadProjectImage(formData, { token, signal } = {}) {
  const headers = {};

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}/project-images/upload`, {
    method: "POST",
    headers,
    body: formData,
    signal,
  });

  const body = await response.json();

  if (!response.ok) {
    const error = body?.error ?? {
      code: "UNKNOWN",
      message: "An unexpected error occurred.",
    };
    throw new ApiError(error.code, error.message, response.status);
  }

  return body.data;
}
