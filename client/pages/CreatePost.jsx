import ImageUpload from "../components/ImageUpload";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api";

const CATEGORIES = ["General", "Recycling", "DIY / Rebuild", "Reuse", "Events"];

export default function CreatePost() {
  const [form, setForm] = useState({ caption: "", image: "", category: "General" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try { await api.post("/posts", form); localStorage.setItem('eco_points',String(Number(localStorage.getItem('eco_points')||0)+10)); localStorage.setItem('eco_notification','Your community post earned you 10 EcoPoints.'); nav("/community"); }
    catch (err) { setError(errMsg(err, "Could not publish your post")); }
    finally { setBusy(false); }
  };
  const input = "rounded-xl border border-slate-200 px-4 py-3 font-normal outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100";

  return <main className="mx-auto max-w-2xl px-6 py-12"><div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
    <p className="text-xs font-bold tracking-widest text-emerald-700">SHARE</p><h1 className="mt-2 text-4xl font-black">Create a Post</h1>
    <form onSubmit={submit} className="mt-8 grid gap-5">
      <label className="grid gap-2 text-sm font-semibold">Caption<textarea required value={form.caption} onChange={set("caption")} placeholder="What would you like to share?" className={`min-h-40 p-4 ${input}`} /></label>
      <ImageUpload onChange={image=>setForm(f=>({...f,image}))}/>{form.image&&<img src={form.image} alt="Upload preview" className="h-40 rounded-xl object-cover"/>}<label className="grid gap-2 text-sm font-semibold">Image URL (optional)<input type="text" value={form.image} onChange={set("image")} placeholder="https://…" className={input} /></label>
      <label className="grid gap-2 text-sm font-semibold">Category<select value={form.category} onChange={set("category")} className={`bg-white ${input}`}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button disabled={busy} className="rounded-xl bg-emerald-700 py-3 font-bold text-white disabled:opacity-60">{busy ? "Publishing…" : "Publish Post"}</button>
    </form></div></main>;
}
