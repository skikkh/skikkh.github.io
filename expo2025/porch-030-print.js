import {record} from './ext-l-ink.js'
// Kaze-43。通路から見た左と右を保つため、負のZ側に印刷面の表を向ける。
// 案内板と紙の図は共通の ext-common-l-print.js。双子の棟 L82 と同じ版を使う。
import {windFoodSheet} from './wind-food-print.js'
import {pen,allGenderGuide,arenaClosed} from './ext-common-l-print.js'

export const toiletGuide=f=>allGenderGuide(pen(f.c))
function render(k){
 const a=document.createElement('canvas')
 if(k>.25)k*=1.75
 a.width=1024*k;a.height=1920*k
 const c=record(a,a.getContext('2d',{alpha:false}))
 c.scale(k,k)
 const p=pen(c)
 p.box(0,0,1024,1920,'#322e30')
 p.at(7,12,540,1694,540,1694,()=>allGenderGuide(p))
 p.at(562,12,453,343,764,540,()=>arenaClosed(p))
 return a
}
export function westPorchPrint(meshes,light,frame,venue){
 windFoodSheet(meshes,light,frame,venue,'アリーナ西のオールジェンダートイレとイベントの紙',1024,1920,render,[
   [21.49,20.868,.66,2.612,7,12,540,1694,-.073],
   [18.809,18.489,1.37,1.612,562,12,453,343,.018]
 ],true,-5.39)
}
