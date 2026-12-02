import { demo } from "../sampleCatalog";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errMsg, getUser } from "../api";

export default function Product() {
  const { id } = useParams();
  const nav = useNavigate();
  const me = getUser();
  const [p, setP] = useState(null);
  const [error, setError] = useState("");

  const sample = demo.find(item => item.id === id);
  useEffect(() => { if(sample) return; api.get(`/products/${id}`).then((r) => setP(r.data)).catch((e) => setError(errMsg(e, "Could not load product"))); }, [id]);

  if(sample) return <main className="mx-auto max-w-xl px-6 py-12"><Link to="/marketplace">← Marketplace</Link><img className="my-6 w-full rounded-3xl" src={sample.image} alt={sample.name}/><p>Sample product · Patiala · Resell</p><h1 className="my-3 text-3xl font-bold">{sample.name}</h1><p>{sample.description}</p><p className="mt-4 font-bold">₹{sample.price}</p><button onClick={()=>{localStorage.setItem('eco_demo_order',JSON.stringify({name:sample.name,total:sample.price,address:'Patiala',status:'requested',quantity:1,date:'Today',id:'demo-'+sample.id}));localStorage.setItem('eco_points',String(Number(localStorage.getItem('eco_points')||0)+20));localStorage.setItem('eco_notification',`New collection request for ${sample.name}. The buyer will collect it from you after confirming a time slot.`);nav('/orders')}} className="mt-6 w-full rounded-xl bg-emerald-700 py-3 font-bold text-white">I want this product</button><p className="mt-3 text-sm text-slate-500">Choose your address and collection slot next. The seller will be notified.</p></main>;
  if (error) return <main className="mx-auto max-w-xl px-6 py-24 text-center"><div className="text-6xl">🛍️</div><h1 className="mt-4 text-3xl font-black">{error}</h1><Link to="/marketplace" className="mt-6 inline-block rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white">Back to marketplace</Link></main>;
  if (!p) return <main className="px-6 py-24 text-center text-slate-400">Loading…</main>;

  const canDelete = me && (me.accountType === "admin" || p.seller?._id === me.id);
  const remove = async () => {
    if (!window.confirm("Remove this product?")) return;
    try { await api.delete(`/products/${p._id}`); nav("/marketplace"); } catch (e) { alert(errMsg(e)); }
  };
  const rows = [["Listing purpose", p.listingType || "Resell"], ["Material", p.material || "—"], ["In stock", p.quantity], ["Creator", p.seller?.name || "—"], ["Collection address", p.address || "Patiala · Confirm with seller"], ["Seller availability", p.availability || "Confirm after ordering"]];

  return <main className="mx-auto max-w-5xl px-6 py-12"><div className="grid overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm md:grid-cols-2">
    {p.image ? <img src={p.image} alt={p.name} className="h-full min-h-[420px] w-full object-cover" /> : <div className="grid min-h-[420px] place-items-center bg-emerald-50 text-8xl">♻️</div>}
    <div className="p-8 sm:p-12">
      <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">{p.category || "Eco product"}</p>
      <h1 className="mt-3 text-4xl font-black">{p.name}</h1>
      <p className="mt-4 text-3xl font-black text-emerald-700">₹{p.price}</p>
      <p className="mt-5 leading-7 text-slate-500">{p.description || "A product made with sustainability in mind."}</p>
      <div className="my-7 divide-y divide-slate-100 rounded-2xl border border-slate-100">{rows.map((x) => <div key={x[0]} className="flex justify-between p-4 text-sm"><span className="text-slate-500">{x[0]}</span><b>{x[1]}</b></div>)}</div>
      <div className="flex gap-3"><button disabled={p.quantity<1||p.seller?._id===me?.id} onClick={async()=>{try{await api.post('/cart',{product:p.id,quantity:1});nav('/cart')}catch(e){alert(errMsg(e))}}} className="flex-1 rounded-xl bg-emerald-700 py-3 font-bold text-white">{p.quantity<1?'Out of stock':p.seller?._id===me?.id?'Your listing':'Add to cart'}</button></div>
      <p className="mt-4 text-sm text-slate-500">Reserve through your cart; arrange payment directly. No online payment is collected.</p>{canDelete && <button onClick={remove} className="mt-4 text-sm font-bold text-red-600 hover:underline">Remove this product</button>}
    </div></div></main>;
}
