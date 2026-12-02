import {useState,useEffect} from "react";
import {Link} from "react-router-dom";
import api from "../api";

export default function Bell({userId}) {
  const [rows,setRows]=useState([]),[open,setOpen]=useState(false),[failed,setFailed]=useState(false);
  const key="eco:read:"+userId;
  const [read,setRead]=useState(()=>JSON.parse(localStorage.getItem(key)||"[]"));
  useEffect(()=>{
    let active=true;
    async function refresh(){
      try {const {data}=await api.get("/orders");if(active){setRows(data);setFailed(false)}}
      catch {if(active)setFailed(true)}
    }
    refresh();const timer=setInterval(refresh,15000);
    return ()=>{active=false;clearInterval(timer)};
  },[userId]);
  const notes=rows.map(o=>{
    const selling=o.ref===userId;
    const state=o.status==="accepted"&&o.coming?"coming":o.status;
    const message=selling?({requested:o.buyerName+" requested collection",accepted:"You confirmed collection",coming:o.buyerName+" is on the way",completed:"Collection completed",cancelled:"Request cancelled"})[state]:({requested:"Your request was sent",accepted:"The seller confirmed collection",coming:"You told the seller you are on the way",completed:"Your collection is complete",cancelled:"Your request was cancelled"})[state];
    return {id:o.id+":"+state,message,order:o};
  });
  const unread=notes.filter(n=>!read.includes(n.id)).length;
  return <div className="relative"><button aria-label={'Notifications, '+unread+' unread'} aria-expanded={open} onClick={()=>setOpen(!open)} className="rounded-full border px-3 py-2">🔔 {unread||''}</button>{open&&<section className="fixed right-3 top-16 z-50 max-h-96 w-80 max-w-[94vw] overflow-auto rounded-2xl border bg-white p-4 shadow-xl"><h2 className="font-bold">Notifications</h2>{failed&&<p>Updates temporarily unavailable.</p>}{!notes.length&&!failed&&<p>No order updates yet.</p>}{unread>0&&<button className="my-2 text-emerald-700" onClick={()=>{const ids=notes.map(n=>n.id);setRead(ids);localStorage.setItem(key,JSON.stringify(ids))}}>Mark all as read</button>}{notes.map(({id,message,order:o})=><Link key={id} to="/orders" onClick={()=>{const ids=[...new Set([...read,id])];setRead(ids);localStorage.setItem(key,JSON.stringify(ids));setOpen(false)}} className="block border-t py-3 text-sm"><b>{o.name}</b><p>{message}</p><small>{[o.collectionDate,o.timeSlot,o.address].filter(Boolean).join(" · ")}</small></Link>)}</section>}</div>;
}
