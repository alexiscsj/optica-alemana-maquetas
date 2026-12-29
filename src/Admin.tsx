// Administrador de ejemplo: reconoce un modelo por su SKU, escrito, leído con lector de código de barras o tomado del nombre de las fotos.
import {useContext,useEffect,useRef,useState} from 'react'
import {ScanBarcode,ImageUp,Check,X,Copy} from 'lucide-react'
import {F} from './images'
import {PR,CU,clp} from './data'
import {Cart} from './ui'
import {Dibujo} from './Cuidado'
import {Detalle} from './Detalle'
const VISTA=['Frente','Ángulo','Lado'],FORMAS=['Rectangular','Cuadrado','Redondo','Aviador','Ojo de gato','Hexagonal','Deportivo']
export const limpiar=(s:string)=>s.trim().toUpperCase().replace(/\s+/g,'')
// 1267237-1_loquesea.jpg -> SKU 1267237, vista 1 (1 frente, 2 ángulo, 3 lado)
export const deNombre=(f:string)=>{const m=f.match(/^(.+?)-([123])(?=[_. -])[^/]*\.(?:jpe?g|png|webp)$/i);return m?{sku:limpiar(m[1]),vista:+m[2]-1}:null}
const buscar=(s:string)=>[...PR,...CU].find(p=>p.sku===limpiar(s))
type Grupo={sku:string;fotos:(string|undefined)[]}
export function Admin(){
  const{tryOn}=useContext(Cart),[q,setQ]=useState(''),[sku,setSku]=useState(''),[gr,setGr]=useState<Grupo[]>([]),[malos,setMalos]=useState<string[]>([]),[cop,setCop]=useState(''),caja=useRef<HTMLInputElement>(null),urls=useRef<string[]>([])
  const[n,setN]=useState({nombre:'',tipo:'Óptico',forma:'Rectangular',precio:'',ancho:'140',desc:'',genero:'Unisex',material:'',flex:'No',max:''})
  const p=sku?buscar(sku):undefined,fotos=gr.find(g=>g.sku===sku)?.fotos
  useEffect(()=>()=>urls.current.forEach(u=>URL.revokeObjectURL(u)),[])
  const ver=(s:string)=>{setSku(limpiar(s));setQ(limpiar(s));setCop('')}
  const subir=(l:FileList|null)=>{if(!l?.length)return;const m=new Map(gr.map(g=>[g.sku,[...g.fotos]])),mal:string[]=[];for(const f of l){const d=deNombre(f.name);if(!d){mal.push(f.name);continue}const u=URL.createObjectURL(f);urls.current.push(u);const a=m.get(d.sku)||[];a[d.vista]=u;m.set(d.sku,a)}const g=[...m].map(([sku,fotos])=>({sku,fotos}));setGr(g);setMalos(mal);if(g[0])ver(g[g.length-1].sku)}
  const linea=[sku,n.nombre,n.tipo,n.forma,n.precio.replace(/\D/g,''),n.ancho,n.desc,n.genero,n.material,n.flex,n.max].map(x=>x.replace(/[;\n]/g,',')).join(';')
  const copiar=async()=>{try{await navigator.clipboard.writeText(linea);setCop('Copiada')}catch{setCop('No se pudo copiar')}}
  const campo=(k:keyof typeof n,t:string,mode?:'numeric')=><label>{t}<input id={'ad-'+k} value={n[k]} inputMode={mode} onChange={e=>setN({...n,[k]:e.target.value})}/></label>
  return <main className="m administrador"><div className="w">
    <h1>Productos</h1><p className="lead">Escribe o escanea un SKU para reconocer el modelo. También puedes subir las fotos: el SKU se lee del nombre del archivo.</p>
    <div className="ent"><form onSubmit={e=>{e.preventDefault();if(q.trim())ver(q);caja.current?.select()}}><label htmlFor="ad-sku">SKU o código de barras</label><div className="bus"><ScanBarcode/><input id="ad-sku" ref={caja} value={q} autoComplete="off" placeholder="1267237" onChange={e=>setQ(e.target.value)}/><button className="btn">Reconocer</button></div></form>
      <label className="drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();subir(e.dataTransfer.files)}}><ImageUp/><span>Subir fotos<small>1267237-1.jpg frente, -2 ángulo, -3 lado</small></span><input id="ad-fotos" type="file" multiple accept="image/*" onChange={e=>{subir(e.target.files);e.target.value=''}}/></label></div>
    {malos.length>0&&<p className="mal" role="alert">Sin SKU en el nombre: {malos.join(', ')}. Usa el formato SKU-1.jpg.</p>}
    {gr.length>1&&<div className="chips" role="group" aria-label="SKU encontrados en las fotos">{gr.map(g=><button key={g.sku} aria-pressed={g.sku===sku} onClick={()=>ver(g.sku)}>{g.sku}, {buscar(g.sku)?'en catálogo':'nuevo'}</button>)}</div>}
    {sku&&<section className="res2" aria-live="polite">{p?<><div className="pic">{F[p.id]?<img src={F[p.id]} alt=""/>:<Dibujo p={p}/>}</div><div><p className="ok"><Check/>Modelo reconocido</p><h2>{p.n}</h2><p>{p.d}</p><dl><div><dt>SKU</dt><dd>{p.sku}</dd></div><div><dt>Tipo</dt><dd>{p.t}</dd></div><div><dt>{p.f?'Forma':'Contenido'}</dt><dd>{p.f||p.cont||'Sin dato'}</dd></div><div><dt>Precio</dt><dd>{clp(p.p)}</dd></div></dl>{p.f&&<><Detalle p={p}/><button className="btn" onClick={()=>tryOn(p)}>Ver en el probador</button></>}</div></>
      :<><div><p className="no"><X/>El SKU {sku} no está en el catálogo</p><h2>Agregar modelo</h2><div className="cam">{campo('nombre','Nombre')}{campo('precio','Precio','numeric')}<label>Tipo<select id="ad-tipo" value={n.tipo} onChange={e=>setN({...n,tipo:e.target.value})}><option>Óptico</option><option>Sol</option></select></label><label>Forma<select id="ad-forma" value={n.forma} onChange={e=>setN({...n,forma:e.target.value})}>{FORMAS.map(x=><option key={x}>{x}</option>)}</select></label>{campo('ancho','Ancho del marco (mm)','numeric')}{campo('desc','Descripción')}<label>Género<select id="ad-genero" value={n.genero} onChange={e=>setN({...n,genero:e.target.value})}>{['Unisex','Mujer','Hombre','Infantil'].map(x=><option key={x}>{x}</option>)}</select></label>{campo('material','Material')}<label>Bisagra flexible<select id="ad-flex" value={n.flex} onChange={e=>setN({...n,flex:e.target.value})}><option>No</option><option>Sí</option></select></label>{campo('max','Máximo de dioptrías','numeric')}</div><button className="btn" type="button" disabled={!n.nombre||!n.precio} onClick={copiar}><Copy/>{cop||'Copiar para lista.csv'}</button></div></>}
      {fotos&&<div className="fts">{VISTA.map((t,i)=><figure key={t}>{fotos[i]?<img src={fotos[i]} alt={`${t} de ${sku}`}/>:<span>Falta</span>}<figcaption>{t}</figcaption></figure>)}</div>}</section>}
    <h2 className="lst">Catálogo</h2><div className="tw"><table><thead><tr><th>SKU</th><th>Modelo</th><th>Tipo</th><th>Forma o contenido</th><th>Precio</th></tr></thead><tbody>{[...PR,...CU].map(x=><tr key={x.id} aria-selected={x.sku===sku}><td><button onClick={()=>{ver(x.sku);scrollTo({top:0,behavior:'smooth'})}}>{x.sku}</button></td><td>{x.n}</td><td>{x.t}</td><td>{x.f||x.cont}</td><td>{clp(x.p)}</td></tr>)}</tbody></table></div>
    <p className="note">Administrador de ejemplo. No pide clave, no guarda cambios y las fotos no salen de tu equipo. Los SKU que empiezan con OA, WEB o ACC son ficticios.</p></div></main>
}
