import { request } from "./client";

export function getSocialLinks({ token, signal } = {}) {
  return request("/social-links", { signal, token });
}

export function createSocialLink(data, { token, signal } = {}) {
  return request("/social-links", {
    method: "POST",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function updateSocialLink(id, data, { token, signal } = {}) {
  return request(`/social-links/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
    token,
    signal,
  });
}

export function deleteSocialLink(id, { token, signal } = {}) {
  return request(`/social-links/${id}`, {
    method: "DELETE",
    token,
    signal,
  });
}
