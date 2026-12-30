export const SERVER_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}

async function getAuthToken() {
  const response = await fetch("/api/auth/token", {
    credentials: "include",
    cache: "no-store",
  });
  if (!response.ok) {
    throw new ApiError("Please sign in to continue", 401);
  }
  const data = await response.json().catch(() => null);
  const token = data?.token;
  if (!token) throw new ApiError("Please sign in to continue", 401);
  return token;
}

async function parseResponse(response) {
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok) {
    throw new ApiError(data?.message || `Request failed (${response.status})`, response.status);
  }
  return data;
}

export async function apiFetch(path, options = {}) {
  const token = await getAuthToken();
  const { body, headers = {}, ...rest } = options;
  const isJsonBody = body !== undefined && body !== null && typeof body === "object";

  const response = await fetch(`${SERVER_URL}${path}`, {
    ...rest,
    headers: {
      ...(isJsonBody ? { "Content-Type": "application/json" } : {}),
      ...headers,
      Authorization: `Bearer ${token}`,
    },
    body: isJsonBody ? JSON.stringify(body) : body,
    cache: "no-store",
  });

  return parseResponse(response);
}

export async function publicFetch(path, options = {}) {
  const { body, headers = {}, ...rest } = options;
  const isJsonBody = body !== undefined && body !== null && typeof body === "object";

  const response = await fetch(`${SERVER_URL}${path}`, {
    ...rest,
    headers: {
      ...(isJsonBody ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: isJsonBody ? JSON.stringify(body) : body,
    cache: "no-store",
  });

  return parseResponse(response);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected image"));
    reader.readAsDataURL(file);
  });
}

export async function uploadImage(file, { maxMB = 5 } = {}) {
  if (!(file instanceof File)) throw new ApiError("Please choose an image file", 400);
  const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    throw new ApiError("Only JPG, PNG or WEBP images are allowed", 400);
  }
  if (file.size > maxMB * 1024 * 1024) {
    throw new ApiError(`Image must be ${maxMB}MB or smaller`, 400);
  }
  const token = await getAuthToken();
  const dataUrl = await fileToDataUrl(file);
  const response = await fetch(`${SERVER_URL}/api/upload`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ image: dataUrl, filename: file.name }),
  });
  const data = await parseResponse(response);
  if (!data?.url) throw new ApiError("Image upload failed", 502);
  return data.url;
}
