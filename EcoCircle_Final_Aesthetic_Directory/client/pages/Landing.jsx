import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import api from '../api';
import PostCard from '../components/PostCard';
export default function Landing(){
 const [posts,setPosts]=useState([]);
 useEffect(()=>{api.get('/posts').then(r=>setPosts(r.data.slice(0,2))).catch(()=>{})},[]);
 return <main>
  <section className="bg-gradient-to-br from-emerald-100 via-white to-lime-50 px-6 py-20">
   <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
    <div><p className="text-sm font-bold tracking-[.18em] text-emerald-700">A CLEANER COMMUNITY STARTS HERE</p>
     <h1 className="mt-6 text-6xl font-black leading-tight text-emerald-950 sm:text-7xl">A second life.<br/><span className="text-emerald-600">A better tomorrow.</span></h1>
     <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">Connect with recyclers, share ideas and discover what your community can create from something old.</p>
     <div className="mt-9 flex flex-wrap gap-3"><Link to="/dashboard" className="rounded-full bg-emerald-700 px-7 py-3 font-bold text-white">My dashboard →</Link><Link to="/explore" className="rounded-full border border-emerald-200 bg-white px-7 py-3 font-bold text-emerald-800">Explore EcoCircle</Link></div>
    </div>
    <div className="relative mx-auto grid h-72 w-72 place-items-center rounded-full bg-emerald-200/50 text-9xl ring-8 ring-white sm:h-96 sm:w-96">🌍<span className="absolute -bottom-4 rounded-2xl bg-white px-6 py-4 text-sm font-bold text-emerald-800 shadow-sm">Small actions. Shared progress.</span></div>
   </div>
  </section>
  <section className="mx-auto grid max-w-7xl gap-4 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
   {[["♻️","Recycle","Find a verified recycler and request a pickup.","/recycle"],["🛠️","Rebuild","Discover upcycled products from your community.","/marketplace"],["🤝","Connect","Share your progress and learn from others.","/community"],["🌱","Grow","Make small sustainable habits part of every day.","/explore/challenges"]].map(([icon,title,desc,path])=><Link key={title} to={path} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1"><span className="text-3xl">{icon}</span><h2 className="mt-4 text-xl font-bold">{title} →</h2><p className="mt-2 text-sm leading-6 text-slate-500">{desc}</p></Link>)}
  </section>
  <section className="mx-auto max-w-7xl px-6 py-8"><div className="mb-6 flex flex-wrap items-center justify-between gap-4"><h2 className="text-3xl font-black">From our community</h2><Link to="/community" className="font-bold text-emerald-700">View all →</Link></div><div className="grid gap-6 md:grid-cols-2">{posts.map(p=><PostCard key={p.id} post={p} onDelete={id=>setPosts(rows=>rows.filter(r=>r.id!==id))}/>)}{!posts.length&&<p className="rounded-3xl border border-dashed p-8 text-slate-500">Your community starts with you. Share the first eco action.</p>}</div></section>
  <section className="mx-6 my-16 rounded-3xl bg-emerald-100 px-8 py-12"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8"><div><h2 className="text-3xl font-black">Every small action adds up.</h2><p className="mt-3 text-slate-600">See your completed pickups, posts and estimated environmental impact.</p></div><Link to="/impact" className="rounded-full bg-emerald-800 px-6 py-3 font-bold text-white">Track my impact →</Link></div></section>
 </main>
}
