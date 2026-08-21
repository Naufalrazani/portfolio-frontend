export class ApiError extends Error {
  constructor(code, message, status) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.status = status;
  }
}

const BASE_URL = import.meta.env.VITE_API_URL;

if (!BASE_URL) {
  throw new Error("VITE_API_URL is not set. Add it to your environment variables.");
}

export async function request(endpoint, options = {}) {
  const { headers: customHeaders, token, ...rest } = options;

  const headers = {
    "Content-Type": "application/json",
    ...customHeaders,
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...rest,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const body = await response.json();

  if (!response.ok) {
    const error = body?.error ?? {
      code: "UNKNOWN",
      message: "An unexpected error occurred.",
    };
    throw new ApiError(error.code, error.message, response.status);
  }

  return body.data;
}
