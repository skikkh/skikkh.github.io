import {clumpTrees,clumpSeed,clumpBlocked} from './woods-clump.js'
import {rowTrees,rowSeed,rowBlocked} from './woods-row.js'
import {rampBed,rampBlocked} from './woods-ramp.js'
import {innerBlocked,innerSeed,innerTrees} from './woods-copse.js'
import {entrySeed,entryTrees,entryBed,entryBlocked} from './woods-entry.js'
import {endSeed,endTrees,endBed,endBlocked} from './jordan-end.js'
import {gardenSeed,gardenTrees,gardenBed,gardenBlocked} from './jordan-verge.js'
import {approachBed,approachTrees,approachBlocked} from './peru-grove.js'
// 公式Hikari-18の2・3と06OC95893A。上部の接続、葉の向きと本数、低木の内部は描画近似。
// park-plants の節を使い、高さは1/32m。植込み内の足元（座標は会場のm）。
export const peruStems=[
 [118.035,-83.677,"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",4325],
 [116.01,-83.08,"//8AAAAcAAAAAAYAEgABAAEIADQAAgD/DQAiAAMAAA8AIAAEAAAQAhkABQD/GQYSAAYAAB4GDAAHAAAhCAsACAAALwYDqAgAACYLBgAKAPosEAOwBwD7JQsDwwYA/hsGDAANAO0mBQO/DQD9IQYHAA8A+CgGA7kPAPorCAOxDQD6IAoDxAUA/RQICgATAP0WCggAFAD9GA0HABUA/RsTA70VAP8fEAPDFAD9HAsDvxMA9xsPA74FAAAnAAO+BAD/Fv0QABsAAB36DAAcAAIm9QO+HAACI/oIAB4AByv1A7IeAAMq/QO0GwD8H/oFACEA9ST4A8UDAP4O/QsAIwD9FPcHACQA/BjyA7gkAP0b9QO9IwD8EPsHACcA9xT2A6gnAPgY9wO5AgACCgAWACoABQ0AFAArAAkSABAALAALFP8LAC0AERv/BwAuABYjAAPJLgAWHvkDwi0AEBb6A7YsAAkUAAsAMgALG/8FADMACyD3A8UyAAkbAAYANQAJI/oDySsABhv9A74qAAMU/AUAOAACGfUDuwIAAgkCKQA6AAULAyEAOwAGDwMfADwAChMDGQA9AAsVBBUAPgAOFwUQAD8ADhoGDgBAABEeBgkAQQASJAYFAEIAFCkLA7dBABMkCgPEQAAWIgsDyEAADxwGCQBGABEfCwPERgAOKgUDtj8AExoLA7w+AAwXAw4ASgAMHQMJAEsACCr8A7RLAA4k+wPFSgAQKgADtT0ADBQDDABPABQdAwgAUAAXHwUDxFAAFyYDA79QABkfAAPETwATFggDtzwACBMFEABVAAkbBwwAVgAJHQkJAFcACyERA8ZXAAogCgcAWQAOJg0DwFkACyYRA79WAAkoBgO6VQAMHAsDvjsAEQ0LA3M6AAMLAxcAXwADDQQWAGAAAxEHDgBhAAMaCwoAYgAFIgwHAGMABScTA71jAAYqDQO2YQADEgkHAGYAChUOA7JmAAAWEwO2YAAEDwQPAGkAAyEICABqAAMqAwO2agACLA4DsGkACxgLA7lfAAgQCwOJAgACCf8JAG8AAwv9BwBwAAsQ9QOJcAADEfcDjm8ADg78A3wCAAAJAhEAdAD7EA4DjnQA/Q0DDwB2APoUAwsAdwD0JgADv3cA8hwAA752APgUDAUAegD2FhMDtgEA/gcAGAB8APsJ/ggAfQDsEvcDnX0A9RDzA4x8APgLAxEAgAD2DwYOAIEA9BMJDACCAPAZDwO6ggD0FgkJAIQA7xsGA76EAO8iCgPJggDyHBADvoEA8hQDA62AAPUNAgcAiQDsEQMDj4kA6hP9A598AP0J/w4AjAD3GP0HAI0A7xv7A76NAPcd/QPBjAD9EvIDnAEA9QwLBQCRAO0PDQOAAQACB/4IAJMAEQn0A1GTAAIK8gNXAQAAChADXAEA/gv2A2EBAAUJCANQ",4327]
]
const old=[[4325,117.447,-83.855,.203],[4326,118.849,-83.564,.198],[4327,116.052,-83.047,.208],[4328,117.953,-82.958,.198]]
export function peruTrees(trees){
 approachTrees(trees)
 gardenTrees(trees)
 endTrees(trees)
 entryTrees(trees)
 innerTrees(trees)
 rowTrees(trees)
 clumpTrees(trees)
 if(!old.every(([i,x,z])=>trees[i]?.[0]===x&&trees[i][1]===z))return
 // 2本の偽の接地点のみ外し、幹群と低木は樹冠生成の順番と共通の接触判定を維持する。
 for(const [i]of old){
  const t=trees[i]
  if(i===4326||i===4328){t.hallFork=true;continue}
  const [x,z]=peruStems[i===4325?0:1]
  t[0]=x;t[1]=z;t[2]=i===4325?6.75:1.47;t[5]=i===4325?.305:.172
  t.parkFork=true
 }
}
const profile=[[748,8],[749,7],[750,6],[751,4],[752,1],[788,13],[789,14],[790,13],[791,12],[792,6],[793,1],[828,14],[829,15],[830,15],[831,14],[832,11],[833,5],[834,1],[859,16],[860,17],[861,16],[868,15],[869,15],[870,15],[871,14],[872,13],[873,8],[874,2],[898,18],[899,21],[900,22],[901,21],[902,17],[908,16],[909,15],[910,15],[911,13],[912,12],[913,8],[914,3],[937,17],[938,22],[939,22],[940,22],[941,22],[942,22],[943,17],[947,14],[949,15],[950,13],[951,12],[952,10],[953,8],[954,2],[977,19],[978,22],[979,21],[980,21],[981,21],[982,22],[983,18],[989,15],[990,13],[991,11],[992,10],[993,5],[1017,16],[1018,19],[1019,19],[1020,18],[1021,18],[1022,20],[1023,17],[1029,13],[1030,11],[1031,9],[1032,7],[1033,1],[1057,12],[1058,14],[1059,14],[1060,15],[1061,14],[1062,14],[1098,9],[1099,9],[1100,10],[1101,9],[1140,5],[1141,5]]
export function peruBed(cells,key){
 const t=cells.get(key(14,-11))
 if(!t?.interior||t.bankLimit||t.vergePlacement)return
 rim(cells,key)
 const prev=t.vergePlacement=t.contact.slice()
 for(let i=0;i<1600;i++){
   const x=112+i%40*.2,z=-88+Math.floor(i/40)*.2
   if(x<115.2||x>119.65||z< -84.64||z> -82.07)continue
   if((x-118.035)**2+(z+83.677)**2<.82||(x-116.01)**2+(z+83.08)**2<.54)prev[i]=0
   for(const [,a,b,d]of old){
     const q=(x-a)**2+(z-b)**2
     if(q<.52)prev[i]=Math.max(prev[i],Math.round(255*Math.exp(-q/(.047+.78*d*d))))
   }
 }
 // 原票20cm格子。既存の舗装と土の外周は変えない。
 for(const [i,value]of profile)if(t.data[4*i])t.data[4*i+2]=value
 t.bankLimit=rows=>{
  let n=0
  for(let i=0;i<rows.length;i+=9){
   const x=rows[i],z=rows[i+2],r=rows[i+3]
   if(x>114.94&&x<119.94&&z> -85.18&&z< -81.82){
    const a=Math.hypot(x-118.035,z+83.677),b=Math.hypot(x-116.01,z+83.08)
    if(a<r+.83||b<r+.63)continue
   }
   if(i!==n)rows.copyWithin(n,i,i+9)
   n+=9
  }
  rows.length=n
  return rows
 }
 entrySeed(cells,key)
 innerSeed(cells,key)
 rowSeed(cells,key)
 clumpSeed(cells,key)
 endSeed(cells,key)
 gardenSeed(cells,key)
 approachBed(cells,key)
 gardenBed(cells,key)
 endBed(cells,key)
 entryBed(cells,key)
 rampBed(cells,key)
}
// 草の輪郭は184-3と184-2に合わせ、器具が見える側を空ける。元の植樹床と同じ地面で接地。
export function peruGrass(rows,ground){
 const stems=Array.from(rows)
 let seed=18403
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(const [ox,oz,,id]of peruStems){
  const shrub=id===4327
  for(let i=0;i<(shrub?49:82);i++){
   const a=i*2.39996+.24*rand(),c=Math.cos(a),s=Math.sin(a)
   const r=shrub?.19+.42*Math.sqrt(rand()):.17+.54*Math.sqrt(rand())
   const x=ox+r*c,z=oz+r*s
   const width=.074+.084*rand(),h=(shrub?.194:.224)*(1.23-.48*r)*(.77+.29*rand())
   if(!shrub&&Math.hypot(x-118.42,z+83.51)<.143+width)continue
   stems.push(x,ground(x,z)-.009,z,width,h+.009,a+.45*rand(),.71+.37*rand(),.86+.14*rand(),0)
  }
 }
 return new Float32Array(stems)
}
// 接触範囲は既存の植樹面に限定。舗装境界で5×5の同じ重みから判断する。
const edge=new Uint8Array(26*16)
export function peruBlocked(x,z){
 if(clumpBlocked(x,z)||rowBlocked(x,z)||rampBlocked(x,z)||innerBlocked(x,z)||entryBlocked(x,z)||endBlocked(x,z)||gardenBlocked(x,z)||approachBlocked(x,z))return true
 if(x<115.18||x>=119.58||z< -84.89||z>=-82.02)return false
 const u=x*5-575,v=z*5+425,a=Math.floor(u),b=Math.floor(v)
 const k=a+b*26,i=u-a,j=v-b
 return (1-j)*((1-i)*edge[k]+i*edge[k+1])+j*((1-i)*edge[k+26]+i*edge[k+27])>=148
}
function rim(cells,key){
 const w=[1,4,6,4,1]
 for(let i=0;i<edge.length;i++){
  const u=575+i%26,v=-425+Math.floor(i/26)
  let count=0
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
   const p=u+a,q=v+b,t=cells.get(key(Math.floor(p/40),Math.floor(q/40)))
   if(!t)continue
   const n=p-5*t.x+(q-5*t.z)*40
   if(t.data[4*n]&&t.interior?.[n]!==2)count+=w[a+2]*w[b+2]
  }
  edge[i]=(255*count+128)>>8
 }
}
