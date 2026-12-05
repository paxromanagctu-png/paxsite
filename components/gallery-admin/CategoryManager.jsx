"use client";

// Categories tab: add, rename and delete album categories. Deleting a category never
// deletes albums or photos; its albums simply become uncategorised.
import { useState } from "react";
import { galleryApi } from "@/components/gallery-admin/api";

export default function CategoryManager({ data, reload }) {
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState(null); // { id, value }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(fn) {
    setBusy(true);
    setError("");
    try {
      await fn();
      await reload();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function add(e) {
    e.preventDefault();
    if (await run(() => galleryApi("/categories", { method: "POST", body: { name: newName } }))) setNewName("");
  }

  async function rename() {
    if (await run(() => galleryApi(`/categories/${editing.id}`, { method: "PATCH", body: { name: editing.value } }))) setEditing(null);
  }

  function remove(c) {
    const msg = `Delete the category “${c.name}”?\n\n${
      c.albumCount ? `${c.albumCount} album(s) use it; they will be kept and become uncategorised.` : "No albums use it."
    } No photos are deleted.`;
    if (confirm(msg)) run(() => galleryApi(`/categories/${c.id}`, { method: "DELETE" }));
  }

  return (
    <div className="space-y-stack-md max-w-2xl">
      <p className="text-body-sm text-on-surface-variant">Categories group albums on the public gallery (the filter buttons above the albums). Categories with no albums are not shown publicly.</p>

      <form onSubmit={add} className="flex gap-2">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          maxLength={40}
          placeholder="New category, e.g. Retreat"
          aria-label="New category name"
          className="flex-1 border border-outline-variant rounded-lg px-3 py-2 bg-surface-container-lowest"
        />
        <button type="submit" disabled={!newName.trim() || busy} className="bg-primary text-on-primary py-2 px-5 rounded-lg text-label-md font-label-md disabled:opacity-50">
          Add
        </button>
      </form>

      {error && <p className="text-error text-body-sm">{error}</p>}

      {data.categories.length === 0 ? (
        <p className="text-on-surface-variant py-6 text-center">No categories yet.</p>
      ) : (
        <ul className="divide-y divide-surface-container bg-surface-container-lowest rounded-xl border border-surface-container">
          {data.categories.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3">
              {editing?.id === c.id ? (
                <>
                  <input
                    autoFocus
                    value={editing.value}
                    maxLength={40}
                    onChange={(e) => setEditing({ ...editing, value: e.target.value })}
                    onKeyDown={(e) => e.key === "Enter" && rename()}
                    aria-label="Category name"
                    className="flex-1 border border-outline-variant rounded px-2 py-1 bg-surface capitalize"
                  />
                  <button type="button" onClick={rename} disabled={busy} className="px-3 py-1 rounded bg-primary text-on-primary text-body-sm">
                    Save
                  </button>
                  <button type="button" onClick={() => setEditing(null)} className="px-3 py-1 rounded bg-surface-container text-body-sm">
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span className="flex-1 capitalize text-on-surface">{c.name}</span>
                  <span className="text-[12px] text-on-surface-variant">
                    {c.albumCount} album{c.albumCount === 1 ? "" : "s"}
                  </span>
                  <button type="button" onClick={() => setEditing({ id: c.id, value: c.name })} aria-label={`Rename ${c.name}`} className="p-1 rounded hover:bg-surface-container text-primary">
                    <span className="material-symbols-outlined text-[18px]">edit</span>
                  </button>
                  <button type="button" onClick={() => remove(c)} disabled={busy} aria-label={`Delete ${c.name}`} className="p-1 rounded hover:bg-error-container/50 text-error">
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
