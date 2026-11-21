import { useEffect, useState } from "react";
import api, { getUser } from "../api";
import SectionHeader from "../components/SectionHeader";

const LEVELS = ["Eco Starter", "Recycler", "Green Warrior", "Eco Explorer", "Planet Protector"];
const BADGES = [["🌱 Eco Starter", 0], ["♻️ Recycler", 50], ["🌿 Green Warrior", 500], ["🌍 Planet Protector", 1500]];

export default function Impact() {
  const [user, setUser] = useState(getUser());
  useEffect(() => { api.get("/auth/me").then((r) => { setUser(r.data.user); localStorage.setItem("ecocircle_user", JSON.stringify(r.data.user)); }).catch(() => {}); }, []);

  const i = user?.impact || {}, a = user?.activity || {};
  // EcoPoints: 10 per kg recycled + 5 per post + 20 per completed pickup
  const points = Math.round((i.recycledKg || 0) * 10 + (a.posts || 0) * 5 + (a.completedPickups || 0) * 20);
  const levelIdx = Math.min(Math.floor(points / 500), LEVELS.length - 1);
  const into = levelIdx === LEVELS.length - 1 ? 500 : points % 500;
  const metrics = [[`${Math.round((i.recycledKg || 0) * 10) / 10} kg`, "Waste recycled", "♻️"], [`${Math.round((i.trees || 0) * 10) / 10}`, "Trees equivalent", "🌳"], [`${Math.round(i.waterSaved || 0).toLocaleString()} L`, "Water saved", "💧"], [`${Math.round((i.co2Avoided || 0) * 10) / 10} kg`, "CO₂ avoided", "☁️"]];

  return <main className="mx-auto max-w-7xl px-6 py-12">
    <p className="mb-4 text-sm text-slate-500">Impact figures are estimates from completed pickup weights: 1.5 kg CO₂ and 20 L water per kg. Tree equivalents are illustrative.</p><SectionHeader eyebrow="YOUR JOURNEY" title="Your Eco Impact 🌱" description="Every action you take contributes to a healthier planet." />
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{metrics.map((x) => <article key={x[1]} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"><span className="text-3xl">{x[2]}</span><b className="mt-5 block text-3xl font-black text-emerald-700">{x[0]}</b><span className="mt-1 block text-sm text-slate-500">{x[1]}</span></article>)}</div>
    <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
      <div className="flex justify-between"><div><h2 className="text-2xl font-black">Level {levelIdx + 1} · {LEVELS[levelIdx]}</h2><p className="mt-1 text-sm text-slate-500">{points} EcoPoints · {into} / 500 to next level</p></div><span className="text-3xl">🏆</span></div>
      <div className="mt-6 h-3 rounded-full bg-slate-100"><div className="h-3 rounded-full bg-emerald-600" style={{ width: `${Math.min(100, (into / 500) * 100)}%` }}></div></div>
      <div className="mt-6 flex flex-wrap gap-2">{BADGES.filter((b) => points >= b[1]).map((b) => <span key={b[0]} className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">{b[0]}</span>)}</div>
      <p className="mt-6 text-xs text-slate-400">Impact is credited automatically when a pickup you requested is marked completed.</p>
    </section></main>;
}
