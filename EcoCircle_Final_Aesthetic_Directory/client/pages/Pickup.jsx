import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { errMsg } from "../api";
import Field from "../components/Field";

export default function Pickup() {
  const { id } = useParams();
  const nav = useNavigate();
  const [recycler, setRecycler] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ materials: ["Plastic"], quantity: "5 kg", address: "", date: "", time: "" });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => { api.get(`/recyclers/${id}`).then((r) => setRecycler(r.data)).catch((e) => setError(errMsg(e, "Recycler not found"))); }, [id]);

  const submit = async (e) => {
    e.preventDefault(); setError("");
    try { await api.post("/pickups", { recycler: id, ...form }); nav("/pickups"); }
    catch (err) { setError(errMsg(err, "Could not schedule pickup")); }
  };

  return <main className="mx-auto max-w-2xl px-6 py-12">
    <div className="mb-8"><p className="text-xs font-bold tracking-widest text-emerald-700">RECYCLING</p><h1 className="mt-2 text-4xl font-black">Schedule a Pickup</h1><p className="mt-2 text-slate-500">{recycler ? `With ${recycler.businessName}. Tell us what you want collected.` : "Tell us what you want collected."}</p></div>
    <form onSubmit={submit} className="grid gap-5 rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <h2 className="text-2xl font-black">Pickup Details</h2>
      <label className="grid gap-2 text-sm font-semibold text-slate-700">Material<select className="rounded-xl border border-slate-200 px-4 py-3" value={form.materials[0]} onChange={(e) => setForm({ ...form, materials: [e.target.value] })}>{["Plastic", "Paper", "Metal", "E-waste", "Glass", "Clothes"].map((m) => <option key={m}>{m}</option>)}</select></label>
      <Field label="Approximate Quantity (e.g. 5 kg)" value={form.quantity} onChange={set("quantity")} />
      <Field label="Pickup Address" value={form.address} onChange={set("address")} />
      <Field label="Preferred Date" type="date" value={form.date} onChange={set("date")} />
      <Field label="Preferred Time" type="time" value={form.time} onChange={set("time")} />
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="rounded-xl bg-emerald-700 py-3 font-bold text-white">Schedule Pickup</button>
    </form></main>;
}
