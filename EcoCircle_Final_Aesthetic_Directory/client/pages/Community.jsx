import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api";
import PostCard from "../components/PostCard";

const demo = [{ id: 1, name: "Aarav", caption: "Recycled 5kg of plastic today! Small steps, big impact. 🌱", image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=900&q=80", likes: 126 }, { id: 2, name: "Priya", caption: "Turned old bottles into beautiful planters for my balcony.", image: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80", likes: 84 }];

export default function Community() {
  const [posts, setPosts] = useState(null);
  const [offline, setOffline] = useState(false);
  useEffect(() => { api.get("/posts").then((r) => setPosts(r.data)).catch(() => { setOffline(true); setPosts([]); }); }, []);

  return <main className="mx-auto max-w-7xl px-6 py-12">
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold tracking-widest text-emerald-700">COMMUNITY</p><h1 className="mt-2 text-4xl font-black">Connect. Learn. Inspire.</h1><p className="mt-2 text-slate-500">Join challenges, share projects and attend local events.</p></div><Link to="/create-post" className="rounded-full bg-emerald-700 px-5 py-3 text-center font-bold text-white">＋ Create Post</Link></div>
    <div className="grid gap-5 md:grid-cols-2"><article className="rounded-3xl bg-emerald-900 p-7 text-white"><p className="text-xs font-bold text-emerald-300">🏆 CHALLENGE</p><h2 className="mt-3 text-2xl font-black">7-Day Plastic-Free Challenge</h2><p className="mt-2 text-emerald-100/70">Build a new habit this week</p><Link to="/explore/challenges" className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-bold text-emerald-900">Join Challenge</Link></article><article className="rounded-3xl bg-amber-50 p-7"><p className="text-xs font-bold text-amber-700">📍 LOCAL NETWORK</p><h2 className="mt-3 text-2xl font-black">Find local recyclers</h2><p className="mt-2 text-slate-500">Search businesses by your city or locality</p><Link to="/explore/nearby" className="mt-6 inline-block rounded-xl border border-amber-300 bg-white px-5 py-3 font-bold">View locations</Link></article></div>
    {offline && <p className="mt-6 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Can't reach the server — please refresh to retry.</p>}
    {posts === null && <p className="mt-8 text-slate-400">Loading posts…</p>}
    {posts?.length === 0 && <p className="mt-8 rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500">No posts yet. Be the first to share something! 🌱</p>}
    <div className="mt-8 grid gap-6 md:grid-cols-2">{posts?.map((p) => <PostCard key={p._id || p.id} post={p} onDelete={(id) => setPosts((l) => l.filter((x) => x._id !== id))} />)}</div>
  </main>;
}
