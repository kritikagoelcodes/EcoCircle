import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api";

const formatDate = (date) => {
  if (!date) return "New member";
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const StatCard = ({ value, label, icon }) => (
  <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-3xl font-black text-emerald-700">{value}</p>
        <p className="mt-1 text-sm font-medium text-slate-500">{label}</p>
      </div>
      <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-xl">{icon}</div>
    </div>
  </article>
);

export default function Dashboard() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ecocircle_user") || "null");
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
        localStorage.setItem("ecocircle_user", JSON.stringify(data.user));
      } catch (err) {
        setError(err.response?.data?.message || "Unable to load your dashboard.");
      } finally {
        setLoading(false);
      }
    };

    if (localStorage.getItem("ecocircle_token")) loadDashboard();
    else setLoading(false);
  }, []);

  if (loading) {
    return (
      <main className="grid min-h-[calc(100vh-140px)] place-items-center px-6 py-12">
        <div className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-2xl">🌱</div>
          <p className="mt-4 font-semibold text-slate-600">Preparing your EcoCircle dashboard...</p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="text-4xl font-black">Please log in first.</h1>
        <Link to="/login" className="mt-6 inline-block rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white">Login</Link>
      </main>
    );
  }

  const impact = user.impact || {};
  const recycledKg = Number(impact.recycledKg || 0);
  const trees = Number(impact.trees || 0);
  const waterSaved = Number(impact.waterSaved || 0);
  const co2Avoided = Number(impact.co2Avoided || 0);
  const postsCount = Number(user.activity?.posts || 0);
  const pickupsCount = Number(user.activity?.pickups || 0);
  const completedPickups = Number(user.activity?.completedPickups || 0);
  const ecoPoints = Number(localStorage.getItem('eco_points') || 0);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      {error && <div className="mb-6 rounded-2xl bg-amber-50 p-4 text-sm font-medium text-amber-800">{error}</div>}

      <section className="overflow-hidden rounded-[2rem] border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-lime-50 p-7 shadow-sm sm:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl bg-emerald-700 text-3xl font-black text-white shadow-lg">
              {user.name?.[0]?.toUpperCase() || "E"}
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-[0.18em] text-emerald-700">YOUR ECOCIRCLE DASHBOARD</p>
              <h1 className="mt-1 text-3xl font-black sm:text-4xl">Welcome, {user.name}! 🌱</h1>
              <p className="mt-2 text-slate-600">Here is your personal EcoCircle progress, activity and environmental outcomes.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">{user.accountType === "admin" && <Link to="/admin" className="rounded-xl bg-slate-900 px-5 py-3 text-center font-bold text-white hover:bg-slate-800">🛡️ Admin console</Link>}<Link to="/profile" className="rounded-xl bg-white px-5 py-3 text-center font-bold text-emerald-800 shadow-sm ring-1 ring-emerald-100 hover:bg-emerald-50">View Profile</Link></div>
        </div>
      </section>

      {user.accountType==='admin'&&<section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6"><h2 className="font-bold">Get your recycling network started</h2><p className="mt-2 text-sm leading-6">Register a business with its real collection details, then verify it in the admin console. You can also create posts, list products and request pickups from this account.</p><div className="mt-4 flex flex-wrap gap-4"><Link to="/business" className="font-bold text-emerald-800">Register a recycler →</Link><Link to="/admin" className="font-bold text-emerald-800">Manage & verify →</Link></div></section>}
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard value={`${ecoPoints}`} label="EcoPoints earned" icon="⭐" />
        <StatCard value={`${recycledKg} kg`} label="Waste recycled" icon="♻️" />
        <StatCard value={`${trees}`} label="Trees equivalent" icon="🌳" />
        <StatCard value={`${waterSaved.toLocaleString()} L`} label="Water saved" icon="💧" />
        <StatCard value={`${co2Avoided} kg`} label="CO₂ avoided" icon="🌍" />
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold tracking-widest text-emerald-700">YOUR ACTIVITY</p>
              <h2 className="mt-1 text-2xl font-black">What you have done</h2>
            </div>
            <Link to="/impact" className="text-sm font-bold text-emerald-700">Full impact →</Link>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-2xl font-black">{postsCount}</p>
              <p className="mt-1 text-sm text-slate-500">Community posts</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-2xl font-black">{pickupsCount}</p>
              <p className="mt-1 text-sm text-slate-500">Pickup requests</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-5">
              <p className="text-2xl font-black">{completedPickups}</p>
              <p className="mt-1 text-sm text-slate-500">Completed pickups</p>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
            <h3 className="font-black text-emerald-900">Your environmental outcome</h3>
            {recycledKg > 0 || waterSaved > 0 || co2Avoided > 0 ? (
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Your recorded activity has contributed to keeping {recycledKg} kg of waste in the recycling cycle,
                saving approximately {waterSaved.toLocaleString()} litres of water and avoiding {co2Avoided} kg of CO₂.
              </p>
            ) : (
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Your impact data will appear here as your recycling and pickup activity is recorded. Start by scheduling a pickup or sharing your first eco action.
              </p>
            )}
          </div>
        </div>

        <aside className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          <p className="text-xs font-extrabold tracking-widest text-emerald-700">YOUR DETAILS</p>
          <h2 className="mt-1 text-2xl font-black">Account information</h2>
          <div className="mt-6 space-y-4 text-sm">
            <div><p className="text-slate-400">Full name</p><p className="mt-1 font-bold">{user.name}</p></div>
            <div><p className="text-slate-400">Email</p><p className="mt-1 font-bold break-all">{user.email}</p></div>
            <div><p className="text-slate-400">Phone</p><p className="mt-1 font-bold">{user.phone || "Not provided"}</p></div>
            <div><p className="text-slate-400">Account type</p><p className="mt-1 inline-flex rounded-full bg-emerald-50 px-3 py-1 font-bold capitalize text-emerald-800">{user.accountType || "user"}</p></div>
            <div><p className="text-slate-400">Location</p><p className="mt-1 font-bold">{user.location || "Not provided"}</p></div>
            <div><p className="text-slate-400">Member since</p><p className="mt-1 font-bold">{formatDate(user.createdAt)}</p></div>
          </div>
        </aside>
      </section>

      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
        <div>
          <p className="text-xs font-extrabold tracking-widest text-emerald-700">KEEP GOING</p>
          <h2 className="mt-1 text-2xl font-black">Make your next eco action</h2>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link to="/recycle" className="rounded-2xl border border-slate-200 p-5 hover:border-emerald-200 hover:bg-emerald-50"><b>♻️ Find a recycler</b><p className="mt-1 text-sm text-slate-500">Find a place to recycle your materials.</p></Link>
          <Link to="/create-post" className="rounded-2xl border border-slate-200 p-5 hover:border-emerald-200 hover:bg-emerald-50"><b>📸 Share an action</b><p className="mt-1 text-sm text-slate-500">Inspire the EcoCircle community.</p></Link>
              {['recycler','organization','admin'].includes(user.accountType) && <Link to="/pickups" className="rounded-2xl border border-slate-200 p-5 hover:border-emerald-200 hover:bg-emerald-50"><b>🚚 Pickup requests</b><p className="mt-1 text-sm text-slate-500">Manage collection requests for your recycler.</p></Link>}
          <Link to="/marketplace" className="rounded-2xl border border-slate-200 p-5 hover:border-emerald-200 hover:bg-emerald-50"><b>🛍️ Explore products</b><p className="mt-1 text-sm text-slate-500">Discover products made with sustainability in mind.</p></Link>
        </div>
      </section>
    </main>
  );
}
