import { useState } from "react";
import api, { getUser, isLoggedIn } from "../api";

const timeAgo = (date) => {
  if (!date) return "";
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
};

// Works for live posts (have _id) and the static demo posts shown when the API is offline.
export default function PostCard({ post: initial, onDelete }) {
  const [post, setPost] = useState(initial);
  const [comment, setComment] = useState("");
  const [open, setOpen] = useState(false);
  const live = Boolean(post._id);
  const me = getUser();
  const name = post.author?.name || post.name || "Eco Explorer";
  const likes = Array.isArray(post.likes) ? post.likes : [];
  const likeCount = Array.isArray(post.likes) ? likes.length : post.likes || 0;
  const liked = live && me && likes.some((id) => (id._id || id) === me.id);
  const comments = post.comments || [];
  const canDelete = live && me && (post.author?._id === me.id || post.author === me.id || me.accountType === "admin");

  const guard = (fn) => async () => {
    if (!isLoggedIn()) return alert("Please login first.");
    try { await fn(); } catch (e) { alert(e.response?.data?.message || "Action failed"); }
  };
  const like = guard(async () => setPost((await api.post(`/posts/${post._id}/like`, {liked:!liked})).data));
  const send = guard(async () => {
    if (!comment.trim()) return;
    setPost((await api.post(`/posts/${post._id}/comments`, { text: comment })).data);
    setComment("");
  });
  const remove = guard(async () => {
    if (!window.confirm("Delete this post?")) return;
    await api.delete(`/posts/${post._id}`);
    onDelete?.(post._id);
  });

  return <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
    <div className="flex items-center gap-3 p-5">
      <div className="grid h-11 w-11 place-items-center rounded-full bg-emerald-100 font-bold text-emerald-800">{name[0]}</div>
      <div className="flex-1"><p className="font-bold">{name}</p><p className="text-xs text-slate-400">{post.category || "Eco Explorer"}{post.createdAt ? ` · ${timeAgo(post.createdAt)}` : ""}</p></div>
      {canDelete && <button onClick={remove} className="text-xs font-bold text-red-600 hover:underline">Delete</button>}
    </div>
    <p className="px-5 pb-4 text-slate-700">{post.caption}</p>
    {post.image && <img src={post.image} alt="Community sustainability post" className="h-72 w-full object-cover" onError={(e) => (e.currentTarget.style.display = "none")} />}
    <div className="flex gap-6 px-5 py-4 text-sm font-medium text-slate-500">
      <button onClick={live ? like : undefined} className={liked ? "font-bold text-rose-600" : "hover:text-rose-600"}>{liked ? "♥" : "♡"} {likeCount}</button>
      <button onClick={() => setOpen(!open)} className="hover:text-emerald-700">💬 {live ? comments.length : 24}</button>
    </div>
    {open && live && <div className="border-t border-slate-100 px-5 py-4">
      {comments.map((c, i) => <p key={c._id || i} className="mb-2 text-sm"><b>{c.user?.name || "Someone"}</b> <span className="text-slate-600">{c.text}</span></p>)}
      <div className="mt-2 flex gap-2"><input value={comment} onChange={(e) => setComment(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Write a comment…" className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-500" /><button onClick={send} className="rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white">Post</button></div>
    </div>}
  </article>;
}
