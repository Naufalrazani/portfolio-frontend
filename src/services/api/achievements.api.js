import { request } from "./client";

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
