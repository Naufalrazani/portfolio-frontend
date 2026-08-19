import { ApiError, request } from "./client";

const BASE_URL = import.meta.env.VITE_API_URL;

export function getExperiences({ token, signal } = {}) {
  return request("/experiences", { signal, token });
}

export function createExperience(data, { token, signal } = {}) {
  return request("/experiences", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateExperience(id, data, { token, signal } = {}) {
  return request(`/experiences/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function deleteExperience(id, { token, signal } = {}) {
  return request(`/experiences/${id}`, {
    method: "DELETE",
    token,
    signal,
  });
}

export async function uploadExperienceImage(id, formData, { token, signal } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/experiences/${id}/image`, {
    method: "POST",
    headers,
    body: formData,
    signal,
  });

  const body = await response.json();
  if (!response.ok) {
    const error = body?.error ?? { code: "UNKNOWN", message: "An unexpected error occurred." };
    throw new ApiError(error.code, error.message, response.status);
  }
  return body.data;
}

export async function deleteExperienceImage(id, { token, signal } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/experiences/${id}/image`, {
    method: "DELETE",
    headers,
    signal,
  });

  if (response.status === 204) return null;

  const body = await response.json();
  if (!response.ok) {
    const error = body?.error ?? { code: "UNKNOWN", message: "An unexpected error occurred." };
    throw new ApiError(error.code, error.message, response.status);
  }
  return body.data;
}
