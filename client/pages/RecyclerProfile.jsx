import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../api";

export default function RecyclerProfile() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get(`/recyclers/${id}`).then((x) => setR(x.data)).catch((e) => setError(errMsg(e, "Could not load recycler"))); }, [id]);

  if (error) return <main className="mx-auto max-w-xl px-6 py-24 text-center"><div className="text-6xl">♻️</div><h1 className="mt-4 text-3xl font-black">{error}</h1><Link to="/explore/recyclers" className="mt-6 inline-block rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white">Back to recyclers</Link></main>;
  if (!r) return <main className="px-6 py-24 text-center text-slate-400">Loading…</main>;

  return <main className="mx-auto max-w-5xl px-6 py-12">
    <div className="h-44 rounded-[2rem] bg-gradient-to-r from-emerald-800 to-emerald-500"></div>
    <section className="relative -mt-10 mx-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8"><div className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="grid h-24 w-24 shrink-0 place-items-center rounded-3xl bg-emerald-100 text-5xl">♻️</div>
      <div className="flex-1"><h1 className="text-3xl font-black">{r.businessName} {r.verified && <span title="Verified by EcoCircle" className="text-emerald-600">✓</span>}</h1><p className="mt-1 text-sm text-slate-500">⭐ {r.rating}{r.location ? ` · 📍 ${r.location}` : ""}</p><p className="mt-3 text-slate-600">{r.description || "This recycler hasn't added a description yet."}</p></div>
      <Link to={`/pickup/${r._id}`} className="rounded-xl bg-emerald-700 px-5 py-3 text-center font-bold text-white">Request Pickup</Link></div></section>
    <div className="mt-6 grid gap-6 md:grid-cols-2">
      <article className="rounded-3xl border border-slate-200 bg-white p-7"><h2 className="text-xl font-black">Materials Accepted</h2>
        <div className="mt-4 flex flex-wrap gap-2">{r.materials?.length ? r.materials.map((x) => <span key={x} className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800">{x}</span>) : <p className="text-sm text-slate-400">Not specified</p>}</div>
        <h2 className="mt-8 text-xl font-black">Details</h2>
        {r.hours && <p className="mt-3 text-slate-600">🕘 {r.hours}</p>}
        {r.location && <p className="mt-2 text-slate-600">📍 {r.location}</p>}
        {r.phone && <p className="mt-2 text-slate-600">📞 {r.phone}</p>}</article>
      <article className="rounded-3xl border border-slate-200 bg-white p-7"><h2 className="text-xl font-black">Status</h2>
        <p className="mt-4 text-slate-600">{r.verified ? "✅ Verified by the EcoCircle team." : "⏳ Verification pending."}</p></article>
    </div></main>;
}
