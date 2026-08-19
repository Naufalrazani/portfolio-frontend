import { ApiError, request } from "./client";

const BASE_URL = import.meta.env.VITE_API_URL;

export function getCertificates({ token, signal } = {}) {
  return request("/certificates", { signal, token });
}

export function createCertificate(data, { token, signal } = {}) {
  return request("/certificates", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateCertificate(id, data, { token, signal } = {}) {
  return request(`/certificates/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function deleteCertificate(id, { token, signal } = {}) {
  return request(`/certificates/${id}`, {
    method: "DELETE",
    token,
    signal,
  });
}

export async function uploadCertificateImage(id, formData, { token, signal } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/certificates/${id}/image`, {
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

export async function deleteCertificateImage(id, { token, signal } = {}) {
  const headers = {};
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}/certificates/${id}/image`, {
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
