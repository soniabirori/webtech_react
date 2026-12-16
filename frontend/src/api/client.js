// Small wrapper around fetch() used by every API call.
// It sends/receives JSON and turns error responses into a readable ApiError.

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export class ApiError extends Error {
  constructor(message, status = 0, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;            // HTTP status (0 = server not reachable)
    this.fieldErrors = fieldErrors;  // e.g. { price: 'Price must be at least 1.00' }
  }
}

export async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError('Cannot reach the server. Make sure the Spring Boot backend is running on port 8080.');
  }

  // 204 No Content (e.g. after DELETE) has no body
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed (${response.status})`,
      response.status,
      data?.errors || {},
    );
  }
  return data;
}
