import {F,Q} from './images'
import CUIDADO from './cuidado.json'
export type P={id:string;sku:string;n:string;t:'Óptico'|'Sol'|'Gotas'|'Soluciones'|'Accesorios';cont?:string;img?:string;url?:string;agotado?:boolean;d:string;p:number;f:string;nuevo?:boolean;genero?:string;material?:string;flex?:boolean;maxD?:number}
// modelos agregados con `npm run lente`: cada archivo de src/modelos entra solo al catálogo
const NUEVOS=Object.values(import.meta.glob<P&{frente:string;angulo:string}>('./modelos/*.json',{eager:true,import:'default'})).map(({id,frente,angulo,sku,n,t,d,p,f,genero,material,flex,maxD})=>{F[id]=frente;Q[id]=angulo;return{id,sku,n,t,d,p,f,genero,material,flex,maxD,nuevo:true}})
export const PR:P[]=[...NUEVOS,
{id:'aviador',sku:'OA-1001',n:'Aviador',t:'Sol',d:'Metal dorado con cristal verde degradé',p:89990,f:'Aviador',genero:'Unisex',material:'Metal'},
{id:'redondo',sku:'OA-1002',n:'Redondo carey',t:'Óptico',d:'Acetato carey, liviano y de aire clásico',p:64990,f:'Redondo',genero:'Unisex',material:'Acetato',flex:true,maxD:6},
{id:'gato',sku:'OA-1003',n:'Ojo de gato',t:'Sol',d:'Acetato burdeo con cristal rosado',p:79990,f:'Ojo de gato',genero:'Mujer',material:'Acetato'},
{id:'rectangular',sku:'OA-1004',n:'Rectangular verde',t:'Óptico',d:'Acetato verde bosque para todos los días',p:59990,f:'Rectangular',genero:'Unisex',material:'Acetato',flex:true,maxD:6},
{id:'deportivo',sku:'OA-1005',n:'Deportivo',t:'Sol',d:'Marco envolvente con cristal espejado',p:94990,f:'Deportivo',genero:'Unisex',material:'Policarbonato'},
{id:'metal',sku:'OA-1006',n:'Redondo metal',t:'Óptico',d:'Aro fino plateado con terminales carey',p:69990,f:'Redondo',genero:'Unisex',material:'Metal',flex:true,maxD:4},
{id:'clasico',sku:'OA-1007',n:'Cuadrado negro',t:'Sol',d:'Marco grueso con cristal gris',p:74990,f:'Cuadrado',genero:'Unisex',material:'Acetato'},
{id:'cristal',sku:'OA-1008',n:'Hexagonal claro',t:'Sol',d:'Acetato rosa claro con cristal ámbar',p:72990,f:'Hexagonal',genero:'Unisex',material:'Acetato'},
]
// gotas, soluciones y accesorios: src/cuidado.json
export const CU:P[]=CUIDADO.map(x=>({id:x.id,sku:x.sku,n:x.nombre,t:x.tipo as P['t'],d:x.contenido,p:x.precio,f:'',cont:x.contenido,agotado:x.agotado}))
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
