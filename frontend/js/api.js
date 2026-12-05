const API_BASE = "http://localhost:5000/api";

export function getToken() {
  return localStorage.getItem("nebula_token");
}
export function setToken(token) {
  localStorage.setItem("nebula_token", token);
}
export function clearToken() {
  localStorage.removeItem("nebula_token");
}
export async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  let result;
  try { result = await response.json(); }
  catch { throw new Error("Server mengirim respons yang tidak valid."); }

  if (!response.ok || result.success === false) {
    if (response.status === 401) {
      clearToken();
      window.dispatchEvent(new Event("nebula:unauthorized"));
    }
    throw new Error(result.message || `Request gagal (${response.status})`);
  }
  return result;
}
export const get = path => api(path);
export const post = (path, body) => api(path, { method:"POST", body:JSON.stringify(body) });
export const put = (path, body) => api(path, { method:"PUT", body:JSON.stringify(body) });
export const del = path => api(path, { method:"DELETE" });
