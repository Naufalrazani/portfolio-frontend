import { ApiError, request } from "./client";

const BASE_URL = import.meta.env.VITE_API_URL;

export function getProfile({ signal } = {}) {
  return request("/profile", { signal });
}

export function createProfile(data, { token, signal } = {}) {
  return request("/profile", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateProfile(data, { token, signal } = {}) {
  return request("/profile", {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export async function uploadProfileImage(file, { token, signal } = {}) {
  const formData = new FormData();
  formData.append("file", file);

  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/profile/image`, {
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

export function deleteProfileImage({ token, signal } = {}) {
  return request("/profile/image", {
    method: "DELETE",
    token,
    signal,
  });
}

export async function uploadProfileResume(file, { token, signal } = {}) {
  const formData = new FormData();
  formData.append("file", file);

  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/profile/resume`, {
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

export function deleteProfileResume({ token, signal } = {}) {
  return request("/profile/resume", {
    method: "DELETE",
    token,
    signal,
  });
}
