import { request } from "./client";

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
