// Agenda guiada por datos: agregar servicios, profesionales o sucursales no requiere tocar la pantalla.
export type Precio={id:string;n:string;v:number}
export type Servicio={id:string;n:string;min:number;bloques:number;d?:string;precios:Precio[]}
export type Profesional={id:string;n:string;r:string;atiende:Record<string,string[]>;dias:number[]}  // sucursal -> servicios
const U=(v:number):Precio[]=>[{id:'u',n:'Valor',v}]
export const LOCALES=[{id:'osorno',n:'Osorno',a:'Eleuterio Ramírez 870'},{id:'pmontt',n:'Puerto Montt',a:'Benavente 405, oficina 401'},{id:'valdivia',n:'Valdivia',a:'Chacabuco 278, local 3'},{id:'purranque',n:'Purranque',a:'Tomás Burgos 326'}]
export const SERVICIOS:Servicio[]=[
{id:'nuevo',n:'Paciente nuevo lentes de contacto',min:30,bloques:2,d:'La atención usa dos bloques de 30 minutos por separado. El pago incluye ambos.',precios:U(10000)},
{id:'renovacion',n:'Renovación de lentes de contacto (usuario)',min:30,bloques:1,precios:U(10000)},
{id:'evaluacion',n:'Evaluación visual, receta lentes ópticos (tecnólogo médico)',min:30,bloques:1,precios:[{id:'fonasa',n:'Fonasa',v:6480},{id:'particular',n:'Particular',v:15000}]},
{id:'control',n:'Control',min:30,bloques:1,precios:U(0)},
]
const C=['nuevo','renovacion','control']
export const PROFESIONALES:Profesional[]=[
{id:'tm1',n:'Tecnólogo médico 1',r:'Profesional de ejemplo',atiende:{osorno:['evaluacion']},dias:[2,4]},
{id:'c1',n:'Contactólogo 1',r:'Profesional de ejemplo',atiende:{osorno:C},dias:[1,2,3,4,5]},
{id:'c2',n:'Contactólogo 2',r:'Profesional de ejemplo',atiende:{osorno:C,pmontt:C},dias:[1,3,5]},
{id:'tm2',n:'Tecnólogo médico 2',r:'Profesional de ejemplo',atiende:{pmontt:['evaluacion','control']},dias:[1,3,4]},
{id:'c3',n:'Contactólogo 3',r:'Profesional de ejemplo',atiende:{valdivia:C,purranque:C},dias:[1,2,4]},
{id:'tm3',n:'Tecnólogo médico 3',r:'Profesional de ejemplo',atiende:{valdivia:['evaluacion'],purranque:['evaluacion']},dias:[2,3,5]},
]
export const quien=(l:string,s:string)=>PROFESIONALES.filter(p=>p.atiende[l]?.includes(s))
export const servicios=(l:string)=>SERVICIOS.filter(s=>quien(l,s.id).length)
export const key=(d:Date)=>`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`
const H=['9:30','10:00','10:30','11:00','11:30','12:00','12:30','13:00','15:00','15:30','16:00','16:30','17:00']
export function horas(p:Profesional,d:Date){const h=new Date();h.setHours(0,0,0,0);if(d<=h||!p.dias.includes(d.getDay())||['12-25','1-1'].includes(`${d.getMonth()+1}-${d.getDate()}`))return[]
  let x=0;for(const c of p.id+key(d))x=(x*31+c.charCodeAt(0))>>>0;return H.filter((_,i)=>((x>>i)&1)||i===4)}
export function rutOk(v:string){const r=v.replace(/[.\s-]/g,'').toUpperCase();if(!/^\d{7,8}[\dK]$/.test(r))return false;let s=0,m=2;for(let i=r.length-2;i>=0;i--){s+=+r[i]*m;m=m===7?2:m+1}const d=11-s%11;return r.slice(-1)===(d===11?'0':d===10?'K':String(d))}
