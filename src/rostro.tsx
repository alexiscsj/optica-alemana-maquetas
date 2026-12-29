import {by,type P} from './data'
// Recomendador: guía de estilo por forma de rostro. Orden = prioridad. Se edita aquí.
export type Forma='ovalado'|'redondo'|'cuadrado'|'alargado'|'corazon'|'diamante'
export const FORMAS:{id:Forma;n:string;path:string;why:string;ids:string[]}[]=[
{id:'ovalado',n:'Ovalado',path:'M16 3c6 0 9 5 9 11 0 8-4 15-9 15S7 22 7 14C7 8 10 3 16 3Z',why:'Tus proporciones son parejas y admiten casi todo. Los marcos con líneas rectas suman contraste.',ids:['rectangular','aviador','clasico','gato']},
{id:'redondo',n:'Redondo',path:'M16 5c7 0 11 5 11 11s-4 11-11 11S5 22 5 16 9 5 16 5Z',why:'Los marcos con ángulos definen y alargan un rostro de líneas suaves.',ids:['rectangular','clasico','cristal','gato']},
{id:'cuadrado',n:'Cuadrado',path:'M9 5h14c2 0 3 1 3 3v11c0 5-3 8-6 8h-8c-3 0-6-3-6-8V8c0-2 1-3 3-3Z',why:'Las curvas suavizan una mandíbula marcada.',ids:['redondo','metal','aviador']},
{id:'alargado',n:'Alargado',path:'M16 2c5 0 7 4 7 9v10c0 5-3 9-7 9s-7-4-7-9V11c0-5 2-9 7-9Z',why:'Los marcos altos y con presencia acortan visualmente el rostro.',ids:['clasico','aviador','redondo']},
{id:'corazon',n:'Corazón',path:'M9 4h14c3 0 4 3 4 6 0 8-7 19-11 19S5 18 5 10c0-3 1-6 4-6Z',why:'Los marcos livianos o que se abren hacia abajo equilibran una frente más ancha.',ids:['aviador','metal','redondo']},
{id:'diamante',n:'Diamante',path:'M16 3c3 0 5 3 7 6 2 2 4 4 4 6 0 5-7 14-11 14S5 20 5 15c0-2 2-4 4-6 2-3 4-6 7-6Z',why:'Destacar la línea de las cejas o usar curvas equilibra los pómulos.',ids:['gato','redondo','metal']}]
// un modelo nuevo se recomienda si comparte forma con los marcos sugeridos
export const vaCon=(R:{ids:string[]}|undefined,p:P)=>!!R&&(R.ids.includes(p.id)||!!p.nuevo&&R.ids.some(i=>by(i).f===p.f))
export const forma=(f:string)=>FORMAS.find(x=>x.id===f)
