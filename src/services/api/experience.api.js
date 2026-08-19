import { request } from "./client";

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
