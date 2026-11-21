import ImageUpload from "../components/ImageUpload";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api";
import Field from "../components/Field";

const CATEGORIES = ["Home Decor", "Garden", "Furniture", "Stationery", "Fashion", "Other"];

export default function Sell() {
  const [form, setForm] = useState({ name: "", price: "", category: "Home Decor", material: "", image: "", description: "", quantity: 1 });
  const [error, setError] = useState("");
  const nav = useNavigate();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError("");
    try { const { data } = await api.post("/products", { ...form, price: Number(form.price) }); nav(`/product/${data._id}`); }
    catch (err) { setError(errMsg(err, "Could not list product")); }
  };

  return <main className="mx-auto max-w-2xl px-6 py-12">
    <p className="text-xs font-bold tracking-widest text-emerald-700">MARKETPLACE</p><h1 className="mt-2 text-4xl font-black">Sell a product</h1>
    <form onSubmit={submit} className="mt-8 grid gap-5 rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <Field label="Product name" value={form.name} onChange={set("name")} />
      <Field label="Price (₹)" type="number" min="0" value={form.price} onChange={set("price")} />
      <label className="grid gap-2 text-sm font-semibold text-slate-700">Category<select value={form.category} onChange={set("category")} className="rounded-xl border border-slate-200 bg-white px-4 py-3 font-normal">{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
      <Field label="Stock quantity" type="number" min="1" step="1" value={form.quantity} onChange={set("quantity")} /><Field label="Material (e.g. Glass bottle)" value={form.material} onChange={set("material")} />
      <ImageUpload onChange={image=>setForm(f=>({...f,image}))}/>{form.image&&<img src={form.image} alt="Upload preview" className="h-40 rounded-xl object-cover"/>}<Field label="Image URL" type="text" value={form.image} onChange={set("image")} />
      <label className="grid gap-2 text-sm font-semibold text-slate-700">Description<textarea value={form.description} onChange={set("description")} className="min-h-28 rounded-xl border border-slate-200 p-4 font-normal outline-none focus:border-emerald-500" /></label>
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <button className="rounded-xl bg-emerald-700 py-3 font-bold text-white">List product</button>
    </form></main>;
}
