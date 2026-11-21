import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg, getUser } from "../api";

export default function Profile() {
  const [user, setUser] = useState(getUser());
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState("");

  useEffect(() => { api.get("/auth/me").then((r) => { setUser(r.data.user); localStorage.setItem("ecocircle_user", JSON.stringify(r.data.user)); }).catch(e=>setMsg(errMsg(e))); }, []);
  if (!user) return null;

  const start = () => { setForm({ name: user.name, phone: user.phone || "", location: user.location || "", accountType: user.accountType, bio: user.bio || "", service: user.service || "" }); setMsg(""); setEditing(true); };
  const save = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.patch("/auth/me", form);
      const merged = { ...user, ...data.user }; setUser(merged); localStorage.setItem("ecocircle_user", JSON.stringify(merged)); setEditing(false);
    } catch (err) { setMsg(errMsg(err)); }
  };
  const i = user.impact || {};
  const input = "rounded-xl border border-slate-200 px-4 py-2 font-normal outline-none focus:border-emerald-500";

  return <main className="mx-auto max-w-5xl px-6 py-12">
    {msg&&!editing&&<p role="alert" className="mb-4 text-red-700">{msg}</p>}<section className="flex flex-col gap-5 rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm sm:flex-row sm:items-center sm:p-9">
      <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-emerald-100 text-4xl font-black text-emerald-800">{user.name?.[0]?.toUpperCase() || "A"}</div>
      {editing ? <form onSubmit={save} className="grid flex-1 gap-3 text-sm font-semibold">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" className={input} />
        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className={input} />
        <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Location" className={input} />
        <label className="grid gap-2">About you<textarea value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} className={input}/></label>
        <label className="grid gap-2">Service / specialty<input value={form.service} onChange={e=>setForm({...form,service:e.target.value})} className={input}/></label>
        {user.accountType!=="admin"&&<label className="grid gap-2">Account type<select value={form.accountType} onChange={e=>setForm({...form,accountType:e.target.value})} className={input}>{['user','recycler','worker','organization'].map(r=><option key={r}>{r}</option>)}</select><small>Workers appear in the directory with their contact email.</small></label>}
        {msg && <p className="text-red-600">{msg}</p>}
        <div className="flex gap-2"><button className="rounded-xl bg-emerald-700 px-5 py-2 text-white">Save</button><button type="button" onClick={() => setEditing(false)} className="rounded-xl border border-slate-200 px-5 py-2">Cancel</button></div>
      </form> : <div className="flex-1"><h1 className="text-4xl font-black">{user.name}</h1><p className="mt-2 text-slate-500">🌱 <span className="capitalize">{user.accountType}</span>{user.location ? ` · ${user.location}` : ""}</p><p className="mt-1 text-sm text-slate-400">{user.email}{user.createdAt ? ` · Member since ${new Date(user.createdAt).getFullYear()}` : ""}</p>
        <div className="mt-4 flex flex-wrap gap-2"><button onClick={start} className="rounded-xl border border-emerald-200 px-4 py-2 text-sm font-bold text-emerald-800">Edit profile</button>{user.accountType === "admin" && <Link to="/admin" className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white">🛡️ Admin console</Link>}</div></div>}
    </section>
    <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">{[[`${Math.round((i.recycledKg || 0) * 10) / 10} kg`, "Recycled"], [`${Math.round(i.trees || 0)}`, "Trees"], [`${Math.round(i.waterSaved || 0).toLocaleString()} L`, "Water saved"], [`${Math.round((i.co2Avoided || 0) * 10) / 10} kg`, "CO₂ avoided"]].map((x) => <article key={x[1]} className="rounded-2xl border border-slate-200 bg-white p-5"><b className="text-2xl text-emerald-700">{x[0]}</b><p className="text-xs text-slate-500">{x[1]}</p></article>)}</div>
    <div className="mt-6 flex flex-wrap gap-4"><Link to="/business" className="font-bold text-emerald-700">My recycling business →</Link><Link to="/orders" className="font-bold text-emerald-700">Orders & sales →</Link></div><div className="mt-8 grid gap-4 sm:grid-cols-3">
      <Link to="/community" className="rounded-2xl border border-slate-200 bg-white p-5 hover:bg-emerald-50"><b>{user.activity?.posts ?? 0} posts</b><p className="text-sm text-slate-500">View community →</p></Link>
      <Link to="/pickups" className="rounded-2xl border border-slate-200 bg-white p-5 hover:bg-emerald-50"><b>{user.activity?.pickups ?? 0} pickups</b><p className="text-sm text-slate-500">Track requests →</p></Link>
      <Link to="/sell" className="rounded-2xl border border-slate-200 bg-white p-5 hover:bg-emerald-50"><b>Marketplace</b><p className="text-sm text-slate-500">Sell a product →</p></Link>
    </div></main>;
}
