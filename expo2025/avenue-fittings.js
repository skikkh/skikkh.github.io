import {moverRoute} from './east-plaza-posts.js'
import {observedTerminal} from './guide-display.js'
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'

// 地上植樹候補から外した12点。西側の2点は同じ案内面の左右として扱う。
// 点群は水平10cm・鉛直15cm。角度は水平面のX軸からZ軸へ、寸法はm。
const iron=0x333436,foot=0x555454,white=0xe5e6e5
function frame(S,x,z,a){
 const c=Math.cos(a),s=Math.sin(a)
 const p=(u,v,y=0)=>new T.Vector3(x+c*u-s*v,y,z+s*u+c*v)
 const box=(u,y,v,w,h,d,t,pitch=0,put=S.bar)=>{
   const q=p(u,v)
   put(q.x,y,q.z,w,h,d,t,-a,pitch)
 }
 const occlude=(u,v,w,d,alpha=.39)=>{
   const q=p(u,v)
   S.contact(q.x,q.z,w,d,alpha,-a)
 }
 // 外周歩道が加える人体半径24.5cmはここでは加算しない。
 const stop=(u,v,b,l,r)=>S.stop(p(u,v),p(b,l),r)
 return {p,box,occlude,stop}
}

// 協会周囲293の正面。距離値と反対面の細字は未同定。
function bus(ctx,x,y,r){
 ctx.save();ctx.translate(x,y);ctx.scale(r/20,r/20)
 ctx.beginPath();ctx.arc(0,0,18.5,0,Math.PI*2);ctx.lineWidth=2
 ctx.strokeStyle=ctx.fillStyle='#24262a';ctx.stroke()
 ctx.fillRect(-13,-7,26,12)
 for(const u of [-8,8]){
   ctx.beginPath();ctx.arc(u,6,2.5,0,Math.PI*2);ctx.fill()
 }
 ctx.fillStyle='#fff'
 for(const u of [-11,-3,5])ctx.fillRect(u,-5,6,6)
 ctx.restore()
}
function directions(ctx){
 ctx.fillStyle='#f2f3f1';ctx.fillRect(0,0,320,736)
 const dark='#1e2023'
 function text(t,x,y,s,w,align='right',col=dark){
   ctx.fillStyle=col;ctx.font='bold '+s+'px "Hiragino Sans",sans-serif'
   ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillText(t,x,y,w)
 }
 function label(x,y,w,t){
   ctx.fillStyle='#9bcb50';ctx.beginPath();ctx.roundRect(x,y,w,56,28);ctx.fill()
   text('L',x+27,y+31,33,27,'center','#fff')
   text(t,x+w/2+17,y+31,t==='07'?31:22,w-53,'center','#fff')
 }
 function arrow(x,y,a,scale=1){
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(scale,scale)
   ctx.fillStyle=dark;ctx.beginPath()
   ctx.moveTo(-25,-3)
   for(const [u,v] of [[14,-3],[1,-17],[9,-17],[26,0],[9,17],[1,17],[14,3],[-25,3]])ctx.lineTo(u,v)
   ctx.fill();ctx.restore()
 }
 function toilets(x,y,r){
   ctx.save();ctx.translate(x,y);ctx.scale(r/121,r/121)
   const circle=(u,v,r)=>{ctx.beginPath();ctx.arc(u,v,r,0,Math.PI*2);ctx.fill()}
   ctx.fillStyle=dark;circle(0,0,121)
   ctx.fillStyle='#fff'
   for(const u of [-38,38]){
     circle(u,-64,11)
     ctx.beginPath();ctx.roundRect(u-15,-47,30,70,7);ctx.fill()
     if(u>0){
       ctx.beginPath();ctx.moveTo(u,-41);ctx.lineTo(u-25,25);ctx.lineTo(u+25,25);ctx.fill()
     }
     for(const side of [-1,1]){
       ctx.fillRect(u+8*side-6,20,12,56)
       ctx.beginPath();ctx.moveTo(u+12*side,-41)
       ctx.lineTo(u+20*side,-40);ctx.lineTo(u+side*(u>0?30:24),5)
       ctx.lineTo(u+side*(u>0?22:16),5);ctx.fill()
     }
   }
   ctx.restore()
 }
 arrow(270,38,0);label(127,86,170,'01-06, 08')
 text('トイレ',261,172,13,61);text('Toilets',261,184,8,58);toilets(282,175,13)
 text('e Mover ❶西ゲート北ターミナル',261,217,12,214);bus(ctx,282,221,14)
 text('e Mover West Gate North Terminal',261,229,8,157)
 text('かぜのひろば',221,258,9,65);text('風の広場',295,258,13,68);text('Wind Plaza',295,271,9,90)
 ctx.fillStyle='#787c80';ctx.fillRect(21,313,276,1)
 arrow(48,355,Math.PI);label(22,398,100,'07')
 arrow(160,449,-Math.PI/2,1.23);toilets(160,606,121)
}

// 平面の印刷だけを初回の近景表示時に作図する。深度パスでは生成しない。
function face(S,light,name,geometry,width,height,draw){
 const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
 mat.side=T.FrontSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
 const panel=new T.Mesh(geometry,mat)
 panel.name=name
 panel.onBeforeRender=(_r,_s,_c,_g,m)=>{
   if(m!==mat||tex.image)return
   const paper=document.createElement('canvas')
   paper.width=width;paper.height=height
   draw(paper.getContext('2d',{alpha:false}))
   tex.image=paper;tex.anisotropy=2;tex.needsUpdate=true
 }
 S.near.add(panel)
 return panel
}

// Kaze-53、54。06OC95773Aの6。正面は局所−U、貼紙は+V側。
function moverWest(S,light){
 const a=.617,{p,box,occlude,stop}=frame(S,-651.105,-407.545,a)
 box(0,.165,0,.423,.33,.91,foot)
 box(0,1.84,0,.48,3.02,1.01,white)
 for(const y of [.341,3.339])box(0,y,0,.498,.022,1.029,iron)
 for(const v of [-.498,.498])box(-.238,1.84,v,.022,3,.018,iron)
 occlude(0,0,.423,.91);stop(0,-.335,0,.335,.242)
 const panel=face(S,light,'西の店舗前・e Mover',new T.PlaneGeometry(.978,2.973),384,1152,ctx=>{
   ctx.fillStyle="#f3f4f6";ctx.fillRect(0,0,384,1152)
   ctx.strokeStyle='#363b42';ctx.lineWidth=10
   ctx.beginPath();ctx.moveTo(257,98);ctx.lineTo(129,98)
   ctx.moveTo(174,53);ctx.lineTo(129,98);ctx.lineTo(174,143);ctx.stroke()
   bus(ctx,192,254,77)
   ctx.save();ctx.translate(192,480);ctx.rotate(Math.PI/2)
   ctx.fillStyle='#31343b';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='500 77px sans-serif';ctx.fillText('e Mover',0,0,266);ctx.restore()
   // 298-0・298-4は第1列の緑。
   moverRoute(ctx,0,'#518469')
 })
 panel.position.copy(p(-.242,0,1.84));panel.rotation.y=-Math.PI/2-a
 // 298-4の短辺の掲示。文字・コードは載せない。
 box(0,1.798,.507,.441,.526,.005,0xd6dce4)
 for(const [y,h,t]of [[1.949,.014,0x858997],[1.78,.029,0xa7565c],[1.616,.15,0x859ab3]])box(0,y,.511,.437,h,.004,t)
}

function wayfinding(S,light){
 const a=.588
 const {p,box,occlude,stop}=frame(S,-694.002,-319.074,a)
 box(0,.19,0,.46,.38,1.16,foot)
 box(0,1.82,0,.516,2.82,1.23,white)
 box(0,3.247,0,.54,.034,1.246,iron)
 box(0,.395,0,.54,.032,1.246,iron)
 for(const v of [-.608,.608])box(.249,1.82,v,.035,2.82,.023,iron)
 occlude(0,0,.46,1.16);stop(0,-.47,0,.47,.264)
 const panel=face(S,light,'西交通南・L07案内',new T.PlaneGeometry(1.19,2.806),640,1472,ctx=>{ctx.scale(2,2);directions(ctx)})
 panel.position.copy(p(.261,0,1.82));panel.rotation.y=Math.PI/2-a
 const display=frame(S,-692.914,-320.68,a)
 display.box(0,1.105,0,.276,2.21,.814,white)
 display.box(.148,1.506,0,.022,1.400,.803,0x1b2027)
 // 294-0。同じ筐体の局所+Xだけ。293-1は別場面で切替順不明。
 observedTerminal(S.near,light,9,-692.914,-320.68,Math.PI/2-a,1.506,.162,.14)
 display.box(0,.017,0,.301,.034,.85,0xc9c9c9)
 display.occlude(0,0,.28,.82);display.stop(0,-.327,0,.327,.154)
}

// 灯柱3本の幕。高さ別の張り出し方向と色の傾向だけを反映。図柄は保留。
// 191-4、192-0と通りを歩く映像の東内の一枚。表と裏を同じ布の座標で持つ。
function eastCloth(u,v){
  const oval=(a,b,w,h)=>((u-a)/w)**2+((v-b)/h)**2<1
  if(oval(.59,.94,.303,.148)){
    if(oval(.54,.825,.095,.048))return 0x1634a3
    if(oval(.575,.869,.174,.085))return 0xf8faf9
  }
  if(oval(.32,.965,.554,.314))return 0x0296d4
  if(oval(.08,.499,.339,.173)){
    if(oval(.18,.437,.085,.044))return 0x184098
    if(oval(.208,.398,.151,.076))return 0xf4faf8
    return 0x0399d1
  }
  if(oval(.979,.406,.325,.204))return 0xf8d65e
  if(oval(.48,.235,.279,.154))return 0x82d5a5
  if(oval(.216,-.058,.219,.145))return 0x289daa
  return v<.34?0xb5e2af:0xcbebf7
}
function lamp(S,light,x,z,angles,tones,back){
 const a=angles[0],{p,box,occlude,stop}=frame(S,x,z,a)
 function pole(y,d,h,col){S.post(x,y,z,d,h,d,col)}
 pole(2.77,.17,5.54,iron);pole(.026,.292,.052,foot);pole(5.717,.069,.386,0x676665)
 pole(5.865,.156,.068,0x484a4c);pole(5.907,.604,.045,0xeee9da)
 pole(5.964,.69,.074,iron);pole(6.023,.54,.046,0x505054)
 pole(4.375,.214,.078,foot);pole(2.735,.204,.045,foot)
 S.post.bar(p(.04,0,4.382),p(.908,0,4.382),.037,iron)
 const end=angles.at(-1)
 S.post.bar(p(.077,0,2.735),new T.Vector3(x+.168*Math.cos(end),2.812,z+.168*Math.sin(end)),.009,iron)
 if(back){
   S.bar(x+.167,1.361,z-.165,.247,.53,.3,0x434649,.815)
   for(const y of [1.207,1.51])S.bar(x+.073,y,z-.073,.107,.039,.163,iron,.815)
   S.stop(p(0,0),new T.Vector3(x+.167,0,z-.165),.155)
 }
 occlude(0,0,.24,.24);stop(0,0,0,0,.122)
 // 西は実写926の下側と923の上端で確認した色の境だけを頂点色で近似。
 const palette={r:0xdf2447,b:0x047ec9,w:0xeeeeed}
 const warp=back?[
   'wwwwrrwww','wwrrwwrrw','wrwwrrrrw','rrwrrrwww','wwrrrwwww','wrrwwwwww',
   'wwwwwbbww','wwwwbbbwb','wwwbbwwbb','wwwbbbbbb','wwwwwwwww','bwwwwwwww',
   'bbwwbbwww','bbwbwbbww','bwwbbbbbb','wwwbbbbbb','wwwwbbbbw','rrwwwwwww'
 ]:null
 const pos=[],cols=[],idx=[],colsN=tones===eastCloth?24:back?9:4,rows=tones===eastCloth?47:back?warp.length:angles.length
 for(let j=0;j<rows;j++){
   const k=j*(angles.length-1)/(rows-1),b=Math.min(Math.floor(k),angles.length-2)
   const y=4.372-k*.39,t=angles[b]+(k-b)*(angles[b+1]-angles[b])
   for(let i=0;i<colsN;i++){
     const r=.168+.72*i/(colsN-1)
     pos.push(r*Math.cos(t),y,r*Math.sin(t))
     const hex=tones===eastCloth?eastCloth(1-i/(colsN-1),j/(rows-1)):warp?palette[warp[j][i]]:tones[j][i]
     cols.push((hex>>16)/255,((hex>>8)&255)/255,(hex&255)/255)
     const n=colsN*j+i
     if(i&&j)idx.push(n-colsN-1,n-colsN,n,n-colsN-1,n,n-1)
   }
 }
 const cloth=new T.BufferGeometry()
 cloth.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 cloth.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 cloth.setIndex(idx);cloth.computeVertexNormals()
 const face=new T.Mesh(cloth,light.material(5,null,[1,1,1],true))
 face.name='灯柱の幕';face.position.set(x,0,z);S.plot.add(face)
}

function shade(S,light){
 const {box,occlude,stop}=frame(S,327.51,-130.48,.29321)
 const wood=batch(S.plot,light.material(15,null,[1,1,1]))
 const plank=(u,v,slope,h,w,d)=>{
   const y=h/2
   box(u,y,v+y*slope,w,h*Math.hypot(1,slope),d,white,Math.atan(slope),wood)
 }
 // 上部中心線 v=0.782−0.614y。長短の材を横にずらして交差させる。
 for(let i=0;i<25;i++){
   const u=(i-12)*.152
   plank(u-.038,.782,-.614,3.61,.068,.103)
   plank(u+.038,-.619,.602,1.43,.068,.103)
 }
 for(let j=0;j<4;j++)box(0,.433,-.731+.092*j,3.804,.055,.084,white,0,wood)
 wood.add().name='55番柱外側・日除けと腰掛け'
 for(const u of [-1.672,0,1.672]){
   box(u-.038,.194,-.643,.042,.388,.05,foot)
   box(u-.038,.382,-.562,.042,.048,.408,foot)
   box(u+.038,.154,.543,.042,.308,.047,foot)
   // 座面直下から後脚までを一体にする。断面には桟の両端が見える。
   box(u-.038,.184,-.205,.042,.044,.89,foot)
   box(u+.038,.184,.382,.042,.044,.337,foot)
   box(u,.184,.23,.104,.04,.04,foot)
 }
 for(const [y,v] of [[.29,.658],[1.157,.136]])box(0,y,v,3.795,.04,.04,iron)
 for(const v of [-.617,.71])occlude(0,v,3.751,.106,.34)
 for(const v of [-.57,-.19,.19,.57])stop(-1.76,v,1.76,v,.228)
}

// 西ゲート北ターミナル。白標の両面、青い案内面、裏の小さな名札を1枚の作図面に収める。
function terminalPrint(S,light,grey,blue){
 const xyz=[],uv=[],indices=[]
 function quad(f,side,offset,y,w,h,x1,y1,x2,y2){
   const k=xyz.length/3
   for(const j of [-1,1])for(const i of [-1,1]){
     const q=f.p(side*i*w*.5,side*offset,y+j*h*.5)
     xyz.push(q.x,q.y,q.z);uv.push((i<0?x1:x2)/352,1-(j<0?y2:y1)/552)
   }
   indices.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 for(const s of [1,-1])quad(grey,s,.246,1.868,.977,3.04,2,2,174,548)
 quad(blue,1,.149,1.313,.946,1.882,180,2,350,338)
 // 1167.68秒・1170.75秒。背面名札と直下の通気部は区別する。
 quad(blue,-1,.149,2.043,.756,.163,194,361,336,392)
 quad(blue,-1,.149,1.832,.756,.157,194,404,336,435)
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));mesh.setIndex(indices)
 face(S,light,'西ゲート北・乗場案内',mesh,528,828,ctx=>{
   ctx.scale(1.5,1.5)
   const ink='#282c32',text=(t,x,y,size,max,col=ink)=>{
     ctx.font='bold '+size+'px "Hiragino Sans",sans-serif'
     ctx.fillStyle=col;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y,max)
   }
   ctx.fillStyle='#eeeeef';ctx.fillRect(0,0,352,552)
   bus(ctx,88,57,34)
   ctx.save();ctx.translate(88,164);ctx.rotate(Math.PI/2)
   text('e Mover',0,0,34,148);ctx.restore()
   ctx.fillStyle='#b1b3b6';ctx.fillRect(49,258,78,1.5)
   ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.beginPath();ctx.arc(88,301,20,0,Math.PI*2);ctx.stroke()
   text('1',88,302,25,28)
   const label='西ゲート北ターミナル',en='West Gate North Terminal'
   for(const [j,letter] of Array.from(label).entries()){
     const y=337+j*19.4
     if(letter==='ー'){ctx.fillStyle=ink;ctx.fillRect(97,y-7,1.8,14)}
     else text(letter,98,y,17,18)
   }
   ctx.save();ctx.translate(75,411);ctx.rotate(Math.PI/2)
   text(en,0,0,11,164);ctx.restore()
   ctx.fillStyle='#1262a7';ctx.fillRect(178,0,174,341)
   text('e Mover',265,16,13,109,'#edf6ff')
   for(const y of [43,376]){
     ctx.fillStyle='#f1f2f1';ctx.fillRect(194,y-15,142,31)
     ctx.strokeStyle='#7e94a7';ctx.lineWidth=.75;ctx.strokeRect(197,y-12,22,24)
     text('1',208,y-5,12,16,'#577446')
     bus(ctx,208,y+7,5)
     text(label,277,y-6,10,109);text(en,277,y+6,8,109)
   }
   ctx.fillStyle='#142f59'
   for(let x=198;x<334;x+=12)for(let y=406;y<434;y+=4)ctx.fillRect(x,y,8,1.6)
   // 320-0、320-4。青面の表、路線図、下欄。読めない時刻・運賃・コードは保留。
   ctx.fillStyle='#b3dfef'
   for(const [y,h] of [[82,68],[161,76],[247,65]])ctx.fillRect(197,y,137,h)
   ctx.fillStyle='#244f71';ctx.fillRect(197,151,137,9)
   ctx.fillStyle='#579fc5';ctx.fillRect(197,238,137,7)
   ctx.strokeStyle='#87bfd6';ctx.lineWidth=1
   for(const y of [102,121,136]){ctx.beginPath();ctx.moveTo(198,y);ctx.lineTo(333,y);ctx.stroke()}
   ctx.strokeStyle='#478aaf';ctx.lineWidth=2.6;ctx.lineJoin='round';ctx.beginPath()
   ctx.moveTo(237,167)
   for(const [u,v] of [[220,190],[243,203],[239,207],[257,221],[274,231],[296,228],[304,223],[298,216],[317,197],[311,191],[285,181],[276,186],[258,180],[251,187]])ctx.lineTo(u,v)
   ctx.stroke()
   ctx.strokeStyle='#94c9da';ctx.lineWidth=1.5
   ctx.beginPath();ctx.ellipse(271,204,18,13,.35,0,2*Math.PI);ctx.stroke()
 })
}

function terminal(S,light){
 const a=.588
 // 低い仕切りと上屋の足。隣の柱や屋根へは延ばさない。
 const rail=frame(S,-603.941,-501.616,1.853)
 for(const [u,d] of [[-.28,.108],[.29,.106],[.501,.07]]){
   const p=rail.p(u,0)
   S.post(p.x,.602,p.z,d,1.204,d,iron)
   const width=u>.4?.14:.238
   S.post(p.x,.017,p.z,width,.034,width,foot)
   rail.occlude(u,0,.19,.19)
 }
 rail.stop(-.28,0,.484,0,.08)
 const pier=frame(S,-600.133,-501.829,a)
 S.post(-600.133,1.141,-501.829,.222,2.282,.222,iron)
 pier.stop(0,0,0,0,.144);pier.occlude(0,0,.223,.226)
 // 協会周囲320-4では上端に灰色の覆い。内部の機構は未同定。
 const x=-601.376,z=-499.955,base=frame(S,x,z,a)
 S.post(x,.41,z,.102,.82,.102,foot)
 const pos=[],idx=[],sides=24
 for(const [y,r,v] of [[.377,.193,-.02],[.49,.19,-.02],[.65,.123,-.03],[.695,.09,-.03],[.74,.086,-.03],[.845,.224,-.03],
   [.94,.274,-.022],[1.09,.302,-.018],[1.21,.301,-.01],[1.337,.265,.012],[1.435,.23,.055],[1.49,.195,.099],[1.537,.089,.121]]){
   for(let j=0;j<sides;j++){
     const angle=j*Math.PI*2/sides+.34*y,k=pos.length/3,l=k-j+(j+1)%sides
     const dr=r*(.95+.05*Math.cos(7*angle+3*y))
     pos.push(dr*Math.cos(angle),y,v+dr*Math.sin(angle))
     if(k>=sides)idx.push(k-sides,k,l,l,l-sides,k-sides)
   }
 }
 const last=pos.length/3
 pos.push(0,1.54,.122,0,.388,-.02)
 for(let i=0;i<sides;i++){
   const j=(i+1)%sides
   idx.push(last-sides+i,last,last-sides+j,i,j,last+1)
 }
 const profile=new T.BufferGeometry()
 profile.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 profile.setIndex(idx);profile.computeVertexNormals()
 const body=new T.Mesh(profile,light.material(13,null,[.718,.73,.77]))
 body.position.set(x,0,z);body.rotation.y=-a;body.name='西交通・灰色の覆い'
 S.plot.add(body);base.stop(0,0,0,0,.313);base.occlude(0,0,.206,.206)
 const blue=frame(S,-598.778,-498.185,a)
 blue.box(0,.184,0,.141,.368,.154,foot)
 blue.box(0,.348,0,.218,.099,.214,iron)
 blue.box(0,1.313,0,.972,1.914,.29,0x164988)
 blue.stop(-.402,0,.402,0,.145);blue.occlude(0,0,.348,.2)
 const grey=frame(S,-598.418,-496.866,a)
 grey.box(0,.16,0,.98,.32,.445,foot)
 grey.box(0,1.868,0,1.022,3.096,.485,0xd8d9db)
 for(const u of [-.501,.501])grey.box(u,1.868,0,.022,3.096,.495,foot)
 for(const y of [.33,3.406])grey.box(0,y,0,1.04,.024,.51,iron)
 terminalPrint(S,light,grey,blue)
 grey.stop(-.414,0,.414,0,.244);grey.occlude(0,0,.98,.445)
}

// West-15、隣接933、940。短辺の図中の細字と距離の数字は未確定。
function westPassage(S,light){
 const a=1.85179,{p,box,occlude,stop}=frame(S,-406.775,-173.82,a)
 box(0,.157,0,.86,.314,.4,iron)
 box(0,1.82,0,1,3.016,.48,white)
 for(const y of [.318,3.32])box(0,y,0,1.016,.022,.49,iron)
 for(const i of [-1,1]){
   for(const j of [-1,1])box(.493*i,1.82,.235*j,.017,3,.017,iron)
   const panel=face(S,light,'西通路・乗場誘導'+i,new T.PlaneGeometry(.972,2.974),320,960,c=>{
     c.fillStyle='#f2f4f6';c.fillRect(0,0,320,960)
     c.save();c.translate(160,72);c.scale(i,1)
     c.strokeStyle='#242931';c.lineWidth=10;c.beginPath();c.moveTo(-54,0);c.lineTo(54,0)
     c.moveTo(15,-36);c.lineTo(54,0);c.lineTo(15,36);c.stroke();c.restore()
     bus(c,160,210,64)
     c.save();c.translate(160,421);c.rotate(Math.PI/2)
     c.fillStyle='#202631';c.font='500 64px sans-serif';c.textAlign='center';c.textBaseline='middle'
     c.fillText('e Mover',0,0,243);c.restore()
     // 932-0・933-2と940-0は第2列の青。
     moverRoute(c,1,'#386bad')
   })
   panel.position.copy(p(0,.243*i,1.82));panel.rotation.y=(i<0?Math.PI:0)-a
 }
 const side=face(S,light,'西通路・短辺の掲示',new T.PlaneGeometry(.43,.51),180,212,c=>{
   c.fillStyle='#eef0f2';c.fillRect(0,0,180,212)
   c.fillStyle='#59616e';c.fillRect(0,0,180,5);c.fillRect(0,99,180,2)
   for(const [y,col] of [[110,'#cf4256'],[192,'#235a9f']]){
     c.fillStyle=col;c.beginPath();c.moveTo(0,y);c.lineTo(180,y-9);c.lineTo(180,y+12);c.fill()
   }
   c.fillStyle='#589acd';c.beginPath();c.moveTo(0,142);c.lineTo(92,175);c.lineTo(0,206);c.fill()
 })
 side.position.copy(p(.503,0,1.365));side.rotation.y=Math.PI/2-a
 occlude(0,0,.9,.43);stop(-.26,0,.26,0,.24)
}

// 932-0の格子面と933-0の赤い面は同じ車輪付き設備。発光・再生は確認なし。
function westPanel(S,light){
 const a=2.0281,{p,box,occlude,stop}=frame(S,-412.736,-169.399,a)
 const dark=0x17191e,cream=0xe9dac9,red=0xb21b44
 box(0,1,.0,1.53,1.49,.1,dark)
 box(0,.309,-.41,1.53,.14,.78,dark)
 box(0,.418,-.41,1.4,.041,.71,cream)
 box(0,.442,-.402,1.4,.013,.674,red)
 box(0,.958,-.064,1.4,1.06,.035,cream)
 box(0,.958,-.089,1.4,1,.017,red)
 box(.54,1.26,-.1,.225,.3,.006,0x5cacca)
 box(-.463,1.365,-.1,.362,.144,.006,white)
 box(0,1.83,-.09,.55,.2,.25,dark)
 box(0,1.969,-.5,1.55,.07,1.085,dark,.231)
 box(0,2.012,-.5,1.45,.024,1.04,0xb6bdc0,.231)
 S.post.bar(p(0,-.21,1.765),p(-.08,-.32,1.505),.117,white)
 S.post.bar(p(-.08,-.32,1.505),p(-.124,-.38,1.363),.203,0xd3d5d4)
 for(const i of [-1,1]){
   const u=i*.742
   S.post.bar(p(u,0,.18),p(u,0,1.84),.062,dark)
   S.post.bar(p(u,-.704,.16),p(u,-1,2.092),.06,dark)
   S.post.bar(p(u,-.78,.73),p(u,-.06,.73),.038,dark)
   box(u,.416,-.42,.055,.096,.81,dark)
   box(.656*i,1.68,.054,.145,.056,.008,0x4687a8)
 }
 for(const v of [0,-.668]){
   box(-.745,.138,v,.054,.276,.054,dark)
   box(.691,.113,v,.226,.092,.226,dark,Math.PI/2,S.post)
   box(.691,.113,v,.117,.096,.117,foot,Math.PI/2,S.post)
 }
 const panel=face(S,light,'西通路・黒い格子面',new T.PlaneGeometry(1.345,1.075),512,408,c=>{
   c.fillStyle='#c0c5cc';c.fillRect(0,0,512,408)
   c.fillStyle='#797e84';c.fillRect(9,8,494,392)
   for(let i=0;i<8;i++)for(let j=0;j<6;j++){
     const x=10+i*61.6,y=9+j*65.2
     c.fillStyle='#101219';c.fillRect(x,y,60,63.8)
     c.fillStyle='#373c42';for(let k=1;k<3;k++)c.fillRect(x+20*k,y,1,63)
   }
 })
 panel.position.copy(p(0,.056,1.052));panel.rotation.y=-a
 occlude(0,-.36,1.5,.85);stop(-.361,-.36,.361,-.36,.425)
}

export function avenueFittings(section,light){
 section('西通路・乗場と可搬設備',S=>{westPassage(S,light);westPanel(S,light)})
 section('西の店舗前・乗場への誘導',S=>moverWest(S,light))
 section('西交通南・案内2基',S=>wayfinding(S,light))
 section('西交通東・乗場の端',S=>terminal(S,light))
 // 55番柱外側は crossed-bamboo.js の実測列で描画・接触を扱う。
 section('西門東・灯柱',S=>lamp(S,light,-492.96,-205.69,[1.59,1.47,1.34,1.27,1.24],null,true))
 section('東内・灯柱',S=>lamp(S,light,258.292,-100.954,[1.02,.96,.95,.96,.97],eastCloth))
 section('東門南・灯柱',S=>lamp(S,light,439.31,-82.29,[-.27,-.09,.01,.13,.19],[
   [0xbfc3d9,0xb4c0d5,0xb8baca,0xbecad0],[0x848ea9,0x9192b1,0x968ca2,0xaca7b8],
   [0xb6b8c2,0xc099a4,0xd8c4d0,0xd8c5d2],[0xb76f68,0xcb9cab,0xd2c1ca,0xc8c6c1],
   [0xba605c,0xad6868,0xcfbaba,0xd6dbd4]]))
}
