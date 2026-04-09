import React from "react";

export default function TagInput({ value = [], onChange, placeholder }) {
  const [input, setInput] = React.useState("");
  const add = () => { const v=input.trim(); if(!v) return; onChange([...(value||[]), v]); setInput(""); };
  const remove = (i) => onChange(value.filter((_,idx)=>idx!==i));
  return (
    <div>
      <div className="flex gap-2">
        <input className="flex-1 border rounded h-9 px-2 text-sm" value={input} onChange={e=>setInput(e.target.value)} placeholder={placeholder} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();add();}}} />
        <button onClick={add} className="text-sm px-3 rounded border border-slate-300">Hinzufügen</button>
      </div>
      <div className="flex flex-wrap gap-2 mt-2">
        {(value||[]).map((t,i)=> (
          <span key={i} className="text-xs bg-slate-100 rounded px-2 py-1">
            {t} <button className="ml-1" onClick={()=>remove(i)}>×</button>
          </span>
        ))}
      </div>
    </div>
  );
}