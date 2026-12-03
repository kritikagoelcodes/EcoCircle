import { useState } from "react";
import { Link } from "react-router-dom";

const entries = [
  ["Pizza box", "Paper", "Food stains change which parts you can recover.", "Tear off the clean lid and flatten it with dry cardboard. Scrape leftovers out of the base and ask your collector whether they accept lightly stained board.", "Putting a box full of cheese and sauce into dry paper can soil the rest of the bundle."],
  ["Cotton shirt", "Textiles", "Check the seams before giving up on the fabric.", "Mend an open seam or replace a missing button. If the fabric is worn through, cut clean cotton panels into washable cleaning cloths. Ask a textile collector about the scraps.", "Donating a damp or unusable shirt shifts the sorting work to someone else and can spoil clean clothes."],
  ["Glass jam jar", "Glass", "An intact jar can serve many times before recycling.", "Wash and dry the jar and lid. Reuse it for buttons or screws. If you have too many, ask a bottle collector whether they accept this colour of container glass and how they want lids sorted.", "Mixing a broken drinking glass or ceramic mug into a jar collection introduces materials that behave differently when melted."],
  ["Courier envelope", "Packaging", "First check whether the layers pull apart.", "Cover the old delivery label and reuse the mailer. When it tears, separate a removable paper sleeve from its plastic liner and ask which streams are accepted.", "Putting a bonded bubble mailer into paper recycling because its outside is brown leaves plastic in the paper stream."],
  ["Plastic takeaway tub", "Plastic", "Look at condition and local acceptance before sorting.", "Empty and rinse the tub, then dry it. Use an intact tub to organise small parts. For recycling, ask if the collector takes rigid tubs and whether the lid goes separately.", "Assuming the triangle guarantees collection can send an unsupported plastic into the wrong batch."],
  ["Paperback and notebook", "Paper", "Used pages and unused pages have different next steps.", "Pass on a readable book. Tear unused notebook pages into a scratch pad. Remove easy-to-separate plastic covers and metal spirals before bundling dry paper.", "Bundling plastic sleeves and laminated covers with loose sheets makes the bundle harder to process."],
  ["Wooden chair", "Furniture", "A loose joint and a cracked frame need different decisions.", "Have a carpenter assess a wobble before offering the chair for reuse. If repair is impractical, ask a furniture salvager about usable hardware and sound panels.", "Listing a cracked chair as ready to use hides a structural defect from the next owner."],
  ["Old phone or charger", "Electronics", "Keep electronics intact for repair or specialist collection.", "If working, back up and erase a phone before passing it on, and remove the SIM and memory card. For failed devices or frayed chargers, arrange an e-waste handoff.", "Putting electronics into mixed dry scrap can send batteries and circuit boards into ordinary sorting equipment."]
];
export default function ReuseGuide(){
  const [query,setQuery]=useState("");
  const matches=entries.filter(([item,material])=>(item+" "+material).toLowerCase().includes(query.trim().toLowerCase()));
  return <main className="mx-auto max-w-4xl px-5 py-10">
    <h1 className="text-4xl font-black text-emerald-900">Reuse & recycling guide</h1>
    <p className="my-4 text-slate-600">What’s in your hand? Choose an item to check its condition, prepare it and find its next use.</p>
    <label className="grid gap-2 font-semibold">Find an item or material<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try pizza, cotton, plastic or phone" className="rounded-xl border bg-white p-3"/></label>
    <div className="my-6 grid gap-3">{matches.map(([name,material,intro,steps,mistake])=><details key={name} className="rounded-2xl border border-emerald-100 bg-white p-5">
      <summary className="cursor-pointer font-bold">{name} <span className="ml-2 text-sm font-normal text-slate-500">{material}</span></summary>
      <p className="mt-4 font-semibold">{intro}</p><h2 className="mt-4 font-bold text-emerald-800">Good practice</h2><p>{steps}</p>
      <h2 className="mt-4 font-bold text-amber-800">Common mistake</h2><p>{mistake}</p>
    </details>)}</div>{!matches.length&&<p>No matching item. <button className="underline" onClick={()=>setQuery("")}>Show all items</button></p>}
    <p className="my-6 text-slate-600">Patiala collectors may accept different materials. Confirm before carrying a batch to the shop.</p><Link className="font-bold text-emerald-800 underline" to="/explore/recyclers">Find a recycler in Patiala →</Link>
  </main>;
}
