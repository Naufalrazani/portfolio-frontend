import { ApiError } from "../../../services/api/client";

export async function handleAuthError(error, logout) {
  if (error instanceof ApiError && error.status === 401) {
    logout();
    return true;
  }
  return false;
}
