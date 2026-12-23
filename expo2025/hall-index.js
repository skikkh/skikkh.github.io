import {hallVisits} from './hall-visits.js'
export function openHalls(){return hallVisits(new Map([
  ['0',[{code:'E03',load:()=>import('./hall-e03.js')}]],
  ['1',[{code:'B1-1',load:()=>import('./saigon-visit.js')}]],
  ['3',[{code:'B3-0',load:()=>import('./market-west-visit.js')}]],
  ['4',[{code:'C04',load:()=>import('./hall-c04.js')}]],
  ['17',[{code:'C03',load:()=>import('./hall-c03.js')}]],
  ['25',[{code:'L05',load:()=>import('./hall-l05.js')}]],
  ['29',[{code:'W02',load:()=>import('./hall-w02.js')},{code:'W03',load:()=>import('./hall-w03.js')}]],
  ['30',[{code:'W04',load:()=>import('./hall-w04.js')}]],
  ['31',[{code:'C13',load:()=>import('./hall-c13.js')}]],
  ['34',[{code:'W06',load:()=>import('./hall-w06.js')}]],
  ['46',[{code:'E05',load:()=>import('./hall-e05.js')},{code:'E06',load:()=>import('./hall-e06.js')},{code:'B46-12',load:()=>import('./daimaru-gate.js')}]],
  ['48',[{code:'P28',load:()=>import('./hall-p28.js')}]],
  ['49',[{code:'X01',load:()=>import('./hall-x01.js')}]],
  ['50',[{code:'B50-0',load:()=>import('./hall-x08-forest.js')}]],
  ['53',[{code:'X03',load:()=>import('./hall-x03.js')}]],
  ['60',[{code:'X04',load:()=>import('./hall-x04.js')}]],
  ['61',[{code:'B61-0',load:()=>import('./water-east-visit.js')}]],
  ['66',[{code:'X07',load:()=>import('./hall-x07.js')},{code:'X08',load:()=>import('./hall-x08.js')}]],
  ['68',[{code:'X06',load:()=>import('./hall-x06.js')}]],
  ['69',[{code:'S20',load:()=>import('./hall-s20.js')}]],
  ['88',[{code:'X05',load:()=>import('./hall-x05.js')}]]
]))}
