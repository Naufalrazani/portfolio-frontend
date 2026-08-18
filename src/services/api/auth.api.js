import { request } from "./client";

export function login(credentials, { signal } = {}) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
    signal,
  });
}
