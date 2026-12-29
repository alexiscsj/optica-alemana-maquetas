// Qué incluye el lente y sus características. Solo muestra los datos que tenga cargados.
import {Glasses,UserRound,Layers,Eye,MoveHorizontal} from 'lucide-react'
import type {P} from './data'
const S={fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round'} as const
const Cristales=()=><svg viewBox="0 0 24 24" {...S}><circle cx="8.5" cy="12" r="6"/><path d="M14.5 6.6a6 6 0 1 1 0 10.8M6 11.5l2.5-2.5"/></svg>
const Estuche=()=><svg viewBox="0 0 24 24" {...S}><rect x="2" y="7" width="20" height="11" rx="5"/><path d="M2 12h20M10.5 12v2h3v-2"/></svg>
const Pano=()=><svg viewBox="0 0 24 24" {...S}><path d="M4 4h16v10l-6 6H4zM20 14h-6v6M7.5 8.500h7M7.500 12h4"/></svg>
export function Detalle({p}:{p:P}){
  const sol=p.t==='Sol',car=[p.genero&&[<UserRound/>,'Género',p.genero],p.material&&[<Layers/>,'Material',p.material],p.flex&&[<MoveHorizontal/>,'Bisagra','Flexible'],p.maxD&&[<Eye/>,'Graduación',`Hasta ${p.maxD} dioptrías`]].filter(Boolean) as [React.ReactNode,string,string][]
  return <div className="det"><h3>Incluye</h3><ul>{([[<Glasses/>,'Marco',''],[<Cristales/>,'Cristales',sol?'De sol':'Se cotizan aparte'],[<Estuche/>,'Estuche',''],[<Pano/>,'Paño','']] as [React.ReactNode,string,string][]).map(x=><li key={x[1]}>{x[0]}<b>{x[1]}</b>{x[2]&&<span>{x[2]}</span>}</li>)}</ul>
    {car.length>0&&<><h3>Características</h3><ul>{car.map(x=><li key={x[1]}>{x[0]}<b>{x[1]}</b><span>{x[2]}</span></li>)}</ul></>}</div>
}
