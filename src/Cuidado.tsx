// Gotas, soluciones para lentes de contacto y accesorios. Comparte carro con los lentes, pero no usa probador ni receta.
import {useContext,useState} from 'react'
import {Plus,Search} from 'lucide-react'
import {CU,clp,type P} from './data'
import {Cart} from './ui'
export const GRUPOS:[string,string][]=[['Gotas','Gotas y párpados'],['Soluciones','Soluciones'],['Accesorios','Accesorios']]
// Dibujo neutro, sin marca, para los productos que aún no tienen foto
const que=(p:P)=>{const n=`${p.id} ${p.n} ${p.cont||''}`.toLowerCase();return/toallit|sprainer/.test(n)?'caja':/monodosis/.test(n)?'monodosis':/portalentes/.test(n)?'porta':/pa[ñn]o/.test(n)?'pano':/cord[oó]n/.test(n)?'cordon':/spray/.test(n)?'spray':/kit|destornillador/.test(n)?'kit':p.t==='Gotas'?'gotas':p.t==='Accesorios'?'estuche':'botella'}
const V='#00683B',O='#003E25',L='#C9F24A',B='#fff',T='#BFE3D0'
const D:Record<string,(alto:number)=>React.ReactNode>={
  gotas:()=><><path d="M54 14h12l4 22H50z" fill={V}/><path d="M42 44q0-8 8-8h20q8 0 8 8v56q0 8-8 8H50q-8 0-8-8z" fill={B}/><path d="M42 58h36v30H42z" fill={T}/><path d="M60 63q8 10 8 14a8 8 0 0 1-16 0q0-4 8-14z" fill={V}/></>,
  botella:h=><g transform={`translate(60 110) scale(${h}) translate(-60 -110)`}><path d="M50 8h20v14H50z" fill={V}/><path d="M52 22h16v8H52z" fill={O}/><path d="M34 46q0-16 16-16h20q16 0 16 16v54q0 10-10 10H44q-10 0-10-10z" fill={B}/><path d="M34 56h52v34H34z" fill={V}/><circle cx="60" cy="73" r="11" fill="none" stroke={L} strokeWidth="3"/><path d="M53 73a7 7 0 0 1 7-7" fill="none" stroke={B} strokeWidth="2.5" strokeLinecap="round"/></g>,
  caja:()=><><path d="M26 34l44-10v78l-44 8z" fill={B}/><path d="M70 24l24 12v62l-24 4z" fill={T}/><path d="M26 60l44-8v24l-44 8z" fill={V}/><path d="M36 72q12-10 24-4" fill="none" stroke={L} strokeWidth="3" strokeLinecap="round"/></>,
  monodosis:()=><>{[0,1,2,3].map(i=><g key={i} transform={`translate(${20+i*21} 22)`}><path d="M5 0h8v12H5z" fill={V}/><path d="M0 18q0-6 6-6h6q6 0 6 6v44q0 4-4 4H4q-4 0-4-4z" fill={B}/><path d="M0 40h18v22q0 4-4 4H4q-4 0-4-4z" fill={T}/></g>)}<path d="M20 92h81v6H20z" fill={O}/></>,
  estuche:()=><><path d="M12 62q0-26 26-26h44q26 0 26 26z" fill={V}/><path d="M12 65h96v8q0 21-26 21H38q-26 0-26-21z" fill={O}/><rect x="53" y="57" width="14" height="15" rx="3" fill={L}/></>,
  pano:()=><><path d="M22 34l62-8 12 62-62 10z" fill={T}/><path d="M34 26l60 6-6 60-60-6z" fill={V}/><path d="M42 36l42 4-4 42-42-4z" fill="none" stroke={L} strokeWidth="2" strokeDasharray="5 4"/></>,
  cordon:()=><><path d="M20 42C6 104 114 104 100 42" fill="none" stroke={V} strokeWidth="6" strokeLinecap="round"/><path d="M20 44V26M100 44V26" stroke={O} strokeWidth="9" strokeLinecap="round"/><rect x="52" y="80" width="16" height="16" rx="5" fill={L}/></>,
  spray:()=><><path d="M46 14h24q6 0 6 6v8H46z" fill={V}/><path d="M36 17h10v7H36z" fill={O}/><path d="M50 28h20v10H50z" fill={O}/><rect x="42" y="38" width="36" height="72" rx="9" fill={B}/><path d="M42 58h36v30H42z" fill={T}/><g fill={V}><circle cx="26" cy="15" r="2.5"/><circle cx="18" cy="21" r="2.5"/><circle cx="27" cy="26" r="2.5"/></g></>,
  porta:()=><><path d="M46 56h28v12H46z" fill={O}/><circle cx="33" cy="62" r="24" fill={B}/><circle cx="87" cy="62" r="24" fill={V}/><text x="33" y="70" textAnchor="middle" fontSize="22" fontWeight="700" fill={V}>I</text><text x="87" y="70" textAnchor="middle" fontSize="22" fontWeight="700" fill={B}>D</text></>,
  kit:()=><><g transform="rotate(45 60 60)"><rect x="50" y="8" width="20" height="50" rx="8" fill={V}/><path d="M57 58h6v44l-3 6-3-6z" fill={O}/><path d="M55 16v34M65 16v34" stroke={L} strokeWidth="2"/></g><g fill={O}><circle cx="30" cy="34" r="6"/><circle cx="92" cy="94" r="6"/></g><path d="M26 34h8M88 94h8" stroke={B} strokeWidth="2"/></>,
}
export function Dibujo({p}:{p:P}){const ml=parseInt(p.cont||'')||200,alto=ml<=60?.68:ml<=150?.8:ml<=260?.9:1;return <svg className="dib" viewBox="0 0 120 120" aria-hidden="true">{D[que(p)](alto)}</svg>}
export const Foto=({p}:{p:P})=>p.img?<img src={p.img} alt={`${p.n} ${p.cont||''}`.trim()} loading="lazy"/>:<Dibujo p={p}/>
const plano=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const TOPE=8
export function Cuidado({title='Cuidado y accesorios',nota}:{title?:string;nota?:string}){
  const[g,setG]=useState('Todos'),[q,setQ]=useState(''),[todo,setTodo]=useState(false),{add}=useContext(Cart)
  if(!CU.length)return null
  const hay=GRUPOS.filter(x=>CU.some(p=>p.t===x[0])),b=plano(q.trim())
  // Sin filtro se alternan los grupos, para que se vea que hay de todo; lo agotado va al final
  const orden=[...CU].sort((a,z)=>+!!a.agotado-+!!z.agotado),por=GRUPOS.map(x=>orden.filter(p=>p.t===x[0])),mezcla=Array.from({length:orden.length},(_,i)=>por.map(l=>l[i])).flat().filter(Boolean).sort((a,z)=>+!!a.agotado-+!!z.agotado)
  const L=(g==='Todos'?mezcla:orden.filter(p=>p.t===g)).filter(p=>!b||plano(`${p.n} ${p.cont||''} ${p.sku}`).includes(b)),M=todo||b?L:L.slice(0,TOPE)
  return <section id="cuidado" className="sec cuidado"><div className="w"><div className="head"><div><h2>{title}</h2><p>Gotas, soluciones para lentes de contacto y todo para guardar y limpiar tus lentes.</p></div><label className="bq"><Search/><input type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar producto" aria-label="Buscar en cuidado y accesorios"/></label></div>
    <div className="chips" role="group" aria-label="Filtrar productos">{[['Todos','Todos'],...hay].map(([k,t])=><button key={k} aria-pressed={g===k} onClick={()=>{setG(k);setTodo(false)}}>{t}</button>)}</div>
    <div className="cg">{M.map(p=><article key={p.id} className={p.agotado?'ago':''}><div className="cp"><Foto p={p}/></div><h3>{p.url?<a href={p.url}>{p.n}</a>:p.n}</h3><p>{p.cont||'\u00a0'}</p><div className="row"><strong>{clp(p.p)}</strong>{p.agotado?<span>Agotado</span>:<button className="plus" aria-label={`Agregar ${p.n} ${p.cont||''} al carro`} onClick={()=>add(p)}><Plus/></button>}</div></article>)}</div>
    <p role="status" className="cv0">{L.length?'':'No encontramos ese producto. Prueba con otra palabra o consúltanos en la sucursal.'}</p>
    {L.length>M.length&&<button className="mas" onClick={()=>setTodo(true)}>Ver los {L.length} productos</button>}
    <p className="note">Antes de cambiar de gotas o de solución, consulta a tu contactólogo.{nota&&` ${nota}`}</p></div></section>
}
