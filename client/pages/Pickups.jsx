import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg, getUser } from "../api";
import SectionHeader from "../components/SectionHeader";

const tone = { requested: "bg-amber-50 text-amber-800", accepted: "bg-sky-50 text-sky-800", assigned: "bg-sky-50 text-sky-800", scheduled: "bg-violet-50 text-violet-800", collected: "bg-lime-50 text-lime-800", completed: "bg-emerald-100 text-emerald-800", cancelled: "bg-red-50 text-red-700" };
const NEXT = { requested: ["accepted"], accepted: ["scheduled"], assigned: ["scheduled"], scheduled: ["collected"], collected: ["completed"] };

const Badge = ({ s }) => <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${tone[s]}`}>{s}</span>;

export default function Pickups() {
  const isRecycler = ["recycler","organization","admin"].includes(getUser()?.accountType);
  const [mine, setMine] = useState(null);
  const [incoming, setIncoming] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const [m, i] = await Promise.all([api.get("/pickups/mine"), isRecycler ? api.get("/pickups/incoming") : Promise.resolve({ data: [] })]);
      setMine(m.data); setIncoming(i.data);
    } catch (e) { setError(errMsg(e, "Could not load pickups")); setMine([]); }
  }, [isRecycler]);
  useEffect(() => { load(); }, [load]);

  if (!isRecycler) return <main className="mx-auto max-w-3xl px-6 py-16 text-center"><div className="text-5xl">♻️</div><h1 className="mt-5 text-3xl font-black">Pickup requests are for recyclers</h1><p className="mt-3 text-slate-500">Customers can arrange product collection from Orders. Register a recycling business to manage incoming pickup requests.</p><Link to="/orders" className="mt-6 inline-block rounded-xl bg-emerald-700 px-5 py-3 font-bold text-white">View orders</Link></main>;

  const setStatus = async (id, status) => {
    try { await api.patch(`/pickups/${id}/status`, { status }); load(); } catch (e) { alert(errMsg(e)); }
  };

  return <main className="mx-auto max-w-5xl px-6 py-12">
    <SectionHeader eyebrow="RECYCLING" title="Pickups" description="Track your pickup requests." action={<Link to="/recycle" className="rounded-full bg-emerald-700 px-5 py-3 font-bold text-white">＋ New pickup</Link>} />
    {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

    {isRecycler && <section className="mb-12">
      <h2 className="text-2xl font-black">Incoming requests</h2>
      <div className="mt-4 grid gap-4">
        {incoming.length === 0 && <p className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500">No requests for your business yet.</p>}
        {incoming.map((p) => <article key={p._id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-black">{p.user?.name || "Customer"} <span className="font-normal text-slate-400">· {p.user?.phone || p.user?.email}</span></h3><p className="text-sm text-slate-500">{p.materials?.join(", ")} · {p.quantity} · {p.date} {p.time}</p><p className="text-sm text-slate-400">📍 {p.address}</p></div><Badge s={p.status} /></div>
          <div className="mt-4 flex flex-wrap gap-2">
            {(NEXT[p.status] || []).map((n) => <button key={n} onClick={() => setStatus(p._id, n)} className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-bold capitalize text-white">Mark {n}</button>)}
            {!["collected", "completed", "cancelled"].includes(p.status) && <button onClick={() => setStatus(p._id, "cancelled")} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-bold text-red-700">Decline / cancel</button>}
          </div>
        </article>)}
      </div>
    </section>}

    <h2 className="text-2xl font-black">{isRecycler ? "Pickups I requested" : "My requests"}</h2>
    <div className="mt-4 grid gap-4">
      {mine === null && <p className="text-slate-400">Loading…</p>}
      {mine?.length === 0 && <p className="rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500">You haven't requested a pickup yet.</p>}
      {mine?.map((p) => <article key={p._id} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <div><h3 className="font-black">{p.recycler?.businessName || "Recycler"}</h3><p className="text-sm text-slate-500">{p.materials?.join(", ")} · {p.quantity} · {p.date} {p.time}</p><p className="text-sm text-slate-400">📍 {p.address}</p></div>
        <div className="flex items-center gap-3"><Badge s={p.status} />{["requested", "accepted", "assigned", "scheduled"].includes(p.status) && <button onClick={() => window.confirm("Cancel this pickup?") && setStatus(p._id, "cancelled")} className="text-sm font-bold text-red-600 hover:underline">Cancel</button>}</div>
      </article>)}
    </div>
  </main>;
}
