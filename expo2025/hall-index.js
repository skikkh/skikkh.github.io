import {hallVisits} from './hall-visits.js'
export function openHalls(){return hallVisits(new Map([
  ['0',[{code:'E03',load:()=>import('./hall-e03.js')}]],
  ['4',[{code:'C04',load:()=>import('./hall-c04.js')}]],
  ['17',[{code:'C03',load:()=>import('./hall-c03.js')}]],
  ['31',[{code:'C13',load:()=>import('./hall-c13.js')}]],
  ['48',[{code:'P28',load:()=>import('./hall-p28.js')}]]
]))}
