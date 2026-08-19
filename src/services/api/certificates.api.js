import { request } from "./client";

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
