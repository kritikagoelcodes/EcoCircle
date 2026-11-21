import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { getUser, isLoggedIn } from "../api";

export function RequireAuth() {
  const location = useLocation();
  if (!isLoggedIn()) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

// UI-only gate: the real protection is the server-side adminOnly middleware.
export function RequireAdmin() {
  const location = useLocation();
  if (!isLoggedIn()) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (getUser()?.accountType !== "admin") {
    return <main className="mx-auto max-w-xl px-6 py-24 text-center">
      <div className="text-6xl">🔒</div>
      <h1 className="mt-4 text-3xl font-black">Admins only</h1>
      <p className="mt-2 text-slate-500">Your account doesn't have access to this page.</p>
      <Link to="/dashboard" className="mt-6 inline-block rounded-xl bg-emerald-700 px-6 py-3 font-bold text-white">Back to dashboard</Link>
    </main>;
  }
  return <Outlet />;
}
