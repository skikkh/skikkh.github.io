// 静けさの森東端。Mori-07 348-2、Mori-08 349-0および06OC95883E。
// G726は上部に器具のある軸、G782は高木ではなく道路沿いの草の層。
export const tipAxis=[70.542,-110.395],tipY=.0796
export function tipTrees(trees){
 for(const [id,x,z]of [[726,70.5,-110.3],[782,71.4,-106.7]]){
   const t=trees[id]
   if(t?.[0]===x&&t[1]===z)t.hallFork=true
 }
}
const cover=atob('MyoAUFBeAAAAAEVNAABjaAAAAABHTAAAW2gAAAAAAFVoAGhoAAAAAAA6AEhiZwAAAAAAAABcWAAAAAAAAAAAWF4AAAAAAAAAAAAAAAAAAAAAAABOaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVAAAAAAAAAAAAFEAAAAAAAAAAAAAAGgAAAAAAAAAAGhoAAAAAAAAAABoaGhoAAAAAAAAAGhoaAAAAAAAAAAAaFwAAAAAAAAAAGgAAAAAAAAAAGhoAAAAAAAAAAAAaAAAAAAAAAAAAGhoAAAAAAAAAAAAAAA=')
const hAt=(i,j)=>i>=0&&i<10&&j>=0&&j<23?cover.charCodeAt(i+10*j):0
export function tipSeed(cells,key){
 const t=cells.get(key(8,-14))
 if(!t?.interior||t.shadowOnly)return
 // 動かした2点の接地影と、周囲の採取順を分離。
 t.vergePlacement??=t.contact.slice()
 const b=atob('CA8BAggQAQUIEQEFCBIBAgg2AQIINwERCDgBOQg5ATkIOgERCDsBAgheAQUIXwE5CGABvQhhAb0IYgE5CGMBBQiGAQUIhwE5CIgBvQiJAb0IigE5CIsBBQiuAQIIrwERCLABOQixATkIsgERCLMBAgjXAQII2AEFCNkBBQjaAQII4wMBCOQDAwjlAwYI5gMDCOcDAQgLBAYIDAQkCA0EQggOBCQIDwQGCDIEAQgzBBQINAR4CDUE2wg2BHgINwQUCFoEAQhbBBQIXAR4CF0E2wheBHgIXwQUCIMEBgiEBCQIhQRCCIYEJAiHBAYIqwQBCKwEAwitBAYIrgQDCK8EAQkQBAEJOAQB')
 for(let i=0;i<b.length;i+=4){
   const a=cells.get(key(b.charCodeAt(i),-14))
   if(!a?.interior||a.shadowOnly)continue
   a.vergePlacement??=a.contact.slice()
   a.vergePlacement[b.charCodeAt(i+1)+256*b.charCodeAt(i+2)]=b.charCodeAt(i+3)
 }
 for(let i=0;i<1600;i++){
   const x=t.x+i%40/5,z=t.z+Math.floor(i/40)/5
   const d=(x-tipAxis[0])**2+(z-tipAxis[1])**2
   if(d<.43)t.contact[i]=Math.max(t.contact[i],Math.round(255*Math.exp(-d/.054)))
 }
}
export function tipBed(cells,key){
 const t=cells.get(key(8,-14))
 if(!t?.interior||t.shadowOnly||t.local||t.school||t.guide)return
 const orig={...t}
 t.monaco=(make,ground,low)=>{
   const rows=make(orig,ground),out=[]
   for(let k=0;k<rows.length;k+=9){
     const x=rows[k],z=rows[k+2]
     if(hAt(Math.round((x-70)*5),Math.round((z+110.8)*5)))continue
     if(Math.hypot(x-tipAxis[0],z-tipAxis[1])<.158+rows[k+3]*.34)continue
     for(let j=0;j<9;j++)out.push(rows[k+j])
   }
   if(!low)for(let n=0;n<cover.length;n++){
     const h=cover.charCodeAt(n)
     if(!h)continue
     const u=70+n%10/5,v=-110.8+Math.floor(n/10)/5
     const phase=Math.sin(3.19*u+5.611*v)*Math.cos(4.82*u-1.43*v)
     for(let j=0;j<2;j++){
       const a=Math.abs(12.08*u+4.96*v+phase*3.82+j*2.39996)%6.2831853
       const x=u+.052*Math.cos(a),z=v+.052*Math.sin(a),y=ground(x,z)
       const w=Math.min(.303+.055*phase,Math.hypot(x-tipAxis[0],z-tipAxis[1])-.109)
       if(w<.062)continue
       out.push(x,y-.009,z,w,Math.max(.112,.01*h-y)*(.95+.116*Math.sin(a)+phase*.104)+.009,a,1+.174*phase,1.033+.097*phase,0)
     }
   }
   return new Float32Array(out)
 }
}
// 地際の反射の切れ方と349-0に合わせた西縁。奥は既存の盛土へ寄せる。
const margins=[[70.16,70.82],[69.95,71.05],[69.83,71.18],[69.82,71.24],[69.88,71.31],
 [69.99,71.32],[70.19,71.29],[70.39,71.72],[70.42,71.96],[70.44,72.24],[70.48,72.8],[70.52,72.92],[70.58,72.94],
 [70.62,72.9],[70.64,72.91],[70.66,72.9],[70.73,72.93],[70.78,72.85],[70.88,72.87],[70.94,72.92],[71.01,72.97],[71.06,73.1],[71.16,73.13],[71.32,73.17],[71.96,73.21]]
export function tipSoil(park){
 const m=park.texture
 if(!m?.image||park.plan?.scale!==10)return
 const [x0,z0]=park.plan.origin,{data,width}=m.image
 for(let j=-1110;j<=-1062;j++)for(let i=698;i<=732;i++){
   const n=4*(i-x0*10+width*(j-z0*10))
   if(data[n+1]||data[n+3])continue
   const a=(i-700)/2,b=(j+1108)/2
   let d=3
   for(let u=Math.round(a)-1;u<=Math.round(a)+1;u++)for(let v=Math.round(b)-1;v<=Math.round(b)+1;v++)
     if(hAt(u,v))d=Math.min(d,Math.hypot(u-a,v-b))
   const k=(j+1110)>>1
   const [west,east]=margins[k].map((t,c)=>j%2?(t+margins[k+1][c])*.5:t)
   const fade=Math.max(0,Math.min(1,(i/10-west)*5.3,(east-i/10)*3.4,(j+1111)*.52,(-1061-j)*.53))
   const f=Math.max(0,Math.min(1,1.72-d))
   const post=Math.max(0,Math.min(1,2.37-6*Math.hypot(i/10-tipAxis[0],j/10-tipAxis[1])))
   data[n]=Math.max(data[n],Math.round(Math.max(226*f,fade*(i<718?200:154))*(1-.69*post)),Math.round(91*post))
   data[n+2]=Math.max(data[n+2],Math.round(247*Math.max(f,post,fade)))
 }
 m.needsUpdate=true
}
export function tipBlocked(x,z){
 if(x<69.7||x>72.03||z< -111.1||z> -106.1)return false
 const a=(x-70)*5,b=(z+110.8)*5
 for(let u=Math.round(a)-1;u<=Math.round(a)+1;u++)for(let v=Math.round(b)-1;v<=Math.round(b)+1;v++){
   if(hAt(u,v)&&(u-a)**2+(v-b)**2<2.1025)return true
 }
 return false
}
// 黒い柱は器具の重ならない円弧を採用。箱形の部材は正面の輪郭と横断幅で近似。
// 表示、音、照射方向や器具の型番を仮定しない。
export function tipPost(f){
 const foot=.306
 const P=(x,h,z)=>[x,h-foot,z]
 function link(a,b,color){
   for(let i=0;i<a.length;i++){
     const j=(i+1)%a.length
     f.face([a[i],b[i],b[j],a[j]],color)
   }
 }
 let last
 for(const [h,r]of [[.267,.098],[1.17,.092],[1.73,.082],[2.95,.056],[3.315,.048],[3.723,.041],[4.428,.041]]){
   const loop=Array.from({length:16},(_,i)=>P(r*Math.cos(i*Math.PI/8),h,r*Math.sin(i*Math.PI/8)))
   if(last)link(last,loop,0x37393d)
   last=loop
 }
 f.face([...last].reverse(),0x393a3c)
 f.bar(P(-.018,3.475,-.167),P(-.036,3.475,.175),.122,.112,0x353940)
 f.bar(P(-.037,3.473,.148),P(-.05,3.456,.219),.078,.073,0x4c4d4d)
 for(const dir of [-1,1]){
   const c=dir*.58,s=dir*.81462
   function section(u,w,high){
     return [[-w,-1],[-w,1],[w,1],[w,-1]].map(([t,b])=>{
       const d=u+.028*b
       return P(c*d-t*s,3.928+b*high-.2*u,s*d+t*c)
     })
   }
   const back=section(.071,.065,.091),rim=section(.307,.094,.154),face=section(.319,.087,.145)
   f.bar(P(0,3.926,0),P(.13*c,3.897,.13*s),.087,.08,0x292a2b)
   link(back,rim,0x3e4043);link(rim,face,0x292b2e)
   f.face(back.reverse(),0x34373a);f.face(face,0x222326)
 }
 return f.finish()
}
