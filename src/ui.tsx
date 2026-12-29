import {Cristal,TIPOS,useCristal,cotizar} from './cristal'
import {createContext,useContext,useEffect,useMemo,useRef,useState,type ReactNode} from 'react'
import {ShoppingBag,Search,User,Menu,X,ChevronLeft,ChevronRight,Pause,Play,Upload,Check,MapPin,Phone,Clock,Package,Truck,FlaskConical,Home,Plus,ScanFace,Calculator} from 'lucide-react'
import {Q,F} from './images'
import {PR,SUC,clp,type P} from './data'
import {LOCALES,SERVICIOS,PROFESIONALES,quien,servicios,horas,key,rutOk} from './agenda'
export const Cart=createContext<{n:number;add:(p:P)=>void;tryOn:(p:P,todos?:boolean)=>void}>({n:0,add:()=>{},tryOn:()=>{}})
export const go=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})

export function useCarousel(len:number){
  const ref=useRef<HTMLDivElement>(null),[i,setI]=useState(0),[play,setPlay]=useState(()=>!matchMedia('(prefers-reduced-motion:reduce)').matches),cur=useRef(0),hold=useRef(false)
  const to=(k:number)=>{const e=ref.current;if(!e)return;k=(k+len)%len;const far=Math.abs(k-cur.current)>1;e.scrollTo({left:k*e.clientWidth,behavior:far||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
  useEffect(()=>{const e=ref.current!;const f=()=>{const k=Math.round(e.scrollLeft/e.clientWidth);if(k!==cur.current){cur.current=k;setI(k)}};e.addEventListener('scroll',f,{passive:true})
    const ro=new ResizeObserver(()=>{e.scrollTo({left:cur.current*e.clientWidth,behavior:'auto'})});ro.observe(e);return()=>{e.removeEventListener('scroll',f);ro.disconnect()}},[])
  useEffect(()=>{if(!play)return;const t=setInterval(()=>{if(!hold.current&&!document.hidden)to(cur.current+1)},6000);return()=>clearInterval(t)},[play])
  const user=(k:number)=>{setPlay(false);to(k)}
  const box={onMouseEnter:()=>{hold.current=true},onMouseLeave:()=>{hold.current=false},onTouchStart:()=>setPlay(false),onKeyDown:(e:React.KeyboardEvent)=>{if(e.key==='ArrowRight'){e.preventDefault();user(cur.current+1)}if(e.key==='ArrowLeft'){e.preventDefault();user(cur.current-1)}}}
  return{ref,i,play,setPlay,user,box}
}
export const Ctl=({c}:{c:ReturnType<typeof useCarousel>})=><div className="ctl"><button aria-label="Lente anterior" onClick={()=>c.user(c.i-1)}><ChevronLeft/></button><button aria-label="Lente siguiente" onClick={()=>c.user(c.i+1)}><ChevronRight/></button><button aria-label={c.play?'Pausar carrusel':'Reanudar carrusel'} onClick={()=>c.setPlay(!c.play)}>{c.play?<Pause/>:<Play/>}</button></div>

export function Nav({cls=''}:{cls?:string}){
  const {n}=useContext(Cart),[o,setO]=useState(false)
  const L:[string,string][]=[['Lentes ópticos','lentes'],['Lentes de sol','lentes'],['Gotas y accesorios','cuidado'],['Mi receta','receta'],['Reservar hora','hora'],['Sucursales','sucursales']]
  return <header className={'nav '+cls}><a className="logo" href="#" onClick={e=>{e.preventDefault();scrollTo({top:0,behavior:'smooth'})}} aria-label="Óptica Alemana, inicio"><small>Óptica</small><b>Alemana</b></a>
    <nav className={o?'open':''}>{L.map(([a,b])=><button key={a} onClick={()=>{setO(false);go(b)}}>{a}</button>)}</nav>
    <div className="ico"><button aria-label="Buscar" onClick={()=>go('lentes')}><Search/></button><button className="hide" aria-label="Mi cuenta"><User/></button><button aria-label={`Carro de compra, ${n} productos`} className="bag"><ShoppingBag/>{n>0&&<i>{n}</i>}</button><button className="burger" aria-label={o?'Cerrar menú':'Abrir menú'} aria-expanded={o} onClick={()=>setO(!o)}>{o?<X/>:<Menu/>}</button></div></header>
}
export const Add=({p,children='Agregar al carro'}:{p:P;children?:ReactNode})=>{const{add}=useContext(Cart);return <button className="btn" onClick={()=>add(p)}>{children}</button>}

export const Try=({p,cls='tr'}:{p:P;cls?:string})=>{const{tryOn}=useContext(Cart);return <button className={cls} onClick={()=>tryOn(p)} aria-label={`Probar ${p.n} con realidad aumentada`}><ScanFace/>Pruébatelos</button>}
const FONDO=['#DCE8A8','#C9E4F2','#FFE0A3','#E3D5F2']
export function Shop({title,img='f',tints,scroll}:{title:string;img?:'f'|'q';tints?:Record<string,string>;scroll?:boolean}){
  const[t,setT]=useState('Todos'),{add,tryOn}=useContext(Cart);const L=PR.filter(p=>t==='Todos'||(t==='De sol'?p.t==='Sol':p.t==='Óptico'))
  return <section id="lentes" className="sec shop"><div className="w"><div className="head"><h2>{title}</h2><div className="chips" role="group" aria-label="Filtrar lentes">{['Todos','Ópticos','De sol'].map(x=><button key={x} aria-pressed={t===x} onClick={()=>setT(x)}>{x}</button>)}</div></div>
    <button className="guia" onClick={()=>tryOn(PR[0],true)}><ScanFace/><span><b>¿Qué marco va con tu rostro?</b> Descúbrelo con la cámara, una foto o eligiendo tu tipo de rostro.</span></button>
    <div className={scroll?'rail':'grid'}>{L.map(p=><article key={p.id} className={'card '+p.id+(p.nuevo?' nuevo':'')}><div className="pic" style={tints?{background:tints[p.id]||FONDO[PR.indexOf(p)%FONDO.length]}:undefined}><img src={(img==='f'?F:Q)[p.id]} alt={`Lentes ${p.n.toLowerCase()}`} loading="lazy"/></div><div className="info"><h3>{p.n}</h3><p>{p.t==='Sol'?'Lentes de sol':'Lentes ópticos'}</p><div className="row"><strong>{clp(p.p)}</strong><button className="plus" aria-label={`Agregar ${p.n} al carro`} onClick={()=>add(p)}><Plus/></button></div><Try p={p}/></div></article>)}</div>
    <p className="note">Lentes y precios de ejemplo.</p></div></section>
}
export function Receta({title,text}:{title:string;text:string}){
  const[f,setF]=useState('');const k=useCristal(),c=k.tipo,{add}=useContext(Cart),[mk,setMk]=useState(PR[0].id),[ver,setVer]=useState(false),[cop,setCop]=useState(''),caja=useRef<HTMLDivElement>(null)
  const M=PR.find(p=>p.id===mk),q=cotizar(k,M),val=(v:number|null)=>v===null?'Por confirmar':v===0?'Incluido':clp(v)
  const copiar=async()=>{const t=['Cotización Óptica Alemana',...q.items.map(i=>`${i[0]}: ${val(i[1])}`),`${q.falta?'Total desde':'Total'}: ${clp(q.total)}`,'Valor referencial, sujeto a revisión de la receta.'].join('\n');try{await navigator.clipboard.writeText(t);setCop('Copiada')}catch{setCop('No se pudo copiar')}setTimeout(()=>setCop(''),2500)}
  return <section id="receta" className="sec receta"><div className="w two"><div className="txt"><h2>{title}</h2><p>{text}</p><ol><li><b>Elige tu marco</b><span>Óptico o de sol, con tu graduación.</span></li><li><b>Sube la receta</b><span>Una foto o un PDF bastan.</span></li><li><b>La revisamos</b><span>Un profesional confirma los datos antes de fabricar.</span></li><li><b>Recibe tus lentes</b><span>En tu casa o en la sucursal.</span></li></ol></div>
  <form className="rx" onSubmit={e=>e.preventDefault()}><h3>Mi receta</h3><label className="drop"><Upload/><span>{f||'Subir foto o PDF de la receta'}</span><input type="file" id="rx-file" accept="image/*,.pdf" onChange={e=>setF(e.target.files?.[0]?.name||'')}/></label>
  <div className="tb"><span/><b>Esfera</b><b>Cilindro</b><b>Eje</b>{[['Derecho','-1.25','-0.50','90'],['Izquierdo','-1.00','-0.75','85']].map(r=>[<em key={r[0]}>{r[0]}</em>,...r.slice(1).map((v,i)=><input key={r[0]+i} id={`rx-${r[0]}-${i}`} aria-label={`Ojo ${r[0].toLowerCase()}, ${['esfera','cilindro','eje'][i]}`} defaultValue={v} inputMode="text"/>)])}</div>
  <div className="dp"><label>Distancia pupilar (mm)<input id="rx-dp" defaultValue="63" inputMode="decimal"/></label>{c!=='Monofocal'&&<label>Adición<input id="rx-add" defaultValue="+2.00"/></label>}</div>
  <fieldset className="cr"><legend>Tipo de cristal</legend>{TIPOS.map(([n,d])=><button type="button" key={n} className="co" aria-pressed={c===n} onClick={()=>k.setTipo(n)}><b>{n}</b><small>{d}</small></button>)}</fieldset><Cristal k={k}/>
  <label className="mrc">Marco<select id="rx-marco" value={mk} onChange={e=>setMk(e.target.value)}>{PR.map(p=><option key={p.id} value={p.id}>{p.n}, {clp(p.p)}</option>)}<option value="">Ya tengo mi marco</option></select></label>
  {!ver&&<button className="btn" type="button" onClick={()=>{setVer(true);setTimeout(()=>{caja.current?.focus({preventScroll:true});caja.current?.scrollIntoView({block:'nearest',behavior:'smooth'})},30)}}><Calculator/>Cotizar con estas opciones</button>}
  {ver&&<div className="cot" ref={caja} tabIndex={-1} role="region" aria-label="Tu cotización"><h4>Tu cotización</h4><dl>{q.items.map(i=><div key={i[0]}><dt>{i[0]}</dt><dd>{val(i[1])}</dd></div>)}<div className="tot" aria-live="polite"><dt>{q.falta?'Total desde':'Total'}</dt><dd>{clp(q.total)}</dd></div></dl>
    <p>{q.falta?'El grosor se suma cuando revisemos tu receta. ':''}Valor referencial por el par de cristales. Lo confirmamos antes de fabricar.</p>
    <button className="btn" type="button" onClick={()=>add({id:'receta',sku:'',n:'Tu pedido con receta',t:'Óptico',d:'',p:q.total,f:''})}>Agregar al carro</button><div className="sec2"><button type="button" onClick={copiar}>{cop||'Copiar cotización'}</button><button type="button" onClick={()=>go('lentes')}>Ver marcos</button></div></div>}<p className="note">La disponibilidad depende de tu receta y del laboratorio. Si algo no es compatible, te proponemos una alternativa antes de fabricar. Precios y datos de ejemplo: la maqueta no guarda ni envía información.</p></form></div></section>
}
type Sel={l:string;s:string;pr:string;p:string;t:{d:Date;h:string;p:string}[]}
export function Hora({title,text}:{title:string;text:string}){
  const[st,setSt]=useState(0),[x,setX]=useState<Sel>({l:'',s:'',pr:'',p:'',t:[]}),[w,setW]=useState(0),[day,setDay]=useState(''),[f,setF]=useState({rut:'',nom:'',mail:'',fono:''}),[err,setErr]=useState(''),[ok,setOk]=useState(false)
  const top=useRef<HTMLDivElement>(null),loc=LOCALES.find(a=>a.id===x.l),sv=SERVICIOS.find(a=>a.id===x.s),pros=x.l&&x.s?quien(x.l,x.s):[],pr=sv?.precios.find(a=>a.id===x.pr)
  const cand=x.p==='any'?pros:pros.filter(p=>p.id===x.p)
  const wk=useMemo(()=>{const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-(a.getDay()+6)%7+w*7);return Array.from({length:7},(_,i)=>{const d=new Date(a);d.setDate(a.getDate()+i);return d})},[w])
  const slots=(d:Date)=>{const m=new Map<string,string>();cand.forEach(p=>horas(p,d).forEach(h=>{if(!m.has(h))m.set(h,p.id)}));return[...m].sort((a,b)=>+a[0].replace(':','')-+b[0].replace(':',''))}
  const to=(n:number)=>{setSt(n);setErr('');requestAnimationFrame(()=>{const b=top.current!.getBoundingClientRect();if(b.top<48||b.top>innerHeight*.7)top.current!.scrollIntoView({block:'start'});top.current!.querySelector<HTMLElement>('.stp.on .q')?.focus({preventScroll:true})})}
  const first=()=>{for(let k=0;k<6;k++){const a=new Date();a.setHours(0,0,0,0);a.setDate(a.getDate()-(a.getDay()+6)%7+k*7);for(let i=0;i<7;i++){const d=new Date(a);d.setDate(a.getDate()+i);if(slots(d).length)return{k,d}}}return null}
  const enter=()=>{const r=first();if(r){setW(r.k);setDay(key(r.d))}}
  useEffect(()=>{if(st===3&&!x.t.length)enter()},[st,x.p])
  const cur=wk.find(d=>key(d)===day),fd=(d:Date)=>d.toLocaleDateString('es-CL',{weekday:'long',day:'numeric',month:'long'})
  const pick=(h:string,p:string)=>{const d=cur!;const has=x.t.some(a=>key(a.d)===day&&a.h===h);let t=has?x.t.filter(a=>!(key(a.d)===day&&a.h===h)):[...x.t,{d,h,p}];if(t.length>sv!.bloques)t=t.slice(-sv!.bloques);t.sort((a,b)=>+a.d-+b.d||+a.h.replace(':','')-+b.h.replace(':',''));setX({...x,t})}
  const val=[loc&&`${loc.n}, ${loc.a}`,sv&&sv.n+(pr&&sv.precios.length>1?`, ${pr.n}`:''),x.p==='any'?'Cualquier profesional disponible':PROFESIONALES.find(a=>a.id===x.p)?.n,x.t.length===sv?.bloques&&x.t.length?x.t.map(a=>`${fd(a.d)}, ${a.h}`).join(' y '):'','']
  const can=[!!x.l,!!x.s&&!!x.pr,!!x.p,!!sv&&x.t.length===sv.bloques,true][st]
  const T=['Sucursal','Servicio','Profesional','Día y hora','Tus datos'],cost=(v:number)=>v?clp(v):'Sin costo'
  const send=()=>{if(!rutOk(f.rut))return setErr('Revisa el RUT: el dígito verificador no coincide.');if(!f.nom.trim())return setErr('Escribe tu nombre.');if(!/^\S+@\S+\.\S+$/.test(f.mail))return setErr('Revisa el correo: ahí llega el recordatorio.');if(f.fono.replace(/\D/g,'').length<9)return setErr('Escribe un teléfono de 9 dígitos.');setErr('');setOk(true)}
  const Opt=({on,f,a,b,c}:{on:boolean;f:()=>void;a:string;b?:string;c?:string})=><button type="button" className="opt" aria-pressed={on} onClick={f}><span><b>{a}</b>{b&&<small>{b}</small>}</span>{c&&<em>{c}</em>}</button>
  const body=[
    ()=><div className="sel"><label htmlFor="bk-l">Elige una sucursal</label><select id="bk-l" value={x.l} onChange={e=>setX({l:e.target.value,s:'',pr:'',p:'',t:[]})}><option value="" disabled>Seleccionar</option>{LOCALES.map(a=><option key={a.id} value={a.id}>{a.n}, {a.a}</option>)}</select></div>,
    ()=><><div className="opts">{servicios(x.l).map(a=><Opt key={a.id} on={x.s===a.id} a={a.n} b={(a.bloques>1?`${a.bloques} bloques de ${a.min} minutos`:`${a.min} minutos`)} c={a.precios.length>1?`Desde ${clp(Math.min(...a.precios.map(q=>q.v)))}`:cost(a.precios[0].v)} f={()=>setX({...x,s:a.id,pr:a.precios.length>1?'':a.precios[0].id,p:'',t:[]})}/>)}</div>
      {sv?.d&&<p className="tip">{sv.d}</p>}{sv&&sv.precios.length>1&&<fieldset><legend>¿Cómo te atiendes?</legend>{sv.precios.map(q=><button type="button" key={q.id} aria-pressed={x.pr===q.id} onClick={()=>setX({...x,pr:q.id})}>{q.n}, {clp(q.v)}</button>)}</fieldset>}</>,
    ()=><div className="opts">{pros.length>1&&<Opt on={x.p==='any'} a="Cualquier profesional disponible" b="Muestra más horas" f={()=>setX({...x,p:'any',t:[]})}/>}{pros.map(a=><Opt key={a.id} on={x.p===a.id} a={a.n} b={a.r} f={()=>setX({...x,p:a.id,t:[]})}/>)}</div>,
    ()=><><div className="wk"><button type="button" aria-label="Semana anterior" disabled={!w} onClick={()=>{setW(w-1);setDay('')}}><ChevronLeft/></button><b>{wk[0].toLocaleDateString('es-CL',{day:'numeric',month:'long'})} al {wk[6].toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric'})}</b><button type="button" aria-label="Semana siguiente" disabled={w>5} onClick={()=>{setW(w+1);setDay('')}}><ChevronRight/></button></div>
      <div className="days">{wk.map(d=><button type="button" key={key(d)} disabled={!slots(d).length} aria-pressed={day===key(d)} aria-label={fd(d)} onClick={()=>setDay(key(d))}><span>{d.toLocaleDateString('es-CL',{weekday:'short'}).replace('.','')}</span><b>{d.getDate()}</b></button>)}</div>
      {sv!.bloques>1&&<p className="tip">Elige {sv!.bloques} bloques. Llevas {x.t.length} de {sv!.bloques}.</p>}
      {cur&&slots(cur).length?<div className="hrs">{slots(cur).map(([h,p])=><button type="button" key={h} aria-pressed={x.t.some(a=>key(a.d)===day&&a.h===h)} onClick={()=>pick(h,p)}>{h}</button>)}</div>:<p className="tip">Elige un día disponible para ver las horas.</p>}
      {x.t.length>0&&<p className="res" aria-live="polite">{x.t.map(a=>`${fd(a.d)}, ${a.h}`).join(' y ')}</p>}</>,
    ()=><div className="fm">{([['rut','RUT','12.345.678-5','text','off'],['nom','Nombre completo','','text','name'],['mail','Correo','nombre@correo.cl','email','email'],['fono','Teléfono','9 1234 5678','tel','tel']] as const).map(([k,l,ph,t,ac])=><label key={k} htmlFor={'bk-'+k}>{l}<input id={'bk-'+k} type={t} autoComplete={ac} placeholder={ph} value={f[k]} onChange={e=>{setF({...f,[k]:e.target.value});setErr('')}}/></label>)}{err&&<p className="err" role="alert">{err}</p>}</div>]
  return <section id="hora" className="sec hora"><div className="w two"><div className="txt"><h2>{title}</h2><p>{text}</p></div><div className="bk" ref={top}>{ok?<div className="done" role="status"><span><Check/></span><h3>Hora reservada</h3><p>{sv!.n}</p><p>{val[3]}</p><p>{x.p==='any'?PROFESIONALES.find(a=>a.id===x.t[0].p)!.n:val[2]}</p><p>{loc!.n}, {loc!.a}</p><p><b>{cost(pr!.v)}</b></p><p className="note">En el sitio real llega un correo de confirmación y un recordatorio 24 horas antes. Esta maqueta no guarda ni envía datos.</p><button className="btn" onClick={()=>{setOk(false);setX({l:'',s:'',pr:'',p:'',t:[]});setW(0);to(0)}}>Reservar otra hora</button></div>:<ol className="stps">{T.map((n,i)=><li key={n} className={'stp'+(i===st?' on':i<st?' ok':'')}><div className="sh"><i>{i<st?<Check/>:i+1}</i><div><b className="q" tabIndex={-1}>{n}</b>{i<st&&<span>{val[i]}</span>}</div>{i<st&&<button type="button" aria-label={`Cambiar ${n.toLowerCase()}`} onClick={()=>to(i)}>Cambiar</button>}</div>
    {i===st&&<div className="sb">{body[i]()}<div className="nx">{st>0&&<button type="button" className="bck" onClick={()=>to(st-1)}>Volver</button>}<button type="button" className="btn" disabled={!can} onClick={()=>st===4?send():to(st+1)}>{st===4?`Reservar, ${pr?cost(pr.v).toLowerCase():''}`:'Continuar'}</button></div></div>}</li>)}</ol>}
    {!ok&&<p className="note">Horas disponibles de ejemplo.</p>}</div></div></section>
}
export function Especialistas(){
  const E:[string,string,string[]][]=[['Contactólogos','Adaptan tus lentes de contacto para que veas bien y los uses con comodidad y seguridad.',['Primera adaptación','Renovación','Control']],['Tecnólogos médicos en oftalmología','Realizan un examen visual completo y te entregan la receta para tus lentes ópticos.',['Evaluación visual','Receta de lentes ópticos']]]
  return <section id="especialistas" className="sec esp"><div className="w"><div className="head"><h2>Especialistas que cuidan tu vista</h2><p>Óptica Alemana atiende en el sur de Chile desde 1965. Detrás de cada lente hay un profesional.</p></div><div className="eg">{E.map(([a,b,c])=><article key={a}><h3>{a}</h3><p>{b}</p><ul>{c.map(x=><li key={x}><Check/>{x}</li>)}</ul><button className="btn" onClick={()=>go('hora')}>Reservar con un especialista</button></article>)}</div></div></section>
}
export function Envio({title}:{title:string}){
  const S:[ReactNode,string,string][]=[[<Package/>,'Pago recibido','lunes'],[<Check/>,'Receta aprobada','martes'],[<FlaskConical/>,'En laboratorio','miércoles'],[<Truck/>,'En camino','hoy'],[<Home/>,'Entregado','']]
  return <section className="sec envio"><div className="w"><div className="head"><h2>{title}</h2><p>Sigue tu pedido desde tu cuenta, o retíralo gratis en una sucursal.</p></div><ol className="trk">{S.map((x,i)=><li key={i} className={i<3?'done':i===3?'now':''}><span>{x[0]}</span><b>{x[1]}</b><small>{x[2]||'próximo paso'}</small></li>)}</ol><p className="note">Pedido de ejemplo.</p></div></section>
}
export function Suc({title}:{title:string}){return <section id="sucursales" className="sec suc"><div className="w"><h2>{title}</h2><div className="sg">{SUC.map(x=><article key={x.c}><h3>{x.c}</h3><p><MapPin/>{x.a}</p><p><Phone/>{x.t}</p><p><Clock/>{x.h}</p></article>)}</div></div></section>}
export const Foot=()=><footer className="foot"><div className="w"><div className="logo"><small>Óptica</small><b>Alemana</b></div><div><b>Tienda</b><button onClick={()=>go('lentes')}>Lentes ópticos</button><button onClick={()=>go('lentes')}>Lentes de sol</button><button onClick={()=>go('cuidado')}>Gotas y accesorios</button><button onClick={()=>go('receta')}>Mi receta</button></div><div><b>Atención</b><button onClick={()=>go('hora')}>Reservar hora</button><button onClick={()=>go('sucursales')}>Sucursales</button></div><div><b>Compra segura</b><span>Webpay, débito y crédito</span><span>Despacho a todo Chile</span></div></div></footer>
