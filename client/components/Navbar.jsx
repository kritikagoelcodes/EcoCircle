import Bell from "./Bell";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { getUser, isLoggedIn } from "../api";

const baseLinks = [
  ["Dashboard", "/dashboard"],
  ["Explore", "/explore"],
  ["Recycle", "/recycle"],
  ["Reuse guide", "/guide"],
  ["Home services", "/services"],
  ["Marketplace", "/marketplace"],
  ["Community", "/community"],
  ["Impact", "/impact"],
];

export default function Navbar() {
  const navigate = useNavigate();
  useLocation(); // re-read login state after every navigation
  const loggedIn = isLoggedIn();
  const user = getUser();
  const links = [...baseLinks];
  if (loggedIn) links.push(...(["recycler","organization","admin"].includes(user?.accountType)?[["Pickups", "/pickups"]]:[]), ["Orders", "/orders"], ["Cart", "/cart"]);
  if (user?.accountType === "admin") links.push(["🛡️ Admin", "/admin"]);

  const logout = () => { localStorage.removeItem("ecocircle_token"); localStorage.removeItem("ecocircle_user"); fetch('/api/auth/logout',{method:'POST'}).then(()=>window.location.assign('/login')); };
  const linkClass = ({ isActive }) => `whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium transition ${isActive ? "bg-emerald-100 text-emerald-800" : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-100/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-emerald-800">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-100 text-xl">🌱</span>
          EcoCircle
        </Link>
        <nav className="ml-auto hidden items-center gap-1 xl:flex">
          {links.map(([label, path]) => <NavLink key={path} to={path} className={linkClass}>{label}</NavLink>)}
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-4">
          {loggedIn ? <>
            <Bell key={user?.id} userId={user?.id}/>
            <Link to="/profile" title={user?.name} className="grid h-10 w-10 place-items-center rounded-full bg-emerald-700 font-bold text-white">{user?.name?.[0]?.toUpperCase() || "A"}</Link>
            <button onClick={logout} className="hidden rounded-full border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 sm:block">Logout</button>
          </> : <>
            <Link to="/login" className="rounded-full border border-emerald-200 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">Login</Link>
            <Link to="/signup" className="rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800">Sign Up</Link>
          </>}
        </div>
      </div>
      <div className="overflow-x-auto border-t border-emerald-50 xl:hidden">
        <nav className="mx-auto flex max-w-7xl gap-1 px-4 py-2 sm:px-6">
          {links.map(([label, path]) => <NavLink key={path} to={path} className={linkClass}>{label}</NavLink>)}
          {loggedIn && <button onClick={logout} className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-slate-600 sm:hidden">Logout</button>}
        </nav>
      </div>
    </header>
  );
}
