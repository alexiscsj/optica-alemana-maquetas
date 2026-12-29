import {useEffect,useRef,useState} from 'react'
import {Q,F,H,PATHS,LS,LB} from './images'
import {by,clp,type P,PR,similares} from './data'
import {Cuidado} from './Cuidado'
import {Probador} from './Probador'
import {Admin} from './Admin'
import {Cart,Nav,Shop,Receta,Hora,Especialistas,Envio,Suc,Foot,Add,Try,Ctl,useCarousel,go} from './ui'

function Bosque(){
  const S=['aviador','redondo','gato','metal','deportivo','cristal'].map(by),c=useCarousel(S.length)
  const W:Record<string,string>={aviador:'Aviador',redondo:'Redondo',gato:'Felino',metal:'Metal',deportivo:'Sport',cristal:'Hexágono'}
  return <div className="m bosque"><div className="hero" {...c.box}><Nav/><div className="car" ref={c.ref} tabIndex={0} role="region" aria-label="Carrusel de lentes">{S.map((p,k)=><div className="sl" key={p.id} aria-hidden={c.i!==k}><div className="word" aria-hidden="true">{W[p.id]}</div><img className="g" src={Q[p.id]} alt={`Lentes ${p.n.toLowerCase()}`}/><div className="cap"><h1>{p.d}</h1><div className="buy"><strong>{clp(p.p)}</strong><Add p={p}/><Try p={p} cls="tr big"/></div></div></div>)}</div>
    <div className="thumbs" role="group" aria-label="Elegir lente">{S.map((p,k)=><button key={p.id} aria-label={p.n} aria-pressed={c.i===k} onClick={()=>c.user(k)}><img src={F[p.id]} alt=""/></button>)}</div><Ctl c={c}/></div>
    <Shop title="Encuentra tu marco"/><Cuidado nota="Gotas y soluciones con los precios de la tienda al 29 de diciembre de 2026. Los accesorios son ejemplos."/><Receta title="Tu receta, sin salir de casa" text="Sube la receta que te dio tu oftalmólogo o tecnólogo médico y compra tus lentes con la graduación correcta."/><Especialistas/><Hora title="Reserva con un especialista" text="Elige sucursal, servicio y profesional. Te mostramos las horas disponibles y te avisamos por correo un día antes."/><Envio title="Despacho a todo Chile"/><Suc title="Cuatro sucursales en el sur"/><Foot/></div>
}
const TINT:Record<string,string>={aviador:'#CFEBDC',redondo:'#FFD8B8',gato:'#F9CBD6',rectangular:'#DDF0A9',deportivo:'#BFE0F4',metal:'#E3DAF6',clasico:'#FFE48F',cristal:'#FFCDBB'}
const FLOOR:Record<string,string>={aviador:'#A9D9C0',redondo:'#FBBE8E',gato:'#F2A9BA',rectangular:'#C3E07A',deportivo:'#97CBE9',metal:'#CBBCEE',clasico:'#FAD257',cristal:'#FBAE95'}
function Vitrina(){
  const S=['gato','aviador','redondo','clasico','deportivo','metal'].map(by),c=useCarousel(S.length)
  const T:Record<string,string>={gato:'Para los que no pasan inadvertidos',aviador:'El clásico que siempre vuelve',redondo:'Carey con carácter',clasico:'Marco grande, sombra de verdad',deportivo:'Listo para salir de la ciudad',metal:'Tan livianos que se olvidan'}
  return <div className="m vitrina"><div className="hero" {...c.box}><Nav/><div className="car" ref={c.ref} tabIndex={0} role="region" aria-label="Carrusel de lentes">{S.map((p,k)=><div className="sl" key={p.id} aria-hidden={c.i!==k} style={{background:`linear-gradient(${TINT[p.id]} 0 66%,${FLOOR[p.id]} 66%)`}}><img className="g" src={Q[p.id]} alt={`Lentes ${p.n.toLowerCase()}`}/><div className="cap"><h1>{T[p.id]}</h1><p>{p.n}. {p.d}.</p><div className="buy"><Add p={p}>Agregar por {clp(p.p)}</Add><Try p={p} cls="tr big"/></div></div></div>)}</div>
    <div className="pills" role="group" aria-label="Elegir lente">{S.map((p,k)=><button key={p.id} aria-pressed={c.i===k} onClick={()=>c.user(k)}><i style={{background:FLOOR[p.id]}}/>{p.id==='metal'?'Metal':p.f}</button>)}</div><Ctl c={c}/></div>
    <section className="sec cats"><div className="w"><button style={{background:'#00683B',color:'#fff'}} onClick={()=>go('lentes')}><h2>Lentes ópticos</h2><p>Con tu receta y el cristal que necesitas</p><img src={Q.redondo} alt=""/></button><button style={{background:'#FFE48F'}} onClick={()=>go('lentes')}><h2>Lentes de sol</h2><p>Con o sin graduación</p><img src={Q.clasico} alt=""/></button></div></section>
    <Shop title="La vitrina" img="q" tints={TINT}/><Cuidado nota="Gotas y soluciones con los precios de la tienda al 29 de diciembre de 2026. Los accesorios son ejemplos."/><Receta title="¿Tienes tu receta a mano?" text="Tómale una foto. Nosotros revisamos los datos antes de fabricar tus lentes."/><Especialistas/><Hora title="Reserva tu hora" text="Evaluación para lentes ópticos, lentes de contacto o control. Te recordamos la hora por correo."/><Envio title="Sigue tus lentes paso a paso"/><Suc title="Visítanos"/><Foot/></div>
}
function Lens({p,ls}:{p:P;ls:string}){
  const box=useRef<HTMLDivElement>(null),im=useRef<SVGImageElement>(null)
  useEffect(()=>{const e=box.current!,h=e.closest('.sl') as HTMLElement;const f=()=>{const a=h.getBoundingClientRect(),b=e.getBoundingClientRect();if(!a.width||!b.width)return;const s=Math.max(a.width/1920,a.height/1080),k=100/b.width,w=1920*s,hh=1080*s
    im.current!.setAttribute('x',String((a.left-b.left+(a.width-w)/2)*k));im.current!.setAttribute('y',String((a.top-b.top+(a.height-hh)/2)*k));im.current!.setAttribute('width',String(w*k));im.current!.setAttribute('height',String(hh*k))}
    const ro=new ResizeObserver(f);ro.observe(h);ro.observe(e);f();return()=>ro.disconnect()},[])
  return <div className="lens" ref={box}><svg viewBox="0 0 100 40" aria-hidden="true"><clipPath id={'cp-'+p.id}>{PATHS[p.id].map((d,i)=><path key={i} d={d}/>)}</clipPath><g clipPath={`url(#cp-${p.id})`}><image ref={im} href={ls} preserveAspectRatio="none"/></g></svg><img src={H[p.id]} alt={`Lentes ${p.n.toLowerCase()}`}/></div>
}
function Horizonte(){
  const S:[P,string,string][]=[[by('rectangular'),'dia','Vuelve a ver el sur con nitidez'],[by('cristal'),'tarde','El atardecer, sin encandilarte'],[by('metal'),'alba','Cada detalle desde la mañana'],[by('aviador'),'verde','Protección para días de lago']],c=useCarousel(S.length)
  return <div className="m horizonte"><div className="hero" {...c.box}><Nav/><div className="car" ref={c.ref} tabIndex={0} role="region" aria-label="Carrusel de lentes">{S.map(([p,l,t],k)=><div className={'sl '+l} key={p.id} aria-hidden={c.i!==k} style={{backgroundImage:`url(${LB[l]})`}}><h1>{t}</h1><Lens p={p} ls={LS[l]}/><div className="cap"><div><b>{p.n}</b><span>{p.t==='Sol'?'Lentes de sol':'Lentes ópticos'}, {clp(p.p)}</span></div><Try p={p} cls="tr big"/><Add p={p}/></div></div>)}</div>
    <div className="dots" role="group" aria-label="Elegir lente">{S.map(([p],k)=><button key={p.id} aria-label={p.n} aria-pressed={c.i===k} onClick={()=>c.user(k)}/>)}</div><Ctl c={c}/></div>
    <section className="quick"><button onClick={()=>go('lentes')}><b>Comprar lentes</b><span>Ópticos y de sol</span></button><button onClick={()=>go('receta')}><b>Subir mi receta</b><span>Con foto o PDF</span></button><button onClick={()=>go('hora')}><b>Reservar hora</b><span>En cuatro sucursales</span></button></section>
    <Shop title="Los más buscados" scroll/><Cuidado nota="Gotas y soluciones con los precios de la tienda al 29 de diciembre de 2026. Los accesorios son ejemplos."/><Especialistas/><Hora title="¿Ves borroso? Reserva un examen" text="Un tecnólogo médico evalúa tu vista y te entrega la receta para tus próximos lentes."/><Receta title="De la receta a tus lentes" text="Completa los datos o sube una foto. Un profesional de la óptica los confirma contigo."/><Envio title="Desde Osorno a todo Chile"/><Suc title="Estamos en el sur"/><Foot/></div>
}
const V=[['bosque','Bosque',Bosque],['vitrina','Vitrina',Vitrina],['horizonte','Horizonte',Horizonte],['administrador','Admin',Admin]] as const
export default function App(){
  const rd=()=>{const h=location.hash.slice(1);return Math.max(0,V.findIndex(v=>v[0]===h))}
  const[v,setV]=useState(rd),[n,setN]=useState(0),[t,setT]=useState('');const tm=useRef(0);const[pv,setP]=useState<{p:P;base:P[];titulo:string}|null>(null)
  useEffect(()=>{const f=()=>{setV(rd());scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
  const add=(p:P)=>{setN(x=>x+1);setT(`${p.n} está en tu carro`);clearTimeout(tm.current);tm.current=window.setTimeout(()=>setT(''),2600)}
  const C=V[v][2]
  return <Cart.Provider value={{n,add,tryOn:(p:P,todos?:boolean)=>setP({p,base:todos?PR:[p,...similares(p)],titulo:todos?'Todos los marcos':'Este modelo y similares'})}}><div className="bar"><span>Maquetas de propuesta</span><div role="group" aria-label="Elegir diseño o administrador">{V.map((x,i)=><button key={x[0]} aria-pressed={v===i} onClick={()=>{location.hash=x[0];setV(i);scrollTo(0,0)}}>{i<3?`${i+1}. `:''}{x[1]}</button>)}</div></div><C key={v}/>{pv&&<div className={'vtw m '+V[v][0]}><Probador {...pv} set={p=>setP({...pv,p})} close={()=>setP(null)}/></div>}<div className={'toast'+(t?' on':'')} role="status">{t}</div></Cart.Provider>
}
