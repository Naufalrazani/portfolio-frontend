import { request } from "./client";

export function submitContactMessage(data, { signal } = {}) {
  return request("/contact-messages", {
    method: "POST",
    body: JSON.stringify(data),
    signal,
  });
}

export function listContactMessages({ token, signal } = {}) {
  return request("/contact-messages", {
    method: "GET",
    token,
    signal,
  });
}

export function getContactMessageById(id, { token, signal } = {}) {
  return request(`/contact-messages/${id}`, {
    method: "GET",
    token,
    signal,
  });
}

export function markContactMessageAsRead(id, { token, signal } = {}) {
  return request(`/contact-messages/${id}/read`, {
    method: "PATCH",
    token,
    signal,
  });
}
