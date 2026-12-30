// 会期中の固定柵と、開放時に門の脇へ寄せた枠。会場の他の壁・舞台・進入機器に触れない。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {collector} from './arena-back-kit.js'
import {net as yardNet} from './arena-back-finish.js'
import {wirePanel} from './vertiport-edge.js'
import {fences,fenceContacts,supports,cordHeight} from './site-fence-plan.js'

const installed=new WeakMap()
const dark=0x302e30,edge=0x212127,cap=0x49494e,metal=0x969da4,post=0x24272c
// 326-1・327-0・337-1 の白い方形板。既設案内板と同じ二輪と欧字を細い線材で描く。
function plaque(main,near,at,angle,t,side,size){
 const p=at(t,1.32,.047*side)
 main(p.x,p.y,p.z,size,size*.91,.021,0xe0e2e1,angle)
 const point=(u,v)=>at(t+side*size*(u-.5),1.32+(.46-v)*size,.063*side)
 for(const [cx,cy,w,h] of [[.335,.55,.186,.321],[.733,.428,.131,.211]]){
   const q=a=>point(cx+w*Math.cos(a)*.887-h*Math.sin(a)*.462,cy+w*Math.cos(a)*.462+h*Math.sin(a)*.887)
   let last=q(0)
   for(let j=1;j<=22;j++){
     const next=q(j*Math.PI/11)
     near.bar(last,next,.039*size,0x2364a4,.009)
     last=next
   }
 }
 const glyphs=['000301200123','0003032300200121','1013','00030020202121010123','1013','000300232320']
 for(let k=0;k<6;k++){
   const s=glyphs[k],p=(x,y)=>point(.171+.113*k+.037*x+.007*(3-y),.061+.033*y)
   for(let i=0;i<s.length;i+=4)near.bar(p(+s[i],+s[i+1]),p(+s[i+2],+s[i+3]),.022*size,0x243342,.008)
 }
}
// 西A側の門。会期の夕景に写る貼紙を近くでだけ読む。下の緑の札は文字を創作せず色面まで。
function noEntry(draw,at,t,y,d){
 const red=0xaf3035,ink=0x1d2124
 const stroke=(x,z,a,b,w,color)=>{
   const A=at(t+x,y+z,d),B=at(t+a,y+b,d)
   // batch.bar は接合用に8mm延びる。小さい印字だけその分を引く。
   const q=Math.min(.49,.004/A.distanceTo(B))
   draw.bar(A.clone().lerp(B,q),B.clone().lerp(A,q),w,color,.0016)
 }
 function glyph(x,z,w,h,paths,color,thick){
   for(const row of paths.split(' ')){
     for(let i=2;i<row.length;i+=2)stroke(x+w*row[i-2]/8,z-h*row[i-1]/8,x+w*row[i]/8,z-h*row[i+1]/8,thick,color)
   }
 }
 const chars={D:'00408286480800',O:'200206286886826020',N:'08008880',T:'0080 4048',E:'80000888 0464',R:'08006082836404 4488'}
 for(const [i,a] of [...'DO NOT ENTER'].entries())if(chars[a])glyph((i-6)*.025,.102,.017,.027,chars[a],red,.0028)
 const words=['4051 0282 2336 6358 0888','2041546688 42352708',
  '0131 2024 2103 2133 5181 6064 6143 6183 1575 0686 464838 2718 6778','4048 4383 2428 0888']
 for(const [i,a]of words.entries())glyph(-.154+.072*(i%2),.047-.077*Math.floor(i/2),.057,.059,a,ink,.0062)
 const x=.071,z=-.018
 stroke(x,z+.031,x,z+.043,.019,ink)
 for(const h of [-1,1]){
   stroke(x,z+.013,x+h*.026,z-.009,.010,ink)
   stroke(x,z-.013,x+h*.015,z-.045,.011,ink)
 }
 stroke(x,z+.013,x,z-.014,.018,ink)
 for(let i=0;i<22;i++){
  const p=Math.PI*i/11,q=Math.PI*(i+1)/11
  stroke(x+.062*Math.cos(p),z+.062*Math.sin(p),x+.062*Math.cos(q),z+.062*Math.sin(q),.011,red)
 }
 stroke(x-.043,z+.044,x+.044,z-.044,.011,red)
}
// 調整室裏にある黒網の続き。中央の既存20枚と同じ網目、丸い柱と端の留め具。
function buildYard(parent,light){
 const kit=collector(),color=0x17191c,group=new T.Group()
 const n=Math.hypot(.8328,.5535),c=.8328/n,s=.5535/n
 const local=([x,z])=>[c*(x+717.6)+s*(z+453.7),c*(z+453.7)-s*(x+717.6)]
 for(const f of fences){
   if(f.kind!=='yard')continue
   const points=[f.bridge,...f.points].map(local)
   let previous=0
   for(let i=1;i<points.length;i++){
     const [u,v]=points[i-1],[x,z]=points[i],end=previous+Math.hypot(x-u,z-v)
     kit.quad('net',[u,.05,v],[x,.05,z],[x,1.19,z],[u,1.19,v],color,[[previous,.05],[end,.05],[end,1.19],[previous,1.19]])
     if(i===1){previous=end;continue}
     previous=0
     kit.pipe('pipe',[x,-.02,z],[x,1.22,z],.03,color,8)
     kit.box('pipe',x-.045,x+.045,1.145,1.185,z-.045,z+.045,color)
   }
 }
 group.name='調整室裏・植栽に沿う黒網の両端'
 const frame=kit.finish('pipe',light.material(5,null,[1,1,1],true),group.name+' 支柱')
 const mesh=kit.finish('net',yardNet(light),group.name+' 網')
 for(const part of [frame,mesh]){delete part.userData.group;group.add(part)}
 parent.add(group)
 const bounds=new T.Box3().setFromObject(group)
 return p=>{
   const x=Math.max(0,bounds.min.x-p.x,p.x-bounds.max.x),z=Math.max(0,bounds.min.z-p.z,p.z-bounds.max.z)
   mesh.visible=x*x+z*z<110*110
 }
}
function build(parent,light,material,index,ground,mobile){
 const group=new T.Group(),detail=new T.Group()
 const main=batch(group,material),near=batch(detail,material),xyz=[],attrs=[],bounds=new T.Box3()
 const locations=new Set()
 let cones
 for(const f of fences){
   if(f.area!==index)continue
   const {points,kind,h,face}=f
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
     const c=dx/len,s=dz/len,angle=-Math.atan2(s,c),ya=ground(x,z)??0,yb=ground(u,v)??0
     const at=(t,y,q=0)=>new T.Vector3(x+c*t-s*q,ya+(yb-ya)*t/len+y,z+s*t+c*q)
     bounds.expandByPoint(at(0,0));bounds.expandByPoint(at(len,h))
     const box=(draw,t,y,d,w,H,b,color)=>{
       const p=at(t,y,d)
       draw(p.x,p.y,p.z,w,H,b,color,angle)
     }
     // 箱の長手をXにし、桟の傾斜を地盤両端に合わせる。
     const strip=(draw,y,height,depth,color,d=0)=>{
       const p=at(len*.5,y,d)
       draw(p.x,p.y,p.z,Math.hypot(len,yb-ya)+.006,height,depth,color,angle,0,Math.atan2(yb-ya,len))
     }
     const wire=(base,top,q=0,r=q,type=0)=>{
       for(const [t,y] of [[0,base],[len,base],[len,top],[0,base],[len,top],[0,top]]){
         const p=at(t,y,y===base?q:r)
         xyz.push(p.x,p.y,p.z);attrs.push(t,y,type)
       }
     }
     if(kind==='stanchion'){
       // 既設のD列に合わせて銀の円盤、細いステンレスの筒、収納頭、帯留めを分ける。
       const tube=batch(group,material,new T.CylinderGeometry(.5,.5,1,10))
       for(const [a,b]of f.stands){
         const level=ground(a,b)??0
         bounds.expandByPoint(new T.Vector3(a,level,b))
         tube(a,level+.016,b,.329,.032,.329,0xbcc1c3)
         tube(a,level+.452,b,.046,.84,.046,0xbcc1c3)
         tube(a,level+.876,b,.072,.098,.072,0x6b7075)
         near(a,level+.851,b,.083,.034,.081,0x34373c,angle)
       }
       tube.add().name='D-7降車場の銀色の台座と柱';tube.close()
       strip(main,.859,.055,.012,0xc22b38)
       continue
     }
     if(kind==='cord'){
       // 円い黒台、白柱と頭、中央にたわむ黄ひも、白い下げ札。読めない文字は入れない。
       const ivory=0xebe8dc
       for(const l of [0,len]){
         const p=at(l,.044)
         for(let j=0;j<4;j++)main(p.x,p.y,p.z,.286,.079,.119,edge,angle+.25*Math.PI*j)
         box(main,l,.378,0,.049,.63,.049,ivory)
         box(main,l,.69,0,.071,.05,.069,ivory)
         box(near,l,.655,0,.065,.026,.071,0xe6a932)
         box(near,l,.102,0,.094,.055,.094,post)
       }
       const vertex=t=>at(len*t,cordHeight(t))
       for(let j=0;j<16;j++)main.bar(vertex(j/16),vertex((j+1)/16),.018,0xe7ae32)
       for(const r of [.416,.584])box(near,len*r,.504,0,.014,.046,.014,metal)
       box(main,len*.50,.395,0,.396,.229,.008,0xe9e9e6)
       continue
     }
     if(kind==='sheet'){
       // 通路側は白い幕、休憩所側からは黒網と横桟。大きい印刷幕の白い側面は既設。
       const anchor=f.startPost===false?len:0
       for(const y of [.109,1.015,h-.036])strip(main,y,.041,.052,post)
       for(const [base,top]of [[.132,.991],[1.037,h-.057]]){
         box(main,len/2,(base+top)/2,.013,len-.063,top-base,.008,0xd2d4d2)
         wire(base,top,-.017)
         for(let j=1;j<=7;j++){
           const t=j*len/8
           box(near,t,(j%2?base:top),.032,.018,.054,.015,edge)
         }
       }
       box(main,anchor,h*.526,0,.135,h*1.052,.161,dark)
       box(main,anchor,.045,0,.306,.09,.298,0xa8a098)
       box(near,anchor,.115,0,.225,.05,.197,metal)
       for(const side of [-1,1])box(near,anchor+side*.092,.141,0,.026,.029,.034,edge)
       continue
     }
     if(kind==='partition'){
       // 芝側から数えた12面。折れ、交差材、アルミ縁、キャスターは中央部分と同時に退避。
       const w=len/12
       for(let j=0;j<12;j++){
         const l=j*w,r=l+w,q=j%2?.054:-.054
         const p=at((l+r)*.5,1.033)
         main(p.x,p.y,p.z,Math.hypot(w,2*q)-.017,h-.18,.034,0x322e33,angle+Math.atan2(2*q,w))
         box(main,l,1.034,q,.025,h-.152,.052,0xb4b9bf)
         for(const y of [.135,h-.027])main.bar(at(l,y,q),at(r,y,-q),.021,metal)
         if(j%2)continue
         main.bar(at(l,.318,.086),at(l+2*w,1.429,.086),.036,edge)
         main.bar(at(l,1.429,.11),at(l+2*w,.318,.11),.036,edge)
         box(near,r,.867,.137,.061,.06,.015,metal)
         for(const y of [.238,.963,1.791])box(near,l,y,-.085,.036,.078,.025,edge)
       }
       box(main,len,1.034,-.054,.029,h-.146,.048,metal)
       main.bar(at(0,1.432,.141),at(len,1.432,.141),.025,metal)
       for(const t of [.061,4*w,8*w,len-.061]){
         box(main,t,.119,0,.051,.078,.26,edge)
         for(const q of [-.107,.107]){
           box(near,t,.08,q,.051,.061,.049,metal)
           box(main,t,.042,q,.076,.082,.049,post)
         }
       }
       continue
     }
     if(kind==='air'){
       const steel=0x60676f
       // 接合済みの角柱に重ねない。上の三線は既設主柵と同じ実寸・同じ消え方。
       strip(main,.137,.021,.025,steel)
       strip(main,1.837,.029,.025,steel)
       wire(.135,1.838,-.011);wire(1.905,2.343,-.019,-.219,1)
       const n=Math.round(len/2)
       for(let j=1;j<=n;j++){
         const t=len*j/n
         box(main,t,.955,0,.058,1.814,.058,steel)
         box(main,t,.036,0,.446,.071,.46,0xa9a7a7)
         main.bar(at(t,1.83),at(t,2.316,-.212),.047,steel)
         box(near,t,.081,0,.212,.019,.148,0x464d55)
         for(const y of [.237,.578,1.129,1.466,1.795])box(near,t,y,-.027,.126,.018,.033,0x464d55)
       }
       continue
     }
     if(kind==='portable'){
       const n=Math.round(len/2),w=len/n
       strip(main,.132,.025,.025,metal)
       for(let j=0;j<n;j++){
         const lo=w*j+.024,hi=w*(j+1)-.024
         main.bar(at(lo+.051,h-.012),at(hi-.051,h-.012),.026,metal)
         for(const t of [lo,hi]){
           main.bar(at(t,.121),at(t,h-.064),.025,metal)
           main.bar(at(t,h-.064),at(t+(t===lo?.051:-.051),h-.012),.025,metal)
         }
         for(let k=1;k<12;k++){
           const t=lo+(hi-lo)*k/12
           near.bar(at(t,.13),at(t,h-.02),.015,metal)
         }
       }
       for(const t of supports(f,len)){
         box(main,t,.075,0,.025,.137,.025,metal)
         box(main,t,.014,0,.027,.024,.456,metal)
       }
       continue
     }
     if(kind==='belt'){
       if(!cones)cones=batch(group,material,new T.CylinderGeometry(.091,.196,.562,4))
       strip(main,.629,.056,.013,0xc63342)
       for(const t of supports(f,len)){
         const p=at(t,.342)
         cones(p.x,p.y,p.z,1,1,1,0xf5f4f0,angle+Math.PI/4)
         box(main,t,.034,0,.334,.067,.334,post)
         box(main,t,.629,0,.135,.15,.135,0x171a1c)
         box(near,t,.708,0,.139,.013,.139,0xece9e5)
         box(near,t,.725,0,.021,.029,.021,edge)
       }
       continue
     }
     if(kind==='swing'||kind==='pair'){
       const pair=kind==='pair',w=len/2
       for(const y of [.049,h*.50,h-.031])strip(main,y,.042,.047,post)
       wire(.052,h-.035)
       const legs=pair?[0,.062,w-.029,w+.029,len-.062,len]:[w,len]
       for(const t of legs)box(main,t,h*.5,0,.043,h,.047,post)
       if(f.startPost!==false&&!pair)box(main,0,h*.5,0,.083,h,.087,post)
       for(const t of pair?[.036,len-.036]:[0])for(const y of [.19,h-.188])box(near,t,y,0,.093,.077,pair?.066:.18,edge)
       if(f.hinge){
         // 取り付け側の支柱と開き戸をつなぐ。間の接触判定は両方の柱の半径内。
         const [hx,hz]=fences.find(a=>a.id===f.hinge).points[0]
         for(const y of [.19,h-.188])near.bar(at(0,y),new T.Vector3(hx,(ground(hx,hz)??0)+y,hz),.043,edge)
       }
       if(pair){
         for(const t of [w/2,len-w/2])box(main,t,h*.802,0,w-.084,.026,.036,edge)
         for(const dir of [-1,1]){
           box(main,w+dir*.16,.637,.029,.239,.265,.023,0xb8bdbe)
           for(const a of [-.098,.098])for(const b of [-.105,.105])box(near,w+dir*.16+a,.637+b,.045,.016,.016,.009,post)
         }
         box(main,w+.485,.782,.048,.394,.304,.017,0xeeeae1)
         box(main,w+.485,.761,.059,.357,.244,.007,0xdabe7e)
         box(main,w+.485,.864,.064,.358,.052,.004,0xefece7)
         box(main,w+.485,.568,.04,.294,.152,.01,0xf1eddf)
         box(main,w+.485,.568,.047,.239,.112,.005,0x388f7f)
         noEntry(near,at,w+.485,.776,.069)
       }else if(f.sign){
         box(main,.351,.884,.038,.419,.293,.015,0x413d41)
         box(near,.351,.933,.05,.102,.081,.013,0xb84244)
       }
       continue
     }
     if(kind==='screen'){
       strip(main,1.01,1.95,.058,dark)
       strip(main,h-.01,.034,.079,cap)
       strip(near,.055,.061,.073,edge)
       const n=Math.max(1,Math.round(len/.5))
       for(let j=0;j<n;j++)box(near,j*len/n,1.01,0,.014,1.946,.067,edge)
       if(face&&i===1)plaque(main,near,at,angle,.51*len,face,Math.min(.79,len-.09))
       if(face&&i===points.length-1)plaque(main,near,at,angle,len-1.03,face,1.05)
     }else if(kind==='leaf'){
       // 門端の幕、寄せた可動枠の斜材と接地脚。通過帯は別の折線の端まで開けておく。
       const n=Math.max(1,Math.round(len/1.02)),w=len/n
       const front=i===1?face:-face
       strip(main,1.035,1.835,.064,i===1?dark:face>0?0xab9077:0x454145)
       if(i>1&&face<0)strip(main,.337,.425,.073,0x67423e)
       for(const y of [.138,1.96])strip(main,y,.046,.12,metal)
       if(i>1)strip(near,.64,.035,.11,metal)
       for(let j=0;j<n;j++){
         const a=j*w+.025,b=(j+1)*w-.025
         if(i>1)near.bar(at(a,.69,.052*front),at(b,1.86,.052*front),.03,metal)
         box(near,a+.056,.101,0,.082,.155,.206,metal)
         box(near,a+.056,.046,0,.102,.092,.078,post)
       }
     }else if(kind==='fold'){
       // Kaze-05の伸縮柵。手前は重なった縦枠、奥は広がった交差材。撮影時は閉じた状態。
       const n=i===1?19:12
       for(let j=0;j<n;j++){
         const a=j*len/n,b=(j+1)*len/n
         for(const d of [-.143,.143]){
           main.bar(at(a,.19,d),at(b,.86,d),.032,edge)
           near.bar(at(a,.86,d-.025),at(b,.19,d-.025),.032,edge)
           box(main,a,h*.5,d,.046,h-.08,.04,post)
         }
         box(main,a,h-.035,0,.047,.055,.34,edge)
         box(near,a,.116,0,.043,.055,.34,post)
         box(near,(a+b)*.5,.525,-.189,.058,.059,.023,cap)
         for(const d of [-.136,.136])box(near,a,.056,d,.069,.107,.05,edge)
       }
       box(main,0,h/2,0,.103,h,.344,edge)
       if(i===points.length-1)box(main,len,h/2,0,.122,h,.363,post)
       continue
     }else{
       const base=kind==='low'?.034:.137,top=h-(kind==='low'?.022:.047)
       for(const y of [base,top])strip(main,y,.029,.039,post)
       if(kind==='low')for(const t of [1/3,2/3])strip(near,base+(top-base)*t,.012,.012,post)
       wire(base,top)
     }
     const wide=kind==='leaf',n=f.posts?f.posts.length+1:Math.max(1,Math.round(len/(wide?1.02:2)))
     for(let j=0;j<=n;j++){
       if(i===1&&j===0&&f.startPost===false||i===points.length-1&&j===n&&f.endPost===false)continue
       const t=f.posts&&j>0&&j<n?f.posts[j-1]:j*len/n,p=at(t,0),k=Math.round(p.x*100)+'/'+Math.round(p.z*100)
       if(locations.has(k))continue
       locations.add(k)
       // 目隠しの内部支柱は舞台裏側。表面には目地、端部には見切りを残す。
       const seam=kind==='screen'&&j>0&&j<n
       const d=seam?-.049*(face||1):0
       box(main,t,h*.5,d,.051,h,wide?.103:seam?.038:.063,wide?metal:post)
       if(!wide){
         box(near,t,.045,d,.134,.09,.128,cap)
         box(near,t,h-.012,d,.064,.035,.073,cap)
       }
     }
   }
 }
 group.name=['舞台両袖の目隠しと開放枠','舞台裏の目隠しと西の設備囲い','物販棟裏と団体西Aの機器、海側の門','西ゲート側の設備囲い','北のトイレ5と飲食棟裏の低い金網','北西の海側の網、伸縮柵と離着陸場の折返し','西物販棟の外の可動間仕切り','208棟出口の脇の仮設ひも','西Cの伸縮柵','西A海側の両開き枠','西A海側の三つの白いコーン',null,'D-7降車場の仮設ポールと赤いベルト'][index]
 detail.name=group.name+' 近接部材'
 main.add().name=group.name+' 骨組み';main.close()
 near.add().name=detail.name+' 桟と脚';near.close()
 if(cones){cones.add().name='海側の門の手前の白い台形コーン';cones.close()}
 group.add(detail)
 const net=xyz.length?wirePanel(light,xyz,attrs,group.name+' 網'):null
 if(net)group.add(net)
 parent.add(group)
 const r=mobile?48:80
 function distance(p){return Math.max(0,bounds.min.x-p.x,p.x-bounds.max.x)**2+Math.max(0,bounds.min.z-p.z,p.z-bounds.max.z)**2}
 detail.visible=false
 function update(p){
   const d=distance(p)
   detail.visible=d<(r+(detail.visible?8:0))**2
   if(net)net.visible=d<96*96
   if(index===12)for(const m of group.children)if(m!==detail)m.visible=d<140*140
 }
 update.group=group
 return update
}
export function siteFences(scene,light,mobile,ground,byGroup){
 if(installed.has(scene))return installed.get(scene)
 const material=light.material(5,null,[1,1,1])
 const updates=[0,1,2,3,4,5,6,7,8,9,10].map(i=>build(scene,light,material,i,ground,mobile))
 updates.push(buildYard(scene,light),build(scene,light,material,12,ground,mobile))
 const hasAlley=()=>byGroup['0']?.hi?.some(m=>m.name==='東ゲート 東棟3通路側 建具'&&m.visible&&m.parent===scene)
 // 通常は両面の記録と同じ閉じた姿。開放の運用指定があれば門柱に手を加えず中央だけを除外する。
 const visible=i=>updates[i].group.visible
 const set=(i,on)=>{updates[i].group.visible=on}
 const api={blocked:fenceContacts(hasAlley,visible),
   setWestDropVisible(value){set(12,value!==false)},
   setRearCordVisible(value){set(7,value!==false)},
   setArenaGateOpen(value){set(6,value!==true)},
   setWestFoldOpen(value){set(8,value!==true)},
   setWestSeaGateOpen(value){set(9,value!==true);set(10,value!==true)},
   setWestSeaBeltVisible(value){set(10,value!==false&&visible(9))},
   update(p){for(const u of updates)u(p)}
 }
 installed.set(scene,api)
 return api
}
