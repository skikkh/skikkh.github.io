import {opposite,columns,directionSign} from './chuo-architecture.js'
import {boards} from './chuo-info.js'
import {platform,gateRow} from './chuo-platform.js'
import {stairs,tread,height,banks,posts,doors,edge,track,stations} from './chuo-trip.js'

const white=0xf7f6ed,ink=0x19202a,alu=0xb5b9bb,line=0x00b449,yellow=0xe0b847
const half=Math.PI/2
// 折り紙天井の稜線は板の陰影が連続するように、四辺と谷を結ぶ三角面で構成する。
function fold(b,x0,x1,y,z0,z1){
 const p=[x0,y,z0],q=[x0,y,z1],r=[x1,y,z1],s=[x1,y,z0]
 const center=[(x0+x1)/2,y-.39,(z0+z1)/2]
 for(const [a,c,k] of [[p,q,0xbfbeb9],[q,r,0xe0ded7],[r,s,0xaaa8a6],[s,p,0xd3d4cf]])b.facet(a,c,center,k)
}
function bank(b,x0,x1,y,z0,width,count,motion){
 const {box,bar}=b,dy=y>6?9.6:5.76,run=x1-x0,n=y>6?52:33
 for(let j=0;j<count;j++){
   const z=z0+(j+.5)*width
   const lane=motion.group(b.object)
   const direction=j===count-1?-1:1
   for(let i=-1;i<n;i++){
     const x=x0+(i+.5)*run/n,h=y-(i+1)*dy/n
     lane.box(x,h-.107,z,Math.abs(run)/n+.001,.218,width-.36,0x454849)
     lane.box(x-run*.46/n,h+.005,z,.028,.013,width-.36,yellow)
     for(const t of [-1,1])lane.box(x,h+.004,z+t*(width/2-.192),Math.abs(run)/n,.01,.026,yellow)
     for(let k=-4;k<=4;k++)lane.box(x,h+.004,z+k*.096,Math.abs(run)/n,.007,.012,0x282a2e)
   }
   const steps=lane.finish()
   motion.list.push(t=>{
     const u=-((-direction*t/.8%1+1)%1)
     steps.position.set(-u*run/n,u*dy/n,0)
   })
   for(const k of [0,1]){
     const x=k?x1:x0,h=y-k*dy
     box(x,h-.021,z,.533,.052,width-.17,0x8e9695,'金属')
     box(x+(k?1:-1)*.239,h+.008,z,.029,.01,width-.36,0x16996b,'灯')
     for(let i=-9;i<=9;i++)box(x,h+.007,z+i*.051,.464,.004,.007,0x5f6264)
     bar([x,h,z+width*.421],[x,h+.8,z+width*.421],.181,alu,'金属')
     box(x+(k?-.09:.09),h+.68,z+width*.421,.034,.134,.136,0x111414)
     box(x+(k?-.111:.111),h+.68,z+width*.421,.01,.028,.089,(k?1:-1)===direction?0x5eff96:0xe5493d,'灯')
   }
   box((x0+x1)/2,y-dy/2-.424,z,Math.hypot(run,dy),.363,width+.002,0x343739,'',Math.atan(-dy/run))
 }
 for(let j=0;j<=count;j++){
   const z=z0+j*width
   for(const [h,k,d] of [[.94,ink,.112],[.25,alu,.17],[.08,0xd4d5d0,.22]])bar([x0,y+h,z],[x1,y-dy+h,z],d,k)
   for(const t of [-1,1]){
     bar([x0,y+.76,z+t*.049],[x1,y-dy+.76,z+t*.049],.019,0x1ce484,'灯')
     bar([x0,y+.137,z+t*.091],[x1,y-dy+.137,z+t*.091],.032,alu,'金属')
   }
   const l=Math.hypot(run,dy)
   box((x0+x1)/2,y-dy*.5+.52,z,l,.748,.082,0x8cb3b1,'ガラス',Math.atan(-dy/run))
 }
}
function stair(b,id,r){
 const {box,bar}=b,h=height(id,r.from),dh=Math.sign(r.to-r.from)*.16
 for(let i=0;i<r.n;i++){
   const a=tread(r,i),end=i===r.n-1?r.b:tread(r,i+1),y=h+(i+1)*dh
   box((a+end)/2,y-.108,r.z,a-end,.215,r.w,0x79797a)
   box(a-.026,y+.002,r.z,.052,.012,r.w,0xbdbab7)
   if(i%3===0)for(const z of [-1,1]){
     const v=r.z+z*(r.w/2-.06)
     bar([a,y,v],[a,y+.91,v],.057,alu)
   }
 }
 const rails=r.n===60?[-2.18,1.25,4.81,8.62]:[-1.49,1.49]
 const n=r.n===60?15:12
 for(const z of rails){
   for(let i=0;i<r.n;i+=n){
     const a=tread(r,i),end=a-(n-1)*(r.n===60?.309:.31),y=h+i*dh
     for(const q of [.64,.91]){
       bar([a,y+q,z],[end,y+n*dh+q,z],.056,id?alu:0xbc853e)
       bar([end,y+n*dh+q,z],[tread(r,i+n),y+n*dh+q,z],.056,id?alu:0xbc853e)
     }
   }
 }
 for(const t of [-1,1]){
   const z=r.z+t*r.w/2,mid=(r.a+r.b)/2,top=Math.max(h,h+dh*r.n)
   box(mid,top+.51,z,r.a-r.b,1.02,.063,0xa2c1c6,'ガラス')
   box(mid,top+1.023,z,r.a-r.b,.045,.081,alu)
   box(mid,top-1.63,z,r.a-r.b,3.26,.078,0xbec1bf)
   if(r.n===60)box(mid,top-7.48,z,r.a-r.b,4.28,.078,0xbec1bf)
   const x=dh<0?r.b:r.a
   if(t>0){
     box(x,top+.49,r.z,.075,.99,r.w,0xabbcbe,'ガラス')
     box(x,top+.99,r.z,.082,.047,r.w,alu)
   }
   // 底部入口の側面は上階のスラブの下まで延ばす。
   box(mid,top-4.5,z,r.a-r.b,2.56,.082,0xbec1bf)
   if(r.n!==60){
     box(x+(dh<0?1:-1)*.075,top-3.46,z,.14,4.48,.16,alu)
     for(let j=0;j<=13;j++)box(r.b+j,top-2.85,z,.011,5.7,.099,0x73716a)
     for(let j=1;j<=9;j++)box(mid,top-j*.57,z,r.a-r.b,.011,.098,0x706d63)
     for(let j=0;j<=8;j++)bar([r.b+j*1.625,top,z],[r.b+j*1.625,top+1.03,z],.042,alu)
   }
 }
}
function slab(b,start,end,z0,z1,y,r,color){
 const fill=(a,c,l,v)=>{if(c>a&&v>l)b.box((a+c)/2,y-.142,(l+v)/2,c-a,.28,v-l,color)}
 if(!r)return fill(start,end,z0,z1)
 fill(start,r.b,z0,z1);fill(r.a,end,z0,z1)
 fill(r.b,r.a,z0,r.z-r.w/2);fill(r.b,r.a,r.z+r.w/2,z1)
}
function hall(b,id,level,indirect,motion){
 const {box,bar,sign}=b,y=height(id,level),ground=!id&&level===2
 const [start,end,w]=id?(level===2?[3,33,4.7]:[-57,51,4.7]):ground?[66,95,8.73]:[-75,96,8.73]
 const r=stairs[id].find(r=>Math.max(r.from,r.to)===level)
 if(ground){
   slab(b,r.a,end,-w,w,y,null,0xaaa59d)
   bank(b,r.a,r.b,y,-8.73,1.6225,4,motion)
 }else{
   let prev=start
   const holes=level===1?[r,...banks[id]]:[r]
   for(const opening of holes.sort((a,c)=>a.b-c.b)){
     slab(b,prev,opening.a,-w,w,y,{...opening,z:0},0xbebcb7)
     prev=opening.a
   }
   slab(b,prev,end,-w,w,y,null,0xbebcb7)
 }
 const top=ground?y+5.5:y+4.48,m=(start+end)/2
 for(const side of [-1,1]){
   const z=side*w
   box(m,(y+top)/2,z,end-start,top-y,.11,id?0xe0ded3:ground?0xc8c9c4:0x373a3e)
   box(m,y+.16,z-.07*side,end-start,.32,.08,0x595e63)
   for(let x=start;x<end;x+=1.5)box(x,y+2.1,z-.07*side,.016,4.2,.02,0x939395)
   if(id)for(let k=0;k<7;k++)box(m,y+.625*k,z-.069*side,end-start,.012,.021,0x787570)
 }
 if(!ground){
   box(start,y+2.24,0,.12,4.48,2*w,0x848484)
   box(end,y+2.24,0,.12,4.48,2*w,0x848484)
 }
 const open=!id&&level===1
 for(let x=start;x<end;x+=3){
   if((!open||x+3<68)&&!(id&&level===1&&x<27&&x+3>14)){
     if(id||ground)box(x+1.5,top-.13,0,3.01,.072,w*2,0xe2e1dd)
     else for(const t of [-1,1])fold(b,x,x+3,top,Math.min(0,t*w),Math.max(0,t*w))
     for(const z of [-w*.52,w*.52])box(x+1.5,top-.41,z,3,.039,.112,0xfffae2,'灯')
   }
   if(!ground){
     for(let k=0;k<5;k++){
       const a=x+k*.6
       if(a>r.b&&a<r.a||level===1&&banks[id].some(q=>a>q.b&&a<q.a))continue
       box(a,y+.001,0,.008,.005,w*2,0x8a8885)
     }
     for(let z=-w+.6;z<w;z+=.6){
       if(Math.abs(z)<2.22&&(x<r.a&&x+3>r.b||level===1&&banks[id].some(q=>x<q.a&&x+3>q.b)))continue
       box(x+1.5,y+.001,z,3,.005,.009,0x919088)
     }
   }
 }
 if(open){
   for(let x=68;x<96;x+=2){
     for(const side of [-1,1])box(x+1,15.09,side*8.64,2,9.12,.1,0xc9cac7)
   }
   box(68,18.18,0,.2,4.71,17.46,0xdde5e7)
   box(68,13.61,0,.18,7.4,17.46,0xd1d0c9)
   for(let x=-71;x<68;x+=9){
     for(const z of [-5.8,5.8])bar([x,y,z],[x,y+4.26,z],.65,0x565b60)
   }
   box(68.13,12.53,0,.13,1.95,17.42,white)
   sign(68.21,12.6,0,3.75,1.2,half,'ACN','#f4f6f7','#144283')
 }
 if(ground){

   for(let j=-5;j<5;j++){
     const a=20.26-j*j*.092,c=20.26-(j+1)**2*.092
     box(81.5,(a+c)/2+.081,1.74*(j+.5),27,.098,Math.hypot(1.74,c-a)+.01,0xf1f2f0,'',0,-Math.atan((c-a)/1.74))
   }
   box(82,19.37,0,27,2.14,17.48,0xe3e6e3,'ガラス')
   for(let x=68;x<95;x+=3){
     for(let j=-5;j<5;j++)bar([x,20.26-j*j*.092,1.74*j],[x,20.26-(j+1)**2*.092,1.74*(j+1)],.136,white)
   }
 }
 if(!id&&level===1){
   for(let x=-70;x<66;x+=6){
     for(const z of x>=3.7&&x<59?[-8.46]:[-8.46,8.46])box(x,y+1.984,z,.068,3.97,.074,0xfffbea,'灯')
     box(x,y+3.99,0,.076,.072,16.98,0xfffbea,indirect)
     if(x>=3.7&&x<59)box(x,y+3.87,8.462,.068,.296,.074,0xfffbea,'灯')
   }
 }
 if(id&&level===1){
   for(let x=-53;x<48;x+=6){
     for(const k of [-1,1]){
       bar([x,y,k*3.6],[x,y+4.4,k*3.6],.48,white)
       box(x+3,y+1.12,k*4.42,5.99,2.02,.061,0x96adb7,'ガラス')
       box(x+3,y+1.98,k*4.41,5.99,.174,.082,0x2986ae)
     }
   }
   box(-3,y+.015,2.35,97,.025,.306,yellow)
 }
 if((!id&&level===1)||(id&&level===2)){
   gateRow(b,id,y)
 }
}
function edgeDoors(group,b,id){
 const sets=[],signals=[]
 for(const side of [-1,1]){
   const body=id?0xdededd:0x202124,z=side*4.91
   const leaves=[group(b.object),group(b.object)]
   const status=b.material({emissive:0x305845,roughness:.22,metalness:.26})
   signals.push(status)
   let prev=-56.6
   for(const x of doors.slice().sort((a,c)=>a-c).concat([57.9])){
     const len=x-1.3-prev,mid=prev+len/2
     b.box(mid,.653,z,len,1.306,.195,body)
     b.box(mid,1.315,z,len,.032,.223,alu)
     b.box(mid,1.353,z,len,.051,.19,id?0xe0ddd8:0x3c4146)
     b.box(mid,.472,z-side*.103,len-.06,.015,.013,0x555860)
     for(const t of [-1,1]){
       for(const d of [.128,.398]){
         const u=mid+t*(len/2-d)
         b.bar([u,1.257,z-side*.098],[u,1.257,z-side*.109],.039,alu,'金属')
         b.bar([u,1.257,z-side*.11],[u,1.257,z-side*.112],.018,0x444445)
       }
       b.box(mid+t*(len/2-.065),.722,z-side*.101,.013,1.153,.013,0x48494b)
       b.box(mid+t*(len/2-.155),1.032,z-side*.111,.177,.135,.011,id?0xf5c048:0x46484c)
       for(let k=0;k<3;k++)b.box(mid+t*(len/2-.154),1.063-k*.033,z-side*.119,.122,.012,.006,id?ink:0xb2b1ae)
     }
     b.box(mid,.106,z,len,.215,.211,0x45494e)
     prev=x+1.3
     if(x>56)break
     for(const t of [-1,1]){
       const g=leaves[t===1?1:0],px=x+t*.65
       g.box(px,.164,z,1.292,.325,.043,body)
       g.box(px,1.219,z,1.292,.162,.043,body)
       for(const k of [-1,1])g.box(px+k*.592,.731,z,.108,.818,.045,body)
       g.box(px,.731,z,1.076,.822,.021,0x7f9394,'ガラス')
       for(const k of [-1,1])g.box(px,.731+k*.407,z,1.113,.024,.047,0x323538)
       g.box(px,1.293,z,1.295,.055,.068,alu)
       g.box(x+t*.044,.704,z,.071,1.22,.07,0xe4bd49)
       g.box(px+t*.422,1.013,z-side*.026,.174,.103,.009,0xe7dfcc)
       g.box(px+t*.456,1.017,z-side*.033,.071,.042,.006,0xf3c130)
       for(const k of [-1,0,1])g.box(px+t*.388,1.014+k*.019,z-side*.032,.082,.006,.004,0x494844)
       b.box(x+t*1.405,1.379,z,.143,.012,.114,0xb0bfbf,status)
       b.box(x+t*1.405,1.218,z-.102*side,.182,.096,.018,0x2c2e2f)
       b.box(x+t*1.405,1.218,z-.114*side,.11,.017,.007,0xc8caca,status)
       for(let j=0;j<3;j++){
         b.box(x+t*1.469,.86-j*.098,z-.106*side,.164,.074,.01,id?0xe3c04c:0x484949)
         b.box(x+t*1.469,.86-j*.098,z-.114*side,.125,.012,.007,id?0x8c5929:0xcccccc)
       }
     }
     b.box(x,.016,side*4.777,2.591,.03,.265,0x878782)
   }
   sets.push(leaves.map(l=>l.finish()))
 }
 return (side,open,warning,t)=>sets.forEach((list,i)=>{
   const active=i===(side>0?1:0)
   list.forEach((o,j)=>o.position.x=(j?1:-1)*1.3*(active?open:0))
   signals[i].emissive.setHex(!active?0x111312:warning||open>0&&open<1?Math.floor(t*3)%2?0xfa661f:0x7a250b:open?0x2eaf7b:0x111312)
 })
}
export function station(group,id){
 const b=group(),{box,bar,sign}=b,len=id?61:79
 const motion={group,list:[]}
 const indirect=id?null:b.material({emissive:0xd5d9fa,roughness:.54})
 const gates=edgeDoors(group,b,id),panels=boards(b,id)
 function display(t,s,h){
   panels(t,s,h)
   for(const scroll of motion.list)scroll(t)
   if(indirect&&s.level===1){
     const v=t%12,bright=v>=3&&v<6||v>=11
     indirect.emissive.setHex(bright?0xe7ddff:0x829ff4)
     indirect.emissiveIntensity=bright?.83:.67+.12*Math.sin(2*t)
   }
 }
 const entry=id?null:group(b.object)
 if(entry){
   entry.box(95,18.56,0,.15,6.48,17.46,0xd5edff,'灯')
   entry.finish()
 }
 platform(b,id,len)
 opposite(b,id,len)
 const column=id?null:columns(b)
 for(const side of [-1,1]){
   const z=side*track
   box(0,-1.31,z,2*len,.22,3.14,0x474442)
   for(const t of [-1,1])box(0,-1.13,z+t*.717,2*len,.153,.071,0xa2a09c)
   box(0,1.565,side*8.31,2*len,5.78,.2,id?0x797e79:0x222529)
   box(0,4.32,side*6.56,2*len,.37,3.38,ink)
   box(0,3.66,side*4.881,2*len,.831,.286,id?white:ink)
   box(0,3.521,side*4.683,2*len,.055,.083,0xfff4d5,'灯')
   if(!id){
     box(0,3.182,side*5.133,2*len,.432,.041,0x008e57,'灯')
     for(let k=0;k<9;k++)box(0,3.025+k*.041,side*5.007,2*len,.017,.56,0x182522)
     box(0,3.36,side*4.79,2*len,.027,.13,0x1c8351,'灯')
   }else{
     for(let j=0;j<17;j++)box(0,4.002,side*(.116+j*.274),len*2,.024,.041,0x85827c)
   }
   for(let x=-len;x<len;x+=3.2){

     if([stairs[id][id?0:1],...banks[id]].every(r=>x+1.62<r.b||x-1.62>r.a)){
       if(id)box(x,4.052,side*2.45,3.236,.107,4.89,white)
       else{
         for(const t of [-1,1]){
           const a=x+.8*t
           b.facet([a-.8,4.36,0],[a+.8,4.36,0],[a+.8,3.86,2.017*side],0xe1e0dc)
           b.facet([a-.8,4.36,0],[a+.8,3.86,2.017*side],[a-.8,4.12,2.017*side],0xbfc1bf)
           b.facet([a+.8,3.86,2.017*side],[a+.8,4.12,2.017*side],[a+.8,4.36,0],0x959596)
         }
         box(x,4.065,3.46*side,3.2,.121,2.922,0x303337)
         for(let n=0;n<12;n++)box(x,3.998,side*(2.13+n*.235),3.2,.012,.012,0x141518)
         box(x,3.965,side*2.13,3.21,.045,.076,0xfff7ec,'灯')
       }
     }else{
       box(x,4.09,side*3.23,3.2,.13,3.34,0xb9b8b3)
       box(x,4.809,side*1.552,3.2,1.612,.046,0x56575a)
     }
   }
   for(const x of [-44,-19,6,31,53]){
     directionSign(b,x,id,side)
   }
   box(len*side,2.085,0,.18,4.16,10,0x636361)
 }
 for(const x of posts){
   for(const side of [-1,1]){
     const z=side*2.36
     if(!id){
       column(x,z)
     }else{
       bar([x,0,z],[x,4.03,z],.422,white)
       box(x,3.94,z,3.61,.064,.201,0xfffff2,'灯',0,0,side*.39)
     }
     if(!id&&(x<=39||x>=54)){
       box(x,3.742,side*1.117,.572,.128,2.256,0x333439)
       for(const k of [-1,1])box(x+.29*k,3.716,side*1.11,.019,.065,2.224,0xfff5de,'灯')
     }
   }
 }
 for(const x of id?[-40,-24,24]:[]){
   bar([x,0,0],[x,4.08,0],.5,id?0xc4c6bd:0x5f6062)
 }
 for(const r of stairs[id])stair(b,id,r)
 for(const r of banks[id]){
   bank(b,r.a,r.b,5.76,-r.w/2,r.w/r.count,r.count,motion)
   const cx=(r.a+r.b)/2
   for(const side of [-1,1]){
     box(cx,2.715,side*r.w/2,r.a-r.b,5.41,.06,id?0xd6cec1:0x454849)
     box(cx,6.26,side*r.w/2,r.a-r.b,1,.05,0x9ebbbc,'ガラス')
     bar([r.a,6.811,side*r.w/2],[r.b,6.811,side*r.w/2],.061,alu)
   }
   box(r.b,6.27,0,.059,1.01,r.w,0xaac1cc,'ガラス')
   box(r.b,6.79,0,.069,.047,r.w,alu)
   box(r.b-.07,3.04,0,.212,.38,r.w,ink)
   sign(r.b-.189,3.04,0,r.w-.1,.36,-half,id?'改札・ニュートラム':'出口　1','#f8d24d','#132229')
 }
 hall(b,id,1,indirect,motion);hall(b,id,2,null,motion)
 const x=id?47.3:39.7
 box(x,2.773,0,.21,.464,3.11,ink)
 for(const dir of [-1,1])sign(x+.109*dir,2.77,0,3.07,.448,half*dir,id?'改札・ニュートラム':'出口　1','#f1cc47','#14181d')
 const sky=entry?.object.children[0]
 const day=sky?.material.color.clone()
 return {root:b.finish(),gates,display,hour(h){
   if(sky){
     const w=Math.min(1,Math.max(0,(h-17.2)/2.1))
     sky.setColorAt(0,day.setHex(0xd5edff).lerp(day.clone().setHex(0x122339),w))
     sky.instanceColor.needsUpdate=true
   }
 }}
}
