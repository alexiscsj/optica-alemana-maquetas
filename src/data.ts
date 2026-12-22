export type P={id:string;n:string;t:'Óptico'|'Sol';d:string;p:number;f:string}
export const PR:P[]=[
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
export const clp=(n:number)=>'$'+n.toString().replace(/\B(?=(\d{3})+$)/g,'.')
export const SUC=[
{c:'Osorno',s:'Casa matriz',a:'Eleuterio Ramírez 870',t:'642 232938',h:'Lunes a viernes 9:00 a 18:00, sábado 10:00 a 13:00'},
{c:'Puerto Montt',s:'Contactología',a:'Benavente 405, oficina 401',t:'652 295880',h:'Lunes a viernes 9:00 a 18:00'},
{c:'Valdivia',s:'Sucursal',a:'Chacabuco 278, local 3',t:'632 217535',h:'Lunes a viernes 9:00 a 18:00, sábado 10:00 a 13:00'},
{c:'Purranque',s:'Sucursal',a:'Tomás Burgos 326',t:'642 350204',h:'Lunes a viernes 9:00 a 18:00, sábado 10:00 a 13:00'},
]
