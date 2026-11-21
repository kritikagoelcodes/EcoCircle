import { useCallback, useEffect, useState } from "react";
import api, { errMsg, getUser } from "../api";

const TABS = [["overview", "📊 Overview"], ["users", "👥 Users"], ["recyclers", "♻️ Recyclers"], ["pickups", "🚚 Pickups"], ["posts", "📝 Posts"], ["products", "🛍️ Products"]];
const ROLES = ["user", "recycler", "worker", "organization", "admin"];
const NEXT_STATUS={requested:["accepted","cancelled"],accepted:["assigned","scheduled","collected","cancelled"],assigned:["scheduled","collected","cancelled"],scheduled:["collected","cancelled"],collected:["completed"],completed:[],cancelled:[]};
const STATUSES = ["requested", "accepted", "assigned", "scheduled", "collected", "completed", "cancelled"];
const statusTone = { requested: "bg-amber-50 text-amber-800", accepted: "bg-sky-50 text-sky-800", assigned: "bg-sky-50 text-sky-800", scheduled: "bg-violet-50 text-violet-800", collected: "bg-lime-50 text-lime-800", completed: "bg-emerald-100 text-emerald-800", cancelled: "bg-red-50 text-red-700" };
const fmt = (d) => (d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—");

function Table({ head, children, empty }) {
  const rows = Array.isArray(children) ? children.length : children ? 1 : 0;
  return <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
    <table className="w-full min-w-[720px] text-left text-sm">
      <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wider text-slate-500"><tr>{head.map((h) => <th key={h} className="px-5 py-3 font-bold">{h}</th>)}</tr></thead>
      <tbody className="divide-y divide-slate-100">{children}</tbody>
    </table>
    {!rows && <p className="p-8 text-center text-slate-400">{empty || "Nothing here yet."}</p>}
  </div>;
}

const Btn = ({ tone = "slate", ...p }) => {
  const tones = { slate: "border-slate-200 text-slate-700 hover:bg-slate-50", green: "border-emerald-200 text-emerald-800 hover:bg-emerald-50", red: "border-red-200 text-red-700 hover:bg-red-50" };
  return <button {...p} className={`rounded-lg border px-3 py-1.5 text-xs font-bold disabled:opacity-40 ${tones[tone]}`} />;
};

const Stat = ({ icon, value, label }) => <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
  <div className="flex items-start justify-between"><div><p className="text-3xl font-black text-emerald-700">{value}</p><p className="mt-1 text-sm text-slate-500">{label}</p></div><span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-xl">{icon}</span></div>
</article>;

export default function Admin() {
  const me = getUser();
  const [tab, setTab] = useState("overview");
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const flash = (type, text) => { setNotice({ type, text }); setTimeout(() => setNotice(null), 4000); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = tab === "users" ? { search: search || undefined, role: role || undefined } : undefined;
      const path = tab === "overview" ? "stats" : tab;
      const res = await api.get(`/admin/${path}`, { params });
      setData((d) => ({ ...d, [tab]: res.data }));
    } catch (err) { flash("error", errMsg(err, "Failed to load data")); }
    finally { setLoading(false); }
  }, [tab, search, role]);

  useEffect(() => { const t = setTimeout(load, tab === "users" ? 250 : 0); return () => clearTimeout(t); }, [load, tab]);

  // run an admin action then refresh the list
  const act = async (fn, okMsg, confirmMsg) => {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    try { await fn(); flash("ok", okMsg); await load(); }
    catch (err) { flash("error", errMsg(err)); }
  };

  const list = data[tab];

  return <main className="mx-auto max-w-7xl px-6 py-10">
    <section className="rounded-[2rem] bg-gradient-to-br from-slate-950 to-emerald-900 p-8 text-white sm:p-10">
      <p className="text-xs font-bold tracking-[0.2em] text-emerald-300">ADMIN CONSOLE</p>
      <h1 className="mt-2 text-3xl font-black sm:text-4xl">Manage EcoCircle 🛡️</h1>
      <p className="mt-2 text-emerald-100/70">Signed in as {me?.name} · review users, verify recyclers, moderate content and track pickups.</p>
    </section>

    <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
      {TABS.map(([key, label]) => <button key={key} onClick={() => setTab(key)} className={`whitespace-nowrap rounded-full px-5 py-2 text-sm font-bold ${tab === key ? "bg-emerald-700 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-emerald-50"}`}>{label}</button>)}
      <button onClick={load} className="ml-auto whitespace-nowrap rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">{loading ? "Loading…" : "↻ Refresh"}</button>
    </div>

    {notice && <p className={`mt-4 rounded-xl p-3 text-sm font-medium ${notice.type === "ok" ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{notice.text}</p>}

    <div className="mt-6">
      {tab === "overview" && list && <>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon="👥" value={list.totals.users} label="Total users" />
          <Stat icon="♻️" value={`${list.totals.verifiedRecyclers}/${list.totals.recyclers}`} label="Recyclers verified" />
          <Stat icon="🚚" value={list.totals.pickups} label="Pickup requests" />
          <Stat icon="📝" value={list.totals.posts} label="Community posts" />
          <Stat icon="🛍️" value={list.totals.products} label="Marketplace products" />
          <Stat icon="⏳" value={list.totals.pendingRecyclers} label="Recyclers awaiting verification" />
          <Stat icon="🌍" value={`${Math.round(list.impact.recycledKg)} kg`} label="Waste recycled (all users)" />
          <Stat icon="💧" value={`${Math.round(list.impact.waterSaved).toLocaleString()} L`} label="Water saved" />
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-black">Users by role</h2>
            {Object.entries(list.usersByRole).map(([k, v]) => <p key={k} className="mt-3 flex justify-between text-sm"><span className="capitalize text-slate-600">{k}</span><b>{v}</b></p>)}</section>
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-black">Pickups by status</h2>
            {Object.keys(list.pickupsByStatus).length === 0 && <p className="mt-3 text-sm text-slate-400">No pickups yet.</p>}
            {Object.entries(list.pickupsByStatus).map(([k, v]) => <p key={k} className="mt-3 flex justify-between text-sm"><span className="capitalize text-slate-600">{k}</span><b>{v}</b></p>)}</section>
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><h2 className="font-black">Newest members</h2>
            {list.recentUsers.map((u) => <div key={u._id} className="mt-3 text-sm"><b>{u.name}</b><p className="text-xs text-slate-400">{u.email} · {fmt(u.createdAt)}</p></div>)}</section>
        </div>
      </>}

      {tab === "users" && <>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email…" className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3"><option value="">All roles</option>{ROLES.map((r) => <option key={r} value={r}>{r}</option>)}</select>
        </div>
        <Table head={["User", "Role", "Joined", "Status", "Actions"]} empty="No users match.">
          {list?.map((u) => { const self = u._id === me?.id; return <tr key={u._id}>
            <td className="px-5 py-3"><b>{u.name}</b>{self && <span className="ml-2 text-xs text-emerald-700">(you)</span>}<p className="text-xs text-slate-400">{u.email}</p></td>
            <td className="px-5 py-3"><select disabled={self} value={u.accountType} onChange={(e) => act(() => api.patch(`/admin/users/${u._id}`, { accountType: e.target.value }), "Role updated")} className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs capitalize disabled:opacity-50">{ROLES.map((r) => <option key={r}>{r}</option>)}</select></td>
            <td className="px-5 py-3 text-slate-500">{fmt(u.createdAt)}</td>
            <td className="px-5 py-3">{u.suspended ? <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">Suspended</span> : <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">Active</span>}</td>
            <td className="px-5 py-3"><div className="flex gap-2">
              <Btn disabled={self} onClick={() => act(() => api.patch(`/admin/users/${u._id}`, { suspended: !u.suspended }), u.suspended ? "User reactivated" : "User suspended")}>{u.suspended ? "Reactivate" : "Suspend"}</Btn>
              <Btn tone="red" disabled={self} onClick={() => act(() => api.delete(`/admin/users/${u._id}`), "User deleted", `Delete ${u.name} and all their posts, products and pickups? This can't be undone.`)}>Delete</Btn>
            </div></td></tr>; })}
        </Table></>}

      {tab === "recyclers" && <Table head={["Business", "Owner", "Materials", "Rating", "Status", "Actions"]} empty="No recyclers registered.">
        {list?.map((r) => <tr key={r._id}>
          <td className="px-5 py-3"><b>{r.businessName}</b><p className="text-xs text-slate-400">{r.location || "No location"}{r.phone ? ` · ${r.phone}` : ""}</p></td>
          <td className="px-5 py-3 text-slate-600">{r.owner?.name || "—"}<p className="text-xs text-slate-400">{r.owner?.email}</p></td>
          <td className="px-5 py-3 text-xs text-slate-500">{r.materials?.join(", ") || "—"}</td>
          <td className="px-5 py-3">⭐ {r.rating}</td>
          <td className="px-5 py-3">{r.verified ? <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">✓ Verified</span> : <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">Pending</span>}</td>
          <td className="px-5 py-3"><div className="flex gap-2">
            <Btn tone="green" onClick={() => act(() => api.patch(`/admin/recyclers/${r._id}`, { verified: !r.verified }), r.verified ? "Verification removed" : "Recycler verified")}>{r.verified ? "Unverify" : "Verify"}</Btn>
            <Btn tone="red" onClick={() => act(() => api.delete(`/admin/recyclers/${r._id}`), "Recycler deleted", `Delete ${r.businessName} and its pickup requests?`)}>Delete</Btn>
          </div></td></tr>)}
      </Table>}

      {tab === "pickups" && <Table head={["Requested by", "Recycler", "Details", "When", "Status"]} empty="No pickup requests yet.">
        {list?.map((p) => <tr key={p._id}>
          <td className="px-5 py-3"><b>{p.user?.name || "Deleted user"}</b><p className="text-xs text-slate-400">{p.user?.email}</p></td>
          <td className="px-5 py-3 text-slate-600">{p.recycler?.businessName || "—"}</td>
          <td className="px-5 py-3 text-xs text-slate-500">{p.materials?.join(", ")} · {p.quantity}<p className="mt-0.5 text-slate-400">{p.address}</p></td>
          <td className="px-5 py-3 text-xs text-slate-500">{p.date || "—"} {p.time}</td>
          <td className="px-5 py-3"><select value={p.status} onChange={(e) => act(() => api.patch(`/admin/pickups/${p._id}/status`, { status: e.target.value }), "Pickup updated")} className={`rounded-full border-0 px-3 py-1.5 text-xs font-bold capitalize ${statusTone[p.status]}`}>{[p.status,...(NEXT_STATUS[p.status]||[])].map((s) => <option key={s}>{s}</option>)}</select></td>
        </tr>)}
      </Table>}

      {tab === "posts" && <Table head={["Post", "Author", "Category", "Posted", "Actions"]} empty="No posts yet.">
        {list?.map((p) => <tr key={p._id}>
          <td className="max-w-md px-5 py-3"><p className="line-clamp-2">{p.caption}</p>{p.image && <a className="text-xs text-emerald-700 underline" href={p.image} target="_blank" rel="noreferrer">view image</a>}</td>
          <td className="px-5 py-3 text-slate-600">{p.author?.name || "Deleted user"}<p className="text-xs text-slate-400">{p.author?.email}</p></td>
          <td className="px-5 py-3 text-xs text-slate-500">{p.category}</td>
          <td className="px-5 py-3 text-slate-500">{fmt(p.createdAt)}</td>
          <td className="px-5 py-3"><Btn tone="red" onClick={() => act(() => api.delete(`/admin/posts/${p._id}`), "Post removed", "Remove this post?")}>Remove</Btn></td>
        </tr>)}
      </Table>}

      {tab === "products" && <Table head={["Product", "Seller", "Category", "Price", "Actions"]} empty="No products listed.">
        {list?.map((p) => <tr key={p._id}>
          <td className="px-5 py-3"><div className="flex items-center gap-3">{p.image ? <img src={p.image} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50">🛍️</span>}<b>{p.name}</b></div></td>
          <td className="px-5 py-3 text-slate-600">{p.seller?.name || "Deleted user"}<p className="text-xs text-slate-400">{p.seller?.email}</p></td>
          <td className="px-5 py-3 text-xs text-slate-500">{p.category || "—"}</td>
          <td className="px-5 py-3 font-bold text-emerald-700">₹{p.price}</td>
          <td className="px-5 py-3"><Btn tone="red" onClick={() => act(() => api.delete(`/admin/products/${p._id}`), "Product removed", `Remove ${p.name}?`)}>Remove</Btn></td>
        </tr>)}
      </Table>}
    </div>
  </main>;
}
