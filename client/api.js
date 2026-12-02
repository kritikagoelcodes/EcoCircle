async function request(method,path,body,options={}) {
 const query=new URLSearchParams(Object.entries(options.params||{}).filter(([,v])=>v!==undefined));
 const url='/api'+path+(query.size?'?'+query:'');
 const res=await fetch(url,{method,headers:body instanceof FormData?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)});
 const raw=await res.text();let data;try{data=raw?JSON.parse(raw):{}}catch{data={message:raw||'Server returned an invalid response'};}if(!res.ok){const e=new Error(data.message||'Request failed');e.response={status:res.status,data};throw e;}return {data};
}
const api={get:(p,o)=>request('GET',p,undefined,o),post:(p,b)=>request('POST',p,b),patch:(p,b)=>request('PATCH',p,b),put:(p,b)=>request('PUT',p,b),delete:p=>request('DELETE',p)};
export default api;
export const errMsg=(e,f='Something went wrong')=>e?.response?.data?.message||e.message||f;
export const getUser=()=>{try{return JSON.parse(localStorage.getItem('ecocircle_user')||'null')}catch{return null}};
export const isLoggedIn=()=>!!getUser();
export const isAdmin=()=>getUser()?.accountType==='admin';
