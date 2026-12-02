import { Link } from "react-router-dom";
export default function ExploreCard({ icon, title, description, path, tone }) {
 const tones={green:"bg-emerald-50",orange:"bg-orange-50",purple:"bg-violet-50",blue:"bg-sky-50",yellow:"bg-amber-50",pink:"bg-pink-50"};
 return <Link to={path} className={`group rounded-3xl border border-slate-200 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${tones[tone]||tones.green}`}><div className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-3xl shadow-sm">{icon}</div><h3 className="mt-6 text-xl font-extrabold">{title}</h3><p className="mt-2 min-h-16 text-sm leading-6 text-slate-600">{description}</p><span className="mt-5 inline-block font-bold text-emerald-700 group-hover:translate-x-1">Explore →</span></Link>;
}
