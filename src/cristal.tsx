// Opciones de cristal para la receta. En el sitio real la óptica las activa, ordena y les pone precio desde el panel.
import {useState} from 'react'
export const TIPOS=[['Monofocal','Una sola distancia: lejos o cerca'],['Bifocal','Lejos y cerca, con línea visible'],['Progresivo','Lejos, media distancia y cerca, sin línea'],['Ocupacional','Cerca y media distancia, para escritorio']]
export const TRAT=[['Antirreflejo','Menos reflejos en el cristal'],['Filtro de luz azul','Para uso de pantallas'],['Protección UV','Filtra los rayos ultravioleta'],['Antirrayas','Capa más resistente al roce'],['Repelente','Al agua, la grasa y el polvo'],['Antiempañante','Al entrar a un lugar cálido']]
const G=['Gris','#4b5054'],C=['Café','#6b4527'],V=['Verde','#46543f']
export const LUZ:{n:string;d:string;c:string[][];e?:string[][]}[]=[{n:'Transparente',d:'Claro siempre',c:[]},{n:'Fotocromático',d:'Se oscurece con el sol',c:[G,C,V],e:[['Zafiro','#2f5b9c'],['Amatista','#6d4a8f'],['Ámbar','#b8742a'],['Esmeralda','#1f7a5c'],['Rubí','#a03345']]},{n:'Polarizado',d:'De sol, reduce el encandilamiento',c:[G,C,V]},{n:'Color fijo',d:'De sol, siempre oscuro',c:[G,C,V]}]
export const GROSOR=[['Recomiéndenme','La óptica elige según tu receta'],['Estándar 1.50','Para graduaciones bajas'],['Policarbonato 1.59','Resistente a golpes'],['Delgado 1.60','Graduación media'],['Extra delgado 1.67','Graduación alta'],['Ultra delgado 1.74','Graduación muy alta']]
export function useCristal(){const[tipo,setTipo]=useState('Monofocal'),[tr,setTr]=useState<string[]>(['Antirreflejo']),[luz,setLuz]=useState('Transparente'),[col,setCol]=useState('Gris'),[gr,setGr]=useState('Recomiéndenme');return{tipo,setTipo,tr,setTr,luz,setLuz,col,setCol,gr,setGr}}
type K=ReturnType<typeof useCristal>
const Op=({n,d,on,f,multi}:{n:string;d:string;on:boolean;f:()=>void;multi?:boolean})=><button type="button" className={multi?'co mu':'co'} aria-pressed={on} onClick={f}><b>{n}</b><small>{d}</small></button>
export function Cristal({k}:{k:K}){const L=LUZ.find(x=>x.n===k.luz)!,all=[...L.c,...(L.e||[])],hex=all.find(x=>x[0]===k.col)?.[1]
  const sw=(l:string[][])=>l.map(([n,h])=><button type="button" key={n} className="sw" aria-pressed={k.col===n} onClick={()=>k.setCol(n)}><i style={{background:h}}/>{n}</button>)
  const res=[k.tipo,...k.tr,k.luz==='Transparente'?'transparente':`${k.luz} ${k.col}`,k.gr==='Recomiéndenme'?'grosor por recomendar':k.gr].map((x,i)=>i?x.replace('UV','\u0001').toLowerCase().replace('\u0001','UV'):x).join(', ')
  return <><fieldset className="cr"><legend>Tratamientos <em>Puedes elegir varios</em></legend>{TRAT.map(([n,d])=><Op key={n} n={n} d={d} multi on={k.tr.includes(n)} f={()=>k.setTr(k.tr.includes(n)?k.tr.filter(x=>x!==n):TRAT.map(x=>x[0]).filter(x=>x===n||k.tr.includes(x)))}/>)}</fieldset>
    <fieldset className="cr"><legend>Cristal según la luz</legend>{LUZ.map(x=><Op key={x.n} n={x.n} d={x.d} on={k.luz===x.n} f={()=>{k.setLuz(x.n);if(x.c.length&&![...x.c,...(x.e||[])].some(c=>c[0]===k.col))k.setCol('Gris')}}/>)}</fieldset>
    {all.length>0&&<div className="cl"><div className="pvw" aria-hidden="true"><span><i style={{background:hex,opacity:k.luz==='Fotocromático'?.07:.88}}/>Interior</span><span><i style={{background:hex,opacity:.88}}/>Al sol</span></div><div role="group" aria-label={`Color del ${k.luz.toLowerCase()}`}><p>{L.e?'Colores clásicos':'Color'}</p><div className="sws">{sw(L.c)}</div>{L.e&&<><p>Colores de estilo</p><div className="sws">{sw(L.e)}</div></>}</div></div>}
    <fieldset className="cr"><legend>Material y grosor</legend>{GROSOR.map(([n,d])=><Op key={n} n={n} d={d} on={k.gr===n} f={()=>k.setGr(n)}/>)}</fieldset>
    <p className="rs" aria-live="polite"><b>Tu cristal</b>{res}.</p></>
}
