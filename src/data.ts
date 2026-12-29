import {F,Q} from './images'
export type P={id:string;n:string;t:'Óptico'|'Sol';d:string;p:number;f:string;nuevo?:boolean}
// modelos agregados con `npm run lente`: cada archivo de src/modelos entra solo al catálogo
const NUEVOS=Object.values(import.meta.glob<P&{frente:string;angulo:string}>('./modelos/*.json',{eager:true,import:'default'})).map(({id,n,t,d,p,f,frente,angulo})=>{F[id]=frente;Q[id]=angulo;return{id,n,t,d,p,f,nuevo:true}})
export const PR:P[]=[...NUEVOS,
{id:'aviador',n:'Aviador',t:'Sol',d:'Metal dorado con cristal verde degradé',p:89990,f:'Aviador'},
{id:'redondo',n:'Redondo carey',t:'Óptico',d:'Acetato carey, liviano y de aire clásico',p:64990,f:'Redondo'},
{id:'gato',n:'Ojo de gato',t:'Sol',d:'Acetato burdeo con cristal rosado',p:79990,f:'Ojo de gato'},
{id:'rectangular',n:'Rectangular verde',t:'Óptico',d:'Acetato verde bosque para todos los días',p:59990,f:'Rectangular'},
{id:'deportivo',n:'Deportivo',t:'Sol',d:'Marco envolvente con cristal espejado',p:94990,f:'Deportivo'},
{id:'metal',n:'Redondo metal',t:'Óptico',d:'Aro fino plateado con terminales carey',p:69990,f:'Redondo'},
{id:'clasico',n:'Cuadrado negro',t:'Sol',d:'Marco grueso con cristal gris',p:74990,f:'Cuadrado'},
{id:'cristal',n:'Hexagonal claro',t:'Sol',d:'Acetato rosa claro con cristal ámbar',p:72990,f:'Hexagonal'},
]
export const by=(i:string)=>PR.find(p=>p.id===i)!
// similares: misma forma, luego familia de formas y tipo
const FAM:Record<string,string>={Rectangular:'recto',Cuadrado:'recto',Hexagonal:'recto',Redondo:'curvo',Aviador:'curvo'}
export const similares=(p:P,n=3)=>PR.filter(x=>x.id!==p.id).map(x=>[(x.f===p.f?4:FAM[x.f]&&FAM[x.f]===FAM[p.f]?2:0)+(x.t===p.t?1:0),x] as const).sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>x[1])
export const clp=(n:number)=>'$'+n.toString().replace(/\B(?=(\d{3})+$)/g,'.')
export const SUC=[
{c:'Osorno',s:'Casa matriz',a:'Eleuterio Ramírez 870',t:'642 232938',h:'Lunes a viernes 9:00 a 18:00, sábado 10:00 a 13:00'},
{c:'Puerto Montt',s:'Contactología',a:'Benavente 405, oficina 401',t:'652 295880',h:'Lunes a viernes 9:00 a 18:00'},
{c:'Valdivia',s:'Sucursal',a:'Chacabuco 278, local 3',t:'632 217535',h:'Lunes a viernes 9:00 a 18:00, sábado 10:00 a 13:00'},
{c:'Purranque',s:'Sucursal',a:'Tomás Burgos 326',t:'642 350204',h:'Lunes a viernes 9:00 a 18:00, sábado 10:00 a 13:00'},
]
