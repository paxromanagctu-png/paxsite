// Client helper for the admin gallery API. Throws an Error with the server's message on failure.
export async function galleryApi(path, { method = "GET", body } = {}) {
  const res = await fetch(`/api/admin/gallery${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

/** Small square thumbnail of a gallery photo. */
export const thumb = (src, size = 320) => src.replace("/upload/f_auto,q_auto/", `/upload/c_fill,g_auto,w_${size},h_${size},f_auto,q_auto/`);
