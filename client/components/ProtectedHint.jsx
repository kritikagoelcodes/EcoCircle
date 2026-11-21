import { Link } from "react-router-dom";
export default function ProtectedHint({ children }) { return <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">{children} <Link className="font-bold underline" to="/login">Login</Link></div>; }
