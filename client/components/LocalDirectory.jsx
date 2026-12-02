import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { services, localRecyclers } from '../data/localDirectory';
import './LocalDirectory.css';
const pictures={'Plumber':'plumber','Electrician':'electrician','Carpenter':'carpenter','Painter':'painter','AC Repair':'ac-repair','Pest Control':'pest-control'};
const reuseIdeas={
  'Scrap dealers':'Reuse metal and paper for storage, craft projects or a local upcycling activity.',
  'Automotive scrap':'Reuse usable parts for repairs; sell batteries, wheels and metal components separately.',
  'Plastic recycling':'Reuse clean containers for organisers and sell sorted plastic by type for processing.'
};
const recycleActions={
  'Scrap dealers':'Recycle: paper, cardboard, metal and household scrap.',
  'Automotive scrap':'Recycle: batteries, tyres, metal parts and usable spares.',
  'Plastic recycling':'Recycle: clean bottles, containers and sorted plastic.'
};
const imageSets={
  Plumber:['plumber','home-services','ac-repair','carpenter','electrician'],
  Electrician:['electrician','ac-repair','home-services','plumber','painter'],
  Carpenter:['carpenter','home-services','painter','plumber','electrician']
};
const recyclerImages=['recycling','home-services','carpenter','painter','plumber','electrician','ac-repair'];
const serviceImage=(row,index)=>{
  const base=pictures[row.category];
  return imageSets[row.category]?.[index%5]||base;
};
const recyclerImage=(index)=>recyclerImages[index%recyclerImages.length];
const labels={'Plumber':'Plumbers','Electrician':'Electricians','Carpenter':'Carpenters','Painter':'Painters','AC Repair':'AC repairs','Pest Control':'Pest control'};
export default function LocalDirectory({type='recyclers'}) {
 const isService=type==='services'; const local=isService?services:localRecyclers;
 const [query,setQuery]=useState(''),[category,setCategory]=useState('All'),[registered,setRegistered]=useState([]),[status,setStatus]=useState('loading');
 useEffect(()=>{let alive=true;setStatus('loading');setRegistered([]);api.get(isService?'/workers':'/recyclers').then(r=>{if(alive){setRegistered((r.data||[]).map(x=>({id:x._id||x.id,name:x.businessName||x.name,category:isService?(x.service||'Other services'):'Registered recyclers',description:x.description||x.bio||x.materials?.join(', '),location:x.location||'Location not provided',phone:x.phone||'',email:x.email,registered:true,verified:x.verified})));setStatus('ready')}}).catch(()=>{if(alive)setStatus('offline')});return()=>{alive=false}},[isService]);
 const rows=useMemo(()=>[...local,...registered.filter(r=>!local.some(l=>l.name.toLowerCase()===r.name.toLowerCase()))],[local,registered]);
 const categories=['All',...new Set(rows.map(r=>r.category))];
 const shown=rows.filter(r=>(category==='All'||r.category===category)&&`${r.name} ${r.location} ${r.description} ${r.category}`.toLowerCase().includes(query.trim().toLowerCase()));
 const reset=()=>{setQuery('');setCategory('All')};
 return <main className={'local-directory '+(isService?'services-directory':'')}>
 <div className="directory-breadcrumb"><Link to="/explore">Explore</Link><span>/</span>{isService?'Home services':'Waste recyclers'}</div>
 <section className="directory-hero"><div className="directory-hero-copy"><span className="directory-eyebrow">YOUR NEIGHBOURHOOD, CONNECTED</span><div className="directory-location">⌖ Patiala & nearby areas</div><h1>{isService?<>A little help.<br/>A better home.</>:<>Less waste.<br/>More possibility.</>}</h1><p>{isService?'Repair, refresh and care for your space. Find local professionals, explore their specialties and get in touch directly.':'Give your materials a new beginning. Discover local scrap dealers, collection centres and plastic recyclers around Patiala.'}</p><a className="directory-primary" href="#directory-results">{isService?'Find a professional':'Find a recycler'} <span>↗</span></a><div className="directory-hero-stats"><span><strong>{local.length}</strong> local contacts</span><span><strong>{isService?'6':'3'}</strong> {isService?'service categories':'recycling categories'}</span><span>Call & directions</span></div></div><div className="directory-hero-visual"><img src={'/images/'+(isService?'home-services':'recycling')+'.jpg'} alt={isService?'Home care and maintenance':'Colourful bins for sorting recyclable waste'}/><div className="directory-photo-note">{isService?'REPAIR • RESTORE • REUSE':'SMALL ACTIONS. LASTING IMPACT.'}<b>{isService?'Good care goes a long way.':'A cleaner tomorrow starts nearby.'}</b></div></div></section>
 <div className="directory-switch"><Link className={!isService?'selected':''} to="/explore/recyclers">♻ Waste recyclers</Link><Link className={isService?'selected':''} to="/services">⌂ Home services</Link></div>
 {isService&&<section className="service-category-grid" aria-label="Browse service categories">{Object.entries(pictures).map(([name,picture])=><button key={name} className={category===name?'chosen':''} aria-pressed={category===name} onClick={()=>setCategory(category===name?'All':name)}><img loading="lazy" src={'/images/'+picture+'.jpg'} alt=""/><span>{labels[name]}</span><small>5 local contacts ↗</small></button>)}</section>}
 <section id="directory-results" className="directory-results"><div className="directory-title-row"><div><span className="directory-eyebrow">FIND YOUR LOCAL CONNECTION</span><h2>{isService?'Care for every corner.':'Recycling starts here.'}</h2></div><p>{isService?'From quick fixes to fresh starts.':'Choose a local partner for your waste.'}</p></div><div className="directory-search-row"><label className="directory-search"><span aria-hidden="true">⌕</span><input aria-label="Search name, specialty or location" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search name, specialty or locality…"/>{query&&<button aria-label="Clear search" onClick={()=>setQuery('')}>×</button>}</label><label className="directory-select"><span>Category</span><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></label></div>
 {!isService&&<div className="directory-chips">{categories.map(c=><button key={c} aria-pressed={category===c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>}
 <div className="directory-result-meta"><span aria-live="polite"><b>{shown.length}</b> {shown.length===1?'contact':'contacts'} found</span>{(query||category!=='All')&&<button onClick={reset}>Reset filters</button>}<small>Photos illustrate service categories</small></div>
 <div className="directory-cards">{shown.map((r,index)=><article key={r.id} className="directory-card"><div className="directory-card-image"><img loading="lazy" src={'/images/'+(isService?serviceImage(r,index):r.registered?'recycling':recyclerImage(index))+'.jpg'} alt={r.category+' category illustration'}/><span>{r.category}</span></div><div className="directory-card-body"><small className="directory-source">{r.registered?'ECOCIRCLE MEMBER':'LOCAL DIRECTORY'}</small><h3>{r.name}</h3><p className="directory-specialty">{r.description}</p><p className="directory-address"><span aria-hidden="true">⌖</span>{r.location}</p>{!isService&&!r.registered&&<div className="directory-reuse"><b>Recycle</b><span>{recycleActions[r.category]||recycleActions['Scrap dealers']}</span><b>Reuse / sell idea</b><span>{reuseIdeas[r.category]||reuseIdeas['Scrap dealers']}</span></div>}{r.phone?<a className="directory-phone" href={'tel:+91'+r.phone.replace(/\D/g,'')}>+91 {r.phone}</a>:<p className="directory-no-phone">Phone not provided</p>}<div className="directory-card-actions">{r.phone?<a className="directory-call" href={'tel:+91'+r.phone.replace(/\D/g,'')}>Call now ↗</a>:r.website?<a className="directory-call" href={r.website} target="_blank" rel="noreferrer">Website ↗</a>:r.email?<a className="directory-call" href={'mailto:'+r.email}>Email ↗</a>:null}<a className="directory-map" href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(r.name+', '+r.location)} target="_blank" rel="noreferrer">Directions ↗</a></div>{r.registered&&!isService&&<Link className="directory-profile" to={'/recycler/'+r.id}>View EcoCircle profile →</Link>}</div></article>)}</div>
 {!shown.length&&<div className="directory-empty"><h3>No matching contacts</h3><p>Try another locality, name or category.</p><button onClick={reset}>Show all contacts</button></div>}
 <p className="directory-disclaimer">Local contact details are supplied listings, not independently verified. Confirm availability, service area and pricing directly before visiting or arranging work.</p>{status==='offline'&&<p className="directory-status">Local directory available. Community listings could not be loaded right now.</p>}{status==='loading'&&<p className="directory-status">Loading additional community listings…</p>}</section>
 <section className="directory-bottom"><div><h2>{isService?'Make it last a little longer.':'Repair first. Recycle responsibly.'}</h2><p>{isService?'When an item cannot be repaired, find a local recycler for its next chapter.':'Give everyday items another chance with help from a local professional.'}</p></div><Link to={isService?'/explore/recyclers':'/services'}>{isService?'Explore recyclers':'Explore home services'} ↗</Link></section>
 </main>
}
