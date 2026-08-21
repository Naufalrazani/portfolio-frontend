import { ApiError, request } from "./client";

const BASE_URL = import.meta.env.VITE_API_URL;

export function getEducation({ token, signal } = {}) {
  return request("/education", { signal, token });
}

export function createEducation(data, { token, signal } = {}) {
  return request("/education", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateEducation(id, data, { token, signal } = {}) {
  return request(`/education/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function deleteEducation(id, { token, signal } = {}) {
  return request(`/education/${id}`, {
    method: "DELETE",
    token,
    signal,
  });
}

export async function uploadEducationImage(id, formData, { token, signal } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/education/${id}/image`, {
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

export async function deleteEducationImage(id, { token, signal } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/education/${id}/image`, {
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
