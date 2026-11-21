import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api, { getUser, isLoggedIn } from "../api";
import SectionHeader from "../components/SectionHeader";
import PostCard from "../components/PostCard";

const demo = [{ id: 1, name: "Aarav", caption: "Recycled 5kg of plastic today! Small steps, big impact. 🌱", image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=900&q=80", likes: 126 }, { id: 2, name: "Priya", caption: "Turned old bottles into beautiful planters for my balcony.", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80", likes: 84 }];

export default function Home() {
  const [posts, setPosts] = useState(null);
  const [offline, setOffline] = useState(false);
  const [user, setUser] = useState(getUser());

  useEffect(() => {
    api.get("/posts").then((r) => setPosts(r.data)).catch(() => { setOffline(true); setPosts([]); });
    if (isLoggedIn()) api.get("/auth/me").then((r) => { setUser(r.data.user); localStorage.setItem("ecocircle_user", JSON.stringify(r.data.user)); }).catch(() => {});
  }, []);

  const i = user?.impact || {};
  const stats = [[`${Math.round(i.recycledKg || 0)} kg`, "Waste recycled"], [`${Math.round(i.trees || 0)}`, "Trees equivalent"], [`${Math.round(i.waterSaved || 0).toLocaleString()} L`, "Water saved"]];

  return <main className="mx-auto max-w-7xl px-6 py-12">
    <SectionHeader eyebrow="GOOD TO SEE YOU" title="Community Feed" description="Share your progress and discover what others are doing." action={<Link to="/create-post" className="rounded-full bg-emerald-700 px-5 py-3 font-bold text-white">＋ Create Post</Link>} />
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <section className="space-y-6">
        <Link to="/create-post" className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-slate-400 shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-100 text-emerald-800">{user?.name?.[0]?.toUpperCase() || "A"}</span>What are you reusing today?</Link>
        {offline && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Can't reach the server — please refresh to retry.</p>}
        {posts === null && <p className="text-slate-400">Loading posts…</p>}
        {posts?.length === 0 && <p className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No posts yet — share the first one! 🌱</p>}
        {posts?.map((p, idx) => <PostCard key={p._id || p.id || idx} post={p} onDelete={(id) => setPosts((l) => l.filter((x) => x._id !== id))} />)}
      </section>
      <aside className="h-fit rounded-3xl border border-emerald-100 bg-emerald-50 p-6 lg:sticky lg:top-24">
        <p className="text-xs font-extrabold tracking-widest text-emerald-700">YOUR IMPACT</p>
        <h2 className="mt-2 text-2xl font-black">🌱 Growing every day</h2>
        {stats.map((x) => <div key={x[1]} className="border-b border-emerald-100 py-4"><b className="text-2xl text-emerald-800">{x[0]}</b><p className="text-sm text-slate-500">{x[1]}</p></div>)}
        <Link to="/impact" className="mt-5 block rounded-xl border border-emerald-200 bg-white px-4 py-3 text-center font-bold text-emerald-800">View full impact</Link>
      </aside>
    </div>
  </main>;
}
