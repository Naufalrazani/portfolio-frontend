import { ApiError, request } from "./client";

const BASE_URL = import.meta.env.VITE_API_URL;

export function getAchievements({ token, signal } = {}) {
  return request("/achievements", { signal, token });
}

export function createAchievement(data, { token, signal } = {}) {
  return request("/achievements", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateAchievement(id, data, { token, signal } = {}) {
  return request(`/achievements/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function deleteAchievement(id, { token, signal } = {}) {
  return request(`/achievements/${id}`, {
    method: "DELETE",
    token,
    signal,
  });
}

export async function uploadAchievementImage(id, formData, { token, signal } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/achievements/${id}/image`, {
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

export async function deleteAchievementImage(id, { token, signal } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/achievements/${id}/image`, {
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
