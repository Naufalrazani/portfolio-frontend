import { request } from "./client";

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
