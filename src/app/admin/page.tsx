"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { mediaUrl } from "@/lib/media";
import { API_BASE } from "@/lib/api";

const API = API_BASE;
const TYPES = ["notice", "event", "photo", "video", "document"] as const;
type Kind = (typeof TYPES)[number];
type Role = "SA" | "DA" | "AD";
type Tab = "content" | "users" | "password";
type Session = { authenticated: boolean; name: string; role: Role; menus?: string[] };
type Item = { id: number; title: string; type: Kind; body?: string | null; mediaUrl?: string | null; thumbnailUrl?: string | null; album?: string | null; alt?: string | null; kind?: string | null; publishedAt?: string | null; isPublished: boolean };
type Draft = Omit<Item, "id" | "type">;
type UserRow = { username: string; name: string; role: Role; active: boolean; menus?: string[]; created?: string | null; lastLogin?: string | null };
const LABELS: Record<Kind, string> = { notice: "Notices", event: "Events", photo: "Photos", video: "Videos", document: "Documents" };
const MENU_LABELS: Record<Kind, string> = { notice: "Notices", event: "Events", photo: "Photo gallery", video: "Video gallery", document: "Documents" };
const EMPTY: Draft = { title: "", body: "", mediaUrl: "", thumbnailUrl: "", album: "", alt: "", kind: "video", publishedAt: "", isPublished: true };
// Character limits for every content type (notice, event, photo, video, document).
const TITLE_MAX = 100;
const DESC_MAX = 400;
function CharCount({ value, max }: { value: number; max: number }) {
  return <small className={"admin-char-count" + (value >= max ? " at-limit" : "")}>{value}/{max} characters</small>;
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [tab, setTab] = useState<Tab>("content");
  const [kind, setKind] = useState<Kind>("notice");
  const [items, setItems] = useState<Item[]>([]);
  const [selected, setSelected] = useState<Item | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [formUser, setFormUser] = useState({ username: "", name: "", password: "", role: "AD" as Role, menus: ["notice", "event", "photo", "video", "document"] as string[] });
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [resetUser, setResetUser] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const api = useCallback(async (path: string, init: RequestInit = {}) => {
    const response = await fetch(API + path, { credentials: "include", cache: "no-store", ...init });
    if (!response.ok) {
      let detail = response.status === 401 ? "Your session ended. Sign in again." : "Request failed. Check your connection and permissions.";
      try { const value = await response.json(); detail = value.error || value.title || value || detail; } catch { /* empty response */ }
      throw new Error(typeof detail === "string" ? detail : "Request failed.");
    }
    return response;
  }, []);
  const loadContent = useCallback(async (type: Kind) => {
    setBusy(true);
    try { setItems(await (await api("/api/content/" + type + "?includeUnpublished=true")).json()); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not load content."); }
    finally { setBusy(false); }
  }, [api]);
  const loadUsers = useCallback(async () => {
    setBusy(true);
    try { setUsers(await (await api("/api/admin/users")).json()); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not load users."); }
    finally { setBusy(false); }
  }, [api]);
  useEffect(() => {
    let alive = true;
    fetch(API + "/api/admin/session", { credentials: "include", cache: "no-store" }).then(async (r) => { if (r.ok && alive) setSession(await r.json()); }).catch(() => { if (alive) setMessage("Admin service unavailable. Start the backend and try again."); });
    return () => { alive = false; };
  }, []);
  useEffect(() => {
    if (!session || tab !== "content") return;
    let alive = true;
    fetch(API + "/api/content/" + kind + "?includeUnpublished=true", { credentials: "include", cache: "no-store" })
      .then(async (response) => { if (!response.ok) throw new Error("Could not load website content."); return await response.json() as Item[]; })
      .then((data) => { if (alive) setItems(data); })
      .catch((error) => { if (alive) setMessage(error instanceof Error ? error.message : "Could not load content."); });
    return () => { alive = false; };
  }, [session, tab, kind]);
  useEffect(() => {
    if (session?.role !== "SA" || tab !== "users") return;
    let alive = true;
    fetch(API + "/api/admin/users", { credentials: "include", cache: "no-store" })
      .then(async (response) => { if (!response.ok) throw new Error("Could not load user accounts."); return await response.json() as UserRow[]; })
      .then((data) => { if (alive) setUsers(data); })
      .catch((error) => { if (alive) setMessage(error instanceof Error ? error.message : "Could not load users."); });
    return () => { alive = false; };
  }, [session, tab]);
  function update<K extends keyof Draft>(key: K, value: Draft[K]) { setDraft((old) => ({ ...old, [key]: value })); }
  function resetEditor() { setSelected(null); setDraft(EMPTY); }
  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { const r = await api("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) }); setSession(await r.json()); setPassword(""); setMessage("Signed in."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Sign-in failed."); }
    finally { setBusy(false); }
  }
  function edit(item: Item) {
    const title = item.title || "";
    const body = item.body || "";
    setSelected(item);
    setDraft({ title: title.slice(0, TITLE_MAX), body: body.slice(0, DESC_MAX), mediaUrl: item.mediaUrl || "", thumbnailUrl: item.thumbnailUrl || "", album: item.album || "", alt: item.alt || "", kind: item.kind || "video", publishedAt: item.publishedAt ? new Date(item.publishedAt).toISOString().slice(0, 16) : "", isPublished: item.isPublished });
    if (title.length > TITLE_MAX || body.length > DESC_MAX) setMessage("Existing text was shortened to fit the character limits. Review it and save to apply.");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function upload(file?: File) {
    if (!file) return;
    setUploading(true); setMessage("Uploading…");
    try { const data = new FormData(); data.append("file", file); data.append("type", kind); const result = await (await api("/api/content/upload", { method: "POST", body: data })).json(); update("mediaUrl", result.url); setMessage("File uploaded. Save the item to publish it."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Upload failed."); }
    finally { setUploading(false); }
  }
  async function saveContent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (draft.title.length > TITLE_MAX) { setMessage(`Title must be ${TITLE_MAX} characters or fewer.`); return; }
    if ((draft.body || "").length > DESC_MAX) { setMessage(`Description must be ${DESC_MAX} characters or fewer.`); return; }
    setBusy(true); setMessage("");
    try {
      const body = { ...draft, publishedAt: draft.publishedAt ? new Date(draft.publishedAt).toISOString() : new Date().toISOString() };
      await api(selected ? "/api/content/" + kind + "/" + selected.id : "/api/content/" + kind, { method: selected ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      setMessage(selected ? "Changes saved." : "Item added."); resetEditor(); await loadContent(kind);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save."); }
    finally { setBusy(false); }
  }
  async function visibility(item: Item) {
    const verb = item.isPublished ? "Hide" : "Restore";
    if (!confirm(verb + " “" + item.title + "” " + (item.isPublished ? "from" : "on") + " the website?")) return;
    setBusy(true);
    try {
      const payload = { ...item, isPublished: !item.isPublished };
      await api("/api/content/" + kind + "/" + item.id + (item.isPublished ? "" : ""), { method: item.isPublished ? "DELETE" : "PUT", ...(item.isPublished ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }) });
      setMessage(item.isPublished ? "Item hidden." : "Item restored."); await loadContent(kind);
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update item."); }
    finally { setBusy(false); }
  }
  async function deleteContent(item: Item) {
    if (!confirm("Permanently delete “" + item.title + "”? This cannot be undone.")) return;
    setBusy(true);
    try { await api("/api/content/" + kind + "/" + item.id + "/permanent", { method: "DELETE" }); setMessage("Item permanently deleted."); await loadContent(kind); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Delete failed."); }
    finally { setBusy(false); }
  }
  async function logout() { await fetch(API + "/api/admin/logout", { method: "POST", credentials: "include" }).catch(() => undefined); setSession(null); setUsers([]); setItems([]); setMessage("Signed out."); }
  function editUser(user: UserRow) { setEditingUser(user.username); setFormUser({ username: user.username, name: user.name, password: "", role: user.role, menus: user.menus || [] }); }
  async function saveUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const body = { username: formUser.username, name: formUser.name, role: formUser.role, menus: formUser.role === "AD" ? formUser.menus : TYPES };
      if (editingUser) await api("/api/admin/users/" + editingUser, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      else await api("/api/admin/users", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, password: formUser.password }) });
      setMessage(editingUser ? "Account updated." : "Account created."); setEditingUser(null); setFormUser({ username: "", name: "", password: "", role: "AD", menus: [...TYPES] }); await loadUsers();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not save account."); }
    finally { setBusy(false); }
  }
  async function deactivate(user: UserRow) {
    if (!confirm("Deactivate “" + user.name + "”? They will no longer be able to sign in.")) return;
    setBusy(true);
    try { await api("/api/admin/users/" + user.username, { method: "DELETE" }); setMessage("Account deactivated."); await loadUsers(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not deactivate account."); }
    finally { setBusy(false); }
  }
  async function deleteUser(user: UserRow) {
    if (!confirm("Permanently delete account “" + user.username + "”? This cannot be undone.")) return;
    setBusy(true);
    try { await api("/api/admin/users/" + user.username + "/permanent", { method: "DELETE" }); setMessage("Account deleted."); await loadUsers(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not delete account."); }
    finally { setBusy(false); }
  }
  async function resetOtherPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (!resetUser) return; setBusy(true);
    try { await api("/api/admin/users/" + resetUser + "/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password: resetPassword }) }); setMessage("Password reset. Share the new password securely with the account owner."); setResetUser(null); setResetPassword(""); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not reset password."); }
    finally { setBusy(false); }
  }
  async function changePassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true);
    try { await api("/api/admin/change-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) }); setCurrentPassword(""); setNewPassword(""); setMessage("Your password was changed."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Could not change password."); }
    finally { setBusy(false); }
  }
  const fileAccept = kind === "notice" ? ".pdf,application/pdf" : kind === "event" ? ".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*" : kind === "photo" ? "image/jpeg,image/png,image/webp,image/gif" : kind === "video" ? "video/mp4,video/webm,video/quicktime" : ".pdf,.doc,.docx,.xls,.xlsx,application/pdf,image/*";

  return <main className="container section-pad admin-page">
    <div className="section-kicker">Metropolitan School · Site management</div>
    <h1 className="display">School <em>admin</em></h1>
    <p className="admin-intro">Manage public updates, galleries, school documents and administrator accounts.</p>
    {!session ? <form className="inquiry-form admin-login" onSubmit={login}>
      <h2>Administrator sign in</h2><label>Username<input autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} /></label>
      <label>Password<input autoComplete="current-password" required type="password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <button className="button-dark" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <p className="admin-message" role="status">{message || "Forgot your password? Ask a super admin to reset it; no email recovery is configured."}</p>
    </form> : <>
      <div className="admin-toolbar"><span>Signed in as <strong>{session.name}</strong> · {session.role === "SA" ? "Super-admin" : session.role === "DA" ? "Data-admin" : "Admin"}</span><button className="button-light" onClick={logout}>Sign out</button></div>
      <nav className="admin-tabs" aria-label="Administration sections">
        <button className={tab === "content" ? "active" : ""} onClick={() => setTab("content")}>Website content</button>
        {session.role === "SA" && <button className={tab === "users" ? "active" : ""} onClick={() => setTab("users")}>Users & roles</button>}
        <button className={tab === "password" ? "active" : ""} onClick={() => setTab("password")}>My password</button>
      </nav>
      {message && <p className="admin-flash" role="status">{message}</p>}
      {tab === "content" && <>
        <div className="admin-tabs admin-content-tabs" aria-label="Content type">{TYPES.map((t) => <button key={t} className={kind === t ? "active" : ""} onClick={() => { setKind(t); resetEditor(); setMessage(""); }}>{LABELS[t]}</button>)}</div>
        <div className="admin-workspace">
          <form className="inquiry-form admin-editor" onSubmit={saveContent}>
            <h2>{selected ? "Edit" : "Add"} {LABELS[kind].slice(0, -1).toLowerCase()}</h2>
            <label>Title<input required maxLength={TITLE_MAX} value={draft.title} onChange={(e) => update("title", e.target.value)} /><CharCount value={draft.title.length} max={TITLE_MAX} /></label>
            <label>{kind === "notice" ? "Notice text (optional when a PDF is attached)" : "Description / caption"}<textarea rows={4} maxLength={DESC_MAX} value={draft.body || ""} onChange={(e) => update("body", e.target.value)} required={kind === "notice" && !draft.mediaUrl} /><CharCount value={(draft.body || "").length} max={DESC_MAX} /></label>
            {(kind === "notice" || kind === "event" || kind === "photo" || kind === "video" || kind === "document") && <div className="admin-upload-box"><label>{kind === "notice" ? "Notice PDF (optional)" : kind === "event" ? "Event attachment (optional)" : kind === "photo" ? "Photo file" : kind === "video" ? "Video file" : "Document file"}<input type="file" accept={fileAccept} required={(kind === "photo" || kind === "video") && !draft.mediaUrl} onChange={(e) => { void upload(e.target.files?.[0]); e.currentTarget.value = ""; }} /></label><small>{kind === "notice" ? "Publish text, attach a PDF, or include both." : "Upload directly from your device (up to 256 MB)."}</small>{draft.mediaUrl && <a href={mediaUrl(draft.mediaUrl)} target="_blank" rel="noreferrer">View current upload ↗</a>}{kind === "photo" && draft.mediaUrl && <Image className="admin-upload-preview" src={mediaUrl(draft.mediaUrl)} alt="Uploaded photo preview" width={280} height={180} unoptimized />}</div>}
            {kind === "photo" && <><label>Album<input value={draft.album || ""} onChange={(e) => update("album", e.target.value)} /></label><label>Image alt text<input value={draft.alt || ""} onChange={(e) => update("alt", e.target.value)} /></label></>}
            {kind === "video" && <label>Video category<input value={draft.kind || "video"} onChange={(e) => update("kind", e.target.value)} /></label>}
            {kind !== "photo" && kind !== "video" && <label>Display date<input type="datetime-local" value={draft.publishedAt || ""} onChange={(e) => update("publishedAt", e.target.value)} /></label>}
            <label className="admin-checkbox"><input type="checkbox" checked={draft.isPublished} onChange={(e) => update("isPublished", e.target.checked)} />Visible on public website</label>
            <div className="admin-actions"><button className="button-dark" disabled={busy || uploading}>{busy ? "Saving…" : selected ? "Save changes" : "Add to website"}</button>{selected && <button type="button" className="button-light" onClick={resetEditor}>Cancel</button>}</div>
            {(uploading || message) && <p className="admin-message" role="status">{uploading ? "Uploading file…" : message}</p>}
          </form>
          <section className="admin-list"><div className="admin-list-head"><h2>{LABELS[kind]}</h2><button className="button-light" disabled={busy} onClick={() => void loadContent(kind)}>Refresh</button></div>
            {busy && items.length === 0 ? <p>Loading…</p> : items.length === 0 ? <p className="admin-empty">No {LABELS[kind].toLowerCase()} yet. Add the first one with the form.</p> : items.map((item) => <article className="admin-item" key={item.id}><div><span className={item.isPublished ? "admin-status" : "admin-status hidden"}>{item.isPublished ? "Public" : "Hidden"}</span><h3>{item.title}</h3>{item.body && <p>{item.body}</p>}{item.mediaUrl && <a href={mediaUrl(item.mediaUrl)} target="_blank" rel="noreferrer">Open attached file ↗</a>}<small>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString() : ""}</small></div><div className="admin-item-actions"><button onClick={() => edit(item)}>Edit</button><button onClick={() => void visibility(item)}>{item.isPublished ? "Hide" : "Restore"}</button><button className="danger-link" onClick={() => void deleteContent(item)}>Delete</button></div></article>)}</section>
        </div>
      </>}
      {tab === "users" && session.role === "SA" && <section className="admin-users">
        <div className="admin-list-head"><div><h2>User accounts</h2><p>Assign roles and choose which content areas each admin can manage.</p></div><button className="button-light" disabled={busy} onClick={() => void loadUsers()}>Refresh users</button></div>
        <div className="admin-workspace">
          <form className="inquiry-form admin-editor" onSubmit={saveUser}><h2>{editingUser ? "Edit account" : "Create account"}</h2>
            <label>Username<input required maxLength={20} disabled={!!editingUser} value={formUser.username} onChange={(e) => setFormUser({ ...formUser, username: e.target.value })} /></label>
            <label>Display name<input required maxLength={50} value={formUser.name} onChange={(e) => setFormUser({ ...formUser, name: e.target.value })} /></label>
            {!editingUser && <label>Temporary password<input required minLength={8} maxLength={20} type="password" autoComplete="new-password" value={formUser.password} onChange={(e) => setFormUser({ ...formUser, password: e.target.value })} /><small>8–20 characters. Ask the new user to change it after signing in.</small></label>}
            <label>Role<select value={formUser.role} onChange={(e) => setFormUser({ ...formUser, role: e.target.value as Role })}><option value="SA">Super-admin · manage users and all content</option><option value="DA">Data-admin · manage all website content</option><option value="AD">Admin · selected content areas</option></select></label>
            {formUser.role === "AD" && <fieldset className="admin-menu-select"><legend>Content access</legend>{TYPES.map((t) => <label key={t}><input type="checkbox" checked={formUser.menus.includes(t)} onChange={(e) => setFormUser({ ...formUser, menus: e.target.checked ? [...formUser.menus, t] : formUser.menus.filter((m) => m !== t) })} />{MENU_LABELS[t]}</label>)}</fieldset>}
            <div className="admin-actions"><button className="button-dark" disabled={busy}>{editingUser ? "Save account" : "Create user"}</button>{editingUser && <button type="button" className="button-light" onClick={() => { setEditingUser(null); setFormUser({ username: "", name: "", password: "", role: "AD", menus: [...TYPES] }); }}>Cancel</button>}</div>
          </form>
          <div className="admin-user-list">{users.map((user) => <article className="admin-item" key={user.username}><div><span className={user.active ? "admin-status" : "admin-status hidden"}>{user.active ? "Active" : "Deactivated"}</span><h3>{user.name}</h3><p>@{user.username} · {user.role === "SA" ? "Super-admin" : user.role === "DA" ? "Data-admin" : "Admin"}</p>{user.role === "AD" && <small>Access: {(user.menus || []).map((m) => MENU_LABELS[m as Kind] || m).join(", ") || "No areas assigned"}</small>}</div><div className="admin-item-actions"><button onClick={() => editUser(user)}>Edit role</button><button onClick={() => { setResetUser(user.username); setResetPassword(""); }}>Reset password</button>{user.active && <button onClick={() => void deactivate(user)}>Deactivate</button>}{!user.active && <button onClick={() => void deleteUser(user)}>Delete permanently</button>}</div></article>)}</div>
        </div>
        {resetUser && <form className="inquiry-form admin-reset-form" onSubmit={resetOtherPassword}><h3>Reset password for @{resetUser}</h3><label>Temporary password<input minLength={8} maxLength={20} required type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} /></label><div className="admin-actions"><button className="button-dark" disabled={busy}>Set new password</button><button type="button" className="button-light" onClick={() => setResetUser(null)}>Cancel</button></div></form>}
      </section>}
      {tab === "password" && <form className="inquiry-form admin-password-form" onSubmit={changePassword}><h2>Change your password</h2><label>Current password<input required type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} /></label><label>New password<input required minLength={8} maxLength={20} type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} /><small>Use 8–20 characters.</small></label><button className="button-dark" disabled={busy}>Update password</button></form>}
    </>}
    {!session && message && <p className="admin-message" role="status">{message}</p>}
  </main>;
}
