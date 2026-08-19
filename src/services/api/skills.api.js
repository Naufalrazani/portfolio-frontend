import { request } from "./client";

export function getSkills({ token, signal } = {}) {
  return request("/skills", { signal, token });
}

export function createSkill(data, { token, signal } = {}) {
  return request("/skills", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateSkill(id, data, { token, signal } = {}) {
  return request(`/skills/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function deleteSkill(id, { token, signal } = {}) {
  return request(`/skills/${id}`, {
    method: "DELETE",
    token,
    signal,
  });
}
