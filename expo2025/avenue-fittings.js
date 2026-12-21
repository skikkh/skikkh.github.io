import {westRingGuide} from './west-ring-guide.js'
import {westPlazaGuide} from './west-plaza-guide.js'
import {mapPanelFocus} from './map-panel-focus.js'
import {seatWood,stockMesh} from './seat-rows.js'
import {westGatePage} from './ring-directory.js'
import {fixedPrint} from './static-memory.js'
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
function face(S,light,name,geometry,width,height,draw,fixed=false){
 const tex=new T.Texture(),mat=light.material(10,tex,[1,1,1])
 mat.side=T.FrontSide;mat.polygonOffset=true;mat.polygonOffsetFactor=-1;mat.polygonOffsetUnits=-2
 const panel=new T.Mesh(geometry,mat)
 panel.name=name
 panel.onBeforeRender=(_r,_s,_c,_g,m)=>{
   if(m!==mat||tex.image)return
   const paper=document.createElement('canvas')
   paper.width=width;paper.height=height
   draw(paper.getContext('2d',{alpha:false}))
   tex.image=paper;if(fixed)fixedPrint(tex);tex.anisotropy=2;tex.needsUpdate=true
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

// 06OC95870B・871BとWest-40。2基の地図は互いに別で、見えた面だけ作図。
function westGateSigns(S,light){
 const focus=mapPanelFocus(globalThis.matchMedia?.('(max-width: 800px), (pointer: coarse)')?.matches)
 S.near.userData.westGuideFocus=focus
 function focusMap(panel,w,h,draw){
   focus.add(panel,scale=>{
     const canvas=document.createElement('canvas')
     canvas.width=Math.round(scale*w);canvas.height=Math.round(scale*h)
     draw(canvas.getContext('2d',{alpha:false}))
     return canvas
   })
 }
 for(const [x,z,a,k,sign] of [[-600.791,-240.955,.581,'奥',1],[-592.432,-234.784,2.231,'手前',-1]]){
   const {box,p,occlude,stop}=frame(S,x,z,a)
   box(0,.15,0,1.62,.3,.815,0x414351)
   box(0,1.347,0,1.756,2.08,.904,white)
   for(const y of [.309,2.389])box(0,y,0,1.766,.024,.914,iron)
   for(const i of [-1,1])for(const j of [-1,1])box(.871*i,1.347,.445*j,.02,2.06,.021,iron)
   const front=face(S,light,'西門・地図'+k,new T.PlaneGeometry(1.717,2.044),896,1024,c=>westGatePage(c,k),true)
   front.position.copy(p(0,-.455,1.347));front.rotation.y=Math.PI-a
   const info=face(S,light,'西門・案内記号'+k,new T.PlaneGeometry(.865,2.044),352,816,c=>westGatePage(c,'短辺'),true)
   info.position.copy(p(.881*sign,0,1.347));info.rotation.y=sign*Math.PI/2-a
   focusMap(front,896,1024,c=>westGatePage(c,k))
   focusMap(info,448,1024,c=>westGatePage(c,'短辺'))
   stop(-.426,0,.426,0,.452);occlude(0,0,1.64,.83)
 }
 // 同日の測量には残らない手前の仮設札。957-0の四隅と反対の脚で推定。
 const a=-1.024,{box,p,occlude,stop}=frame(S,-596.731,-240.34,a)
 const b=.312,h=1.318,tilt=Math.atan(b/h)
 for(const side of [-1,1]){
   for(const i of [-1,1]){
     S.bar.bar(p(i*.382,side*b,.014),p(i*.382,0,h),.032,white)
     occlude(i*.382,side*b,.053,.053)
   }
   box(0,.024,b*side,.761,.014,.016,white)
   box(0,.758,side*b*(1-.758/h),.738,1.085,.019,white,-side*tilt)
   box(0,.226,side*b*(1-.226/h),.775,.033,.032,white,-side*tilt)
 }
 box(0,h,0,.795,.036,.06,foot)
 box(0,.064,0,.448,.128,.24,0x767777)
 box(0,.15,0,.301,.044,.11,foot)
 const f=face(S,light,'西門・脚付掲示',new T.PlaneGeometry(.72,1.048),240,352,c=>{
   c.fillStyle='#f5f3f4';c.fillRect(0,0,240,352)
   c.fillStyle='#9e6c7c';c.fillRect(7,43,83,6)
   c.fillStyle='#504d5a';c.fillRect(55,56,18,13)
   c.fillStyle='#32749e';c.fillRect(5,139,230,16)
   c.fillStyle='#e5e7ec';c.fillRect(83,174,145,142)
   c.fillStyle='#d0d5df';c.fillRect(83,174,145,17)
 },true)
 f.position.copy(p(0,b*(1-.758/h)+.013,.758));f.rotation.set(-tilt,-a,0,'YXZ')
 stop(-.092,0,.092,0,.313);occlude(0,0,.45,.25)
}

// West-40は会期9月16日来場の記録から両方向の行先を作図。West-21は青帯の数字を継続照合。
function westGuide(S,light,gate){
 const [x,z,a,h]=gate?[-598.58,-239.8,.583,3.34]:[-334.008,-154.141,2.028,3.85]
 const {box,p,occlude,stop}=frame(S,x,z,a),y=(h+.328)/2
 box(0,.164,0,1.092,.328,.405,0x444650)
 const width=gate?1.159:1.2
 box(0,y,0,width,h-.328,.48,white)
 for(const t of [.329,h])box(0,t,0,width+.008,gate?.03:.023,.497,iron)
 for(const u of [-1,1])for(const v of [-.233,.233])box(u*(gate?.565:.593),y,v,gate?.032:.019,h-.33,.019,iron)
 occlude(0,0,1.12,.436);stop(-.36,0,.36,0,.24)
 const f=face(S,light,gate?'西門・誘導':'球体前・誘導',new T.PlaneGeometry(gate?1.099:1.163,h-.356),448,gate?1140:1328,gate?westPlazaGuide:c=>{
   c.fillStyle='#f5f5f5';c.fillRect(0,0,448,c.canvas.height)
   function arrow(x,y,t){
     c.save();c.translate(x,y);c.rotate(t);c.lineWidth=7;c.lineJoin='round'
     c.strokeStyle='#2a2c39';c.beginPath();c.moveTo(-32,0);c.lineTo(32,0);c.lineTo(6,-24);c.moveTo(32,0);c.lineTo(6,24);c.stroke();c.restore()
   }
   function badge(x,y,w,col,letter){
     c.fillStyle=col;c.beginPath();c.roundRect(x-42,y-42,w,84,42);c.fill()
     if(letter){c.fillStyle='#fff';c.font='bold 48px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(letter,x,y+2)}
   }
   const green='#89bc5e',blue='#36618d'
   function rule(y){c.fillStyle='#b7bac1';c.fillRect(24,y,400,2)}
     arrow(59,62,-Math.PI/2);badge(64,159,84,green,'L')
     rule(538);arrow(63,613,Math.PI);badge(65,700,181,blue,'W')
     rule(840);arrow(383,893,0);badge(288,977,137,blue,'W')
 },true)
 f.position.copy(p(0,-.243,y));f.rotation.y=Math.PI-a
 if(gate)S.near.userData.westGuideFocus.add(f,scale=>{
   const canvas=document.createElement('canvas')
   canvas.width=Math.round(1120*scale);canvas.height=Math.round(3072*scale)
   westPlazaGuide(canvas.getContext('2d',{alpha:false}))
   return canvas
 },3072)
}


// W07南の独立柱。West-44、06OC95871E。西口広場・よしもと前とは異なる柱。
function westRingPost(S,light){
 const a=1.575,x=-317.976,z=-187.918
 const {box,p,occlude,stop}=frame(S,x,z,a)
 const wide=1.164,depth=.476,h=3.862,base=.291,y=(h+base)*.5
 box(0,base*.5,0,1.061,base,.398,0x434551)
 box(0,y,0,wide,h-base,depth,white)
 for(const level of [base,h])box(0,level,0,wide+.016,.024,depth+.018,iron)
 for(const u of [-1,1])for(const v of [-1,1])box(.572*u,y,.231*v,.023,h-base,.023,iron)
 occlude(0,0,wide,depth);stop(-.346,0,.346,0,.238)
 const draw=c=>westPlazaGuide(c,westRingGuide)
 const f=face(S,light,'西・大屋根外の三段案内',new T.PlaneGeometry(1.12,3.55),184,584,draw,true)
 f.position.copy(p(0,.240,y));f.rotation.y=-a
 const focus=mapPanelFocus(globalThis.matchMedia?.('(max-width: 800px), (pointer: coarse)')?.matches)
 S.near.userData.westGuideFocus=focus
 focus.add(f,scale=>{
   const canvas=document.createElement('canvas')
   canvas.width=Math.round(968*scale);canvas.height=Math.round(3072*scale)
   draw(canvas.getContext('2d',{alpha:false}))
   return canvas
 },3072)
}

// 951-0の正面と951-1の斜め。一般施設207のガラス面の位置に合わせる。
// 入口、窓、厨房、店内の什器は変更しない。8枚を一つの近景メッシュにまとめる。
function westShopWindow(S,light){
 const angle=Math.atan2(-.667,-1),{p}=frame(S,-619.862,-213.754,angle)
 const xyz=[],uv=[],indices=[]
 const centers=[-9.15,-8.09,-6.984,-5.805,-4.647,-3.488,2.167,3.355]
 for(const [i,u]of centers.entries()){
   const w=[.93,.957,.913,1.005,1.034,1.012,.982,.996][i]
   const b=.117,h=i<3?1.236:i===7?1.826:2.148
   const start=xyz.length/3
   for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
     xyz.push(...p(u+(x-.5)*w,.013,b+y*h).toArray())
     uv.push((i*208+1+x*206)/1664,(1+y*(i<3?212:i===7?322:382))/384)
   }
   indices.push(start,start+1,start+2,start,start+2,start+3)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 face(S,light,'西門・店頭のメニュー',geo,1664,384,c=>{
   const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
   const oval=(x,y,w,h,color)=>{c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);c.fillStyle=color;c.fill()}
   const red='#bd2542',dark='#302b3b',cream='#fff6d7',green='#8db550',blue='#194f84'
   function title(s,x,y,size,col=dark,max=193){
     c.font='bold '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle'
     c.lineWidth=size*.07;c.strokeStyle=col===cream?dark:'#f2f2eb';c.strokeText(s,x,y,max)
     c.fillStyle=col;c.fillText(s,x,y,max)
   }
   function vertical(s,x,y,size,col){
     Array.from(s).forEach((k,i)=>title(k,x,y+i*size,size,col))
   }
   function bowl(x,y,r,fruit,base){
     oval(x,y+24*r,68*r,23*r,'#d1d9df')
     oval(x,y+14*r,60*r,29*r,base)
     oval(x,y,61*r,19*r,'#fcf3eb')
     oval(x,y-9*r,53*r,28*r,fruit)
     oval(x+4*r,y-26*r,41*r,18*r,fruit)
     oval(x-5*r,y-39*r,24*r,15*r,fruit)
     for(const [i,j]of [[-23,-29],[21,-19],[3,-42],[-5,-8]])oval(x+i*r,y+j*r,10*r,5*r,'#fffef374')
   }
   function cone(x,y,r,color){
     c.beginPath();c.moveTo(x-r*.62,y);c.lineTo(x+r*.62,y);c.lineTo(x,y+r*1.55);c.fillStyle='#ab7540';c.fill()
     for(let i=0;i<4;i++)oval(x,y-i*r*.34,r*(.72-i*.13),r*.35,color)
   }
   for(let i=0;i<8;i++){
     c.save();c.translate(i*208,0);c.beginPath();c.rect(0,0,208,384);c.clip()
     rect(0,0,208,384,'#b4dbe9')
     for(let x=0;x<208;x+=48)for(let y=0;y<384;y+=48){
       rect(x,y,24,24,'#f9f9f983');rect(x+24,y+24,24,24,'#f9f9f983')
     }
     rect(0,338,208,46,'#47883d')
     for(let x=0;x<208;x+=13){rect(x,338,7,46,'#87bc52');rect(x+1,338,2,46,'#acd476')}
     if(i===0){
       rect(42,222,114,104,'#eec354');rect(42,213,114,26,cream)
       for(let x=55;x<156;x+=26)oval(x,214,16,10,'#fff7eb')
       title('生',99,265,40,blue);vertical('生ビール',181,195,27,dark);title('Draft Beer',97,308,23)
     }else if(i===1){
       bowl(92,278,1.2,'#e7c376','#4b2730')
       for(const [x,y,col]of [[51,235,'#cf4b26'],[98,242,'#64332c'],[121,218,'#f4ad4a'],[69,253,'#f9d9aa']])oval(x,y,21,21,col)
       vertical('あんみつ',174,192,32,dark);title('Anmitsu',83,320,24,cream)
     }else if(i===2){
       bowl(97,277,1.18,'#fa8da6','#ae4854');oval(48,274,23,29,'#eede97')
       title('氷',164,198,37,red);vertical('かき氷',167,238,31,red);title('Shaved Ice',87,316,22,cream)
     }else if(i===3){
       rect(0,0,208,158,'#f4e7de')
       oval(85,62,75,40,cream);oval(101,62,55,33,'#945c38')
       vertical('カレーライス',176,18,17,dark);title('Curry rice',67,103,19)
       title('食事',50,138,40,red);title('メニュー',151,127,17);title('Meal',145,150,18)
       bowl(93,272,1.23,'#ebd578','#cdddd2');oval(82,239,24,11,red)
       vertical('冷やし中華',174,195,28,dark);title('Cold noodle',81,321,19)
     }else if(i===4){
       rect(0,0,208,337,'#e8cadd')
       for(let j=0;j<3;j++){
         rect(15,41+j*25,167,4,'#9b6a39')
         for(let k=0;k<4;k++)oval(35+k*30,43+j*25,15,14,j===0?'#c98d4e':'#a26634')
       }
       title('DANGO',74,106,22);vertical('だんご',179,40,22,dark)
       bowl(89,214,1.13,'#a79d63','#4d4850')
       for(const [x,y]of [[43,209],[75,175],[108,189]])rect(x,y,28,31,'#718346')
       vertical('わらびもち',173,154,26,dark);title('わらびもち',104,292,25);title('WARABI-MOCHI',102,320,19)
     }else if(i===5){
       rect(0,0,208,338,'#523c39');rect(0,0,208,76,'#322a3b')
       title('芭蕉堂',111,48,35,cream)
       oval(81,226,77,65,'#b88260');oval(66,253,58,20,'#7c5440')
       bowl(68,294,.79,'#899360','#533931');vertical('わらびもち',169,184,25,cream)
     }else if(i===6){
       title('氷',83,71,78,red);vertical('かき氷',175,28,28,red)
       rect(8,117,122,42,blue);title('TAKE OUT',69,141,19,cream,116)
       for(const [j,col]of ['#edb138','#99b660','#904936','#e2a53e','#cb454b','#98b95d'].entries())
         bowl(34+j%3*67,211+Math.floor(j/3)*76,.49,col,'#f7f4ed')
       bowl(167,142,.48,'#eed967',dark)
     }else{
       rect(0,61,208,79,blue);title('Souvenirs',111,109,29,cream)
       bowl(52,201,.68,'#af4747',cream);bowl(149,210,.55,'#e6b257',cream)
       cone(42,300,22,'#d8726e');cone(97,300,22,'#fcf2e7');cone(159,288,31,green)
     }
     c.restore()
   }
 },true)
 const windowAds=()=>{
 const xyz=[],uv=[],indices=[]
 // 949〜952。窓下・欄間・縦長を分け、間のガラスと扉を残す。
 const ads=[
  [ .51,2.43,2.17,.62,'芭蕉堂'],[-2.26,1.12,1.04,1.05,'餅'],[-1.22,1.12,.91,1.05,'餅'],
  [5.95,.46,.76,1.66,'べんとう'],[9.32,.36,.83,1.54,'おみやげ'],[12.47,.36,.83,1.54,'英'],
  [10.9,2.43,2.04,.62,'眉'],[17.05,.36,.86,1.54,'土産'],[18.65,2.43,2.03,.62,'眉'],
  [-20.5,.11,1.01,.87,'ソフト'],[-19.39,.11,1.01,.87,'氷'],[-18.28,.11,1.01,.87,'杯'],
  [-17.17,.11,1.01,.87,'肉'],[-16.06,.11,1.01,.87,'パン'],
  [-20.5,1.96,1.01,.37,'キン'],[-19.39,1.96,1.01,.37,'キン'],
  [-22.75,.12,.98,2.18,'DRY'],[-23.86,.12,.95,2.18,'果汁'],[-24.97,.12,.94,2.18,'柑橘'],
  [-26.12,.12,1.01,2.18,'カレー'],[-29.47,.12,1,2.18,'DRY'],[15.96,.1,.99,2.19,'販売中']
 ]
 const columns=8,rows=3
 for(const [i,[u,b,w,h]] of ads.entries()){
   const start=xyz.length/3
   for(const [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
     xyz.push(...p(u+(x-.5)*w,.025,b+y*h).toArray())
     uv.push(((i%columns)*144+2+x*140)/(columns*144),1-(Math.floor(i/columns)*272+270-y*268)/(rows*272))
   }
   indices.push(start,start+1,start+2,start,start+2,start+3)
 }
 const signs=new T.BufferGeometry()
 signs.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 signs.setAttribute('uv',new T.Float32BufferAttribute(uv,2));signs.setIndex(indices)
 face(S,light,'西店舗・欄間と連続広告',signs,columns*144,rows*272,c=>{
   const ink='#252029',gold='#edbb24',paper='#fff9e9'
   const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
   function dot(x,y,w,h,col,a=0){
     c.beginPath();c.ellipse(x,y,w,h,a,0,Math.PI*2);c.fillStyle=col;c.fill()
   }
   function word(t,x,y,h,col,w=134){
     c.font='bold '+h+'px sans-serif';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y,w)
   }
   function down(t,x,y,h,col){Array.from(t).forEach((s,i)=>word(s,x,y+i*h,h,col))}
   function cup(x,y,w,h,col){
     box(x-w/2,y,w,h,'#efe4c3');box(x-w*.45,y+3,w*.9,h-6,col)
     box(x-w*.34,y+5,w*.08,h-10,'#ffffff78')
     dot(x,y,w*.5,h*.07,paper);dot(x,y+h,w*.49,h*.04,'#d7bf91')
   }
   for(const [i,[,,,,tag]]of ads.entries()){
     c.save();c.translate(i%columns*144,Math.floor(i/columns)*272)
     c.beginPath();c.rect(0,0,144,272);c.clip()
     box(0,0,144,272,paper)
     if(tag==='販売中'){
       word('ミャクミャク',72,49,22,'#a22443')
       word('焼き',104,72,23,'#b5293f',66)
       word(tag,100,105,22,ink,82)
       box(28,151,73,31,'#cd193c')
       c.beginPath();c.moveTo(96,126);c.lineTo(139,166);c.lineTo(96,206);c.closePath();c.fill()
     }else if(tag==='眉'){
       for(const s of [-1,1]){
         dot(72+s*42,58,27,14,'#692524',s*.8)
         dot(72+s*41,172,29,34,'#889390',s*.83)
         dot(72+s*31,140,6,21,'#353b3d')
       }
     }else if(tag==='芭蕉堂'){
       box(0,0,144,272,'#302333')
       for(const s of [-1,1])dot(23+s*5,137,7,74,'#619673',s*.08)
       c.scale(1,3.5);word(tag,88,40,30,paper,93)
     }else if(tag==='おみやげ'||tag==='英'||tag==='土産'){
       const jp=tag==='おみやげ'
       if(jp)down(tag,72,63,50,ink)
       else word(tag==='英'?'SOUVENIRS':'おみやげ',72,47,tag==='英'?18:24,ink)
       const areas=['OSAKA','KYOTO','SHIGA','NARA','HYOGO','WAKAYAMA']
       areas.forEach((s,j)=>{
         const x=jp?(j<3?23:121):tag==='英'?72:39+66*(j%2)
         const y=jp?78+j%3*71:tag==='英'?82+j*33:174+Math.floor(j/2)*37
         c.beginPath();c.roundRect(x-(jp?15:tag==='英'?60:32),y-(jp?33:15),jp?30:tag==='英'?120:64,jp?66:30,14)
         c.fillStyle=gold;c.fill()
         if(tag==='土産'){
           c.fillStyle=gold;c.beginPath();c.roundRect(8+j*22,71,19,69,9);c.fill()
         }
         if(!jp)word(s,x,y,tag==='英'?14:10,ink,tag==='英'?113:60)
       })
     }else if(tag==='べんとう'){
       box(0,0,144,272,'#cc9937');down(tag,72,60,48,'#492615')
     }else if(tag==='キン'){
       box(0,0,144,272,'#a52134');c.scale(1,2.6);word(tag,72,54,65,paper)
     }else if(tag==='DRY'||tag==='杯'){
       const dry=tag==='DRY'
       if(dry)box(0,0,144,272,'#191920')
       cup(72,61,73,137,'#efac22')
       if(dry){word('DRY',72,76,23,'#972231');word('辛口〈生〉',72,239,18,'#cfecff')}
     }else if(tag==='カレー'){
       box(0,0,144,272,'#442327')
       for(let y=50;y<270;y+=83){
         dot(30,y,60,38,paper);dot(23,y,48,30,'#6e371f')
         for(let j=0;j<5;j++)dot(10+j*11,y+9*Math.sin(j),8,6,'#a55b32')
       }
       down('タンドリーチキン',116,31,26,gold);down('フェア',86,217,15,gold)
     }else if(tag==='果汁'||tag==='柑橘'||tag==='氷'||tag==='ソフト'){
       const split=tag==='果汁'||tag==='柑橘'
       box(0,0,144,272,'#284934')
       for(let j=0;j<10;j++)dot(j*16,24+18*Math.sin(j),18,19,j%2?'#799239':'#526c3c')
       c.save();if(split)c.scale(1,.52)
       dot(74,209,60,58,paper)
       for(let j=0;j<7;j++)dot(72,183-j*16,56-j*6,24,'#fff4da')
       if(tag==='柑橘'||tag==='氷'){
         for(let j=0;j<9;j++)dot(27+j%3*36,125+35*Math.floor(j/3)+12*Math.cos(j),17,19,j%2?'#ec8b20':'#f7b447')
       }else{dot(66,228,63,24,'#ad662d');dot(115,141,7,85,'#bf7b37',.16)}
       c.restore()
       if(split){box(0,145,144,127,'#e9e0c4');cup(82,174,55,86,gold);if(tag==='果汁')cup(36,164,40,93,'#bc2738')}
     }else if(tag==='パン'){
       dot(71,135,39,129,'#dba366',.4);dot(71,135,19,112,'#a74b22',.4)
       for(let j=0;j<7;j++)dot(40+j*10,213-j*26,18,5,'#fff3ce',.16)
     }else{
       const meat=tag==='肉'
       box(0,0,144,272,meat?'#442929':'#393332')
       dot(72,150,78,101,meat?'#78381e':'#dfbd8a')
       for(let j=0;j<9;j++)dot(23+j%3*48,93+57*Math.floor(j/3),21,26,meat?'#b76537':'#ac7541',.25)
     }
     c.restore()
   }
 },true)
 }
 windowAds()
}

// 西門のマーケット前。公式949〜953、964と現地の10cm点群。
// 門内の店の直線を基準にする。写真で見える座板の湾曲と脚、傘の骨の断面は推定。
function terraceGeometry(type){
 const xyz=[],uv=[],idx=[]
 const quad=(a,b,c,d)=>{
  let i=xyz.length/3
  for(const p of [a,b,c,d]){xyz.push(...p);uv.push(p[0],p[2])}
  idx.push(i,i+1,i+2,i,i+2,i+3)
 }
 function band(a,b){
  for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length
    quad(a[i],a[j],b[j],b[i])
  }
 }
 function cover(loop,centre){
  for(let i=0;i<loop.length;i++){
    const j=xyz.length/3
    for(const p of [centre,loop[i],loop[(i+1)%loop.length]]){xyz.push(...p);uv.push(p[0],p[2])}
    idx.push(j,j+1,j+2)
  }
 }
 function rect(x,y,z,w,d){
   return [[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d]]
 }
 function beam(x,y,z,w,h,d){
   const a=rect(x,y-h/2,z,w/2,d/2),b=rect(x,y+h/2,z,w/2,d/2)
   band(a,b);quad(...b);quad(...a.reverse())
 }
 if(type===0){
   // 各傘は独立した四角い膜が四枚。縫い目の中央は骨に沿い、辺の間にたわみを残す。
   const edge=r=>{
    const pts=[]
    for(let j=0;j<4;j++){
     const a=-j*Math.PI/2
     for(let i=-2;i<2;i++){
      const x=i*.5*r,z=r-(Math.abs(i)===1?.025:0)
      pts.push([Math.cos(a)*x-Math.sin(a)*z,2.895-.372*r-(i===0?0:Math.abs(i)===1?.068:.085),Math.cos(a)*z+Math.sin(a)*x])
     }
    }
    return pts
   }
   const edge1=edge(1.495),edge2=edge(.856)
   cover(edge2,[0,2.9,0]);band(edge1,edge2)
   band(edge1.map(([x,y,z])=>[x*.999,y-.027,z*.999]),edge1)
 }else if(type===1){
   // 木の卓。共通の木目を天板・幕板・脚に使う。
   beam(0,.724,0,.88,.042,1.26)
   for(const i of [-1,1]){
    beam(i*.379,.668,0,.036,.074,1.096)
    beam(0,.668,i*.563,.711,.074,.034)
    for(const j of [-1,1]){
     const a=rect(i*.389,0,j*.575,.018,.018),b=rect(i*.38,.706,j*.563,.029,.029)
     band(a,b)
    }
   }
 }else if(type===3){
   // 693-0の二人掛け。左右の座板は別々、長辺の木部を中央の脚で支える。
   for(const u of [-.27,.27]){
     const loop=(y,r)=>Array.from({length:14},(_,j)=>{
       const a=-j*Math.PI/7,c=Math.cos(a),s=Math.sin(a)
       return [u+.257*r*c*(1-.08*s),y+.017*c*c,.201*r*s*(1-.13*c*Math.sign(u))]
     })
     const low=loop(.398,.965),high=loop(.428,1)
     cover(high,[u,.421,0]);band(low,high);cover(low.reverse(),[u,.398,0])
   }
   // 薄くなる脚先と、湾曲した幕板の内側の抜けを残す。
   for(const v of [-.149,.149]){
     const path=[[-.542,.005,-.519,.005],[-.536,.162,-.495,.162],[-.508,.314,-.454,.247],[-.438,.39,-.391,.295],[-.277,.402,-.275,.315],[-.139,.39,-.155,.305],[-.063,.382,-.089,.261],[-.035,.382,-.043,.171],[-.014,.382,-.014,.005]]
     const seq=path.concat(path.slice(0,-1).reverse().map(([x,y,q,h])=>[-x,y,-q,h]))
     let prev
     for(const [x,y,q,h]of seq){
       const loop=[[x,y,v-.019],[q,h,v-.019],[q,h,v+.019],[x,y,v+.019]]
       if(prev)band(prev,loop)
       prev=loop
     }
   }
   for(const x of [-.36,.36])beam(x,.382,0,.058,.042,.342)
 }else{
   // 鞍形の座面。外周の曲線から、裏側へ回る四本脚を起こす。
   const rim=(h,f)=>Array.from({length:16},(_,i)=>{
    const a=-i*Math.PI/8,s=Math.sin(a),c=Math.cos(a)
    return [.292*f*c*(1.05-.15*s),h+.03*c*c+.008*s,.228*f*s*(1-.21*c)]
   })
   const a=rim(.397,.925),b=rim(.415,1),d=rim(.438,.964)
   cover([...a].reverse(),[0,.391,0]);band(a,b);band(b,d);cover(d,[0,.422,0])
   for(const i of [-1,1])for(const j of [-1,1]){
    let last
    for(const [x,y,z,w]of [[.254,.002,.17,.017],[.245,.22,.166,.02],[.206,.35,.129,.026],[.135,.406,.104,.033]]){
      const curr=rect(i*x,y,j*z,w,w*.94)
      if(last)band(last,curr)
      last=curr
    }
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return g
}
function westTerrace(section,light){
 const angle=Math.atan2(-.667,-1),rad=Math.PI/180
 const covers=[
  [-32.1,11.43,1],[-25.12,11.44,0.5],[-18.09,11.46,1.7],[-11.1,11.52,0.8],[-4.13,11.51,2],
  [2.75,11.52,-0.9],[47.3,11.55,1.5],[54.34,11.6,0.5],[61.85,8.9,2.1]
 ]
 const tables=[
  [-33.56,9.94,-2],[-33.42,12.57,2.8],[-30.86,10.11,-0.4],[-30.82,12.83,2.8],[-26.62,12.96,-0.4],
  [-26.34,10.06,2.8],[-23.73,10.2,-0.4],[-23.47,12.89,1.5],[-19.84,12.6,-0.4],[-19.75,10.22,-0.4],
  [-17.48,13.28,2.8],[-16.52,10.36,-0.4],[-12.48,10.35,-0.4],[-12.45,13.58,1.5],[-10.01,13.68,-0.4],
  [-9.78,10.26,-0.4],[-6.09,9.91,-2.4],[-6.03,11.21,-2.4],[-5.89,13.15,-2],[-2.85,13.42,-4.3],
  [-2.68,9.69,-0.4],[-2.59,11.38,-0.4],[-0.265,9.57,0.8],[-0.28,10.86,0.8],[-0.3,12.15,0.8],
  [-0.32,13.44,0.8],[2.75,13.48,-3.1]
 ]
 const seats=[
  [-34.36,9.72,-7],[-34.34,10.28,0],[-32.82,9.63,-4],[-32.78,10.22,3],[-34.25,12.24,0.8],
  [-34.27,12.8,7.8],[-32.49,12.29,3.8],[-32.55,12.88,-0.2],[-31.65,9.79,0.6],[-31.7,10.43,-3.4],
  [-30.07,9.81,3.6],[-30.06,10.39,-0.4],[-31.56,12.53,6.8],[-31.6,13.23,2.8],[-30.03,12.55,-1.2],
  [-30.08,13.17,5.8],[-27.44,12.68,-4.4],[-27.41,13.26,2.6],[-25.78,12.67,-1.4],[-25.82,13.21,-5.4],
  [-27.07,9.72,1.8],[-27.13,10.34,-2.2],[-25.53,9.86,4.8],[-25.6,10.47,0.8],[-24.6,9.91,1.6],
  [-24.57,10.5,-2.4],[-22.91,9.87,4.6],[-22.94,10.48,0.6],[-24.31,12.6,6.5],[-24.25,13.16,2.5],
  [-22.69,12.6,-1.5],[-22.72,13.2,5.5],[-20.73,12.44,-3.4],[-20.7,12.98,3.6],[-18.99,12.35,-0.4],
  [-19.08,12.97,-4.4],[-20.51,9.9,-0.4],[-20.59,10.48,-4.4],[-18.95,9.93,2.6],[-18.83,10.47,-1.4],
  [-18.43,13.01,5.8],[-18.49,13.59,1.8],[-16.65,13.08,-2.2],[-16.64,13.7,4.8],[-17.36,10.04,-5.4],
  [-17.31,10.64,1.6],[-15.7,10.02,-2.4],[-15.7,10.63,4.6],[-13.26,10.09,-2.4],[-13.31,10.65,4.6],
  [-11.71,10,0.6],[-11.65,10.61,-3.4],[-13.27,13.28,2.5],[-13.26,13.84,-1.5],[-11.66,13.32,5.5],
  [-11.65,13.88,1.5],[-10.76,13.4,3.6],[-10.77,13.99,-0.4],[-9.23,14.14,2.6],[-10.65,9.88,-4.4],
  [-10.66,10.46,2.6],[-8.96,9.95,-1.4],[-8.96,10.53,-5.4],[-6.9,9.61,-3.4],[-6.85,10.19,-7.4],
  [-5.26,9.57,-0.4],[-5.24,10.15,-4.4],[-6.82,10.91,-0.4],[-6.79,11.49,-4.4],[-5.29,10.93,2.6],
  [-5.27,11.54,-1.4],[-6.72,12.88,3],[-6.61,13.43,-1],[-5.09,12.9,-5],[-5.09,13.5,2],
  [-3.64,13.19,-7.3],[-3.63,13.76,-0.3],[-2.09,13.07,-4.3],[-2.03,13.71,-8.3],[-3.5,9.41,-0.4],
  [-3.51,9.95,-4.4],[-1.89,9.38,2.6],[-1.89,9.99,-1.4],[-1.82,11.06,-5.4],[-1.79,11.68,1.6],
  [-1.12,9.27,-4.2],[-1.06,9.79,2.8],[0.52,9.34,-1.2],[0.55,9.89,5.8],[-1.08,10.57,-1.2],
  [-1.11,11.18,5.8],[0.6,10.62,1.8],[0.53,11.18,-2.2],[-1.1,11.9,1.8],[-1.12,12.48,-2.2],
  [0.56,11.84,4.8],[0.48,12.44,0.8],[-1.09,13.12,4.8],[-1.1,13.79,0.8],[0.52,13.19,-3.2],
  [0.48,13.77,3.8],[1.93,13.24,-7.1],[1.99,13.88,-0.1],[3.5,13.22,-4.1],[3.52,13.77,-8.1]
 ]
 const benches=[
  [45.75,11.63,-88.5],[47.09,12.94,-0.4],[47.83,10.01,2.2],[48.73,11.6,88.4],[52.87,12.17,88],
  [54.33,10.26,-1.6],[54.34,13.07,1.5],[55.7,11.79,-89.1],[60.43,8.93,-87.2],[61.8,10.18,3.5],
  [61.85,7.89,-2.4],[63.18,8.94,-88.5]
 ]
 const panel=terraceGeometry(0),cloth=light.material(5,null,[.964,.953,.921])
 const honey=seatWood(light,[.665,.49,.393]),nut=seatWood(light,[.55,.36,.305])
 for(const storeSide of [true,false])section(storeSide?'西門・店舗前の木の卓と四連傘':'西門・広場側の四連傘と長椅子',S=>{
   const {p}=frame(S,-619.862,-213.754,angle)
   const coversHere=storeSide?covers.slice(0,6):covers.slice(6)
   const items=[]
   for(const [u,v,t] of coversHere){
     const c=p(u,v),a=angle+t*rad
     const {p:place,box,occlude,stop:edge}=frame(S,c.x,c.z,a)
     box(0,.146,0,1.159,.275,1.159,0x242329)
     occlude(0,0,1.16,1.16,.45)
     edge(-.12,0,.12,0,.55)
     S.post(c.x,1.344,c.z,.128,2.192,.128,0x19191e)
     box(0,2.391,0,.23,.142,.23,0x1b191c)
     for(const i of [-1,1])for(const j of [-1,1]){
       const x=1.53*i,z=1.53*j
       box(.285*i,.215,.285*j,.552,.278,.552,0x26262a)
       box(.285*i,.366,.285*j,.22,.048,.089,0x393a40,0,S.wire)
       const f=place(x,z)
       items.push([f.x,0,f.z,a,1,1,1])
       S.bar.bar(place(0,0,2.354),place(x,z,2.556),.058,0x211e21,.075)
       S.wire.bar(place(.04*i,.04*j,2.025),place(.64*x,.64*z,2.479),.035,0x252328)
       S.wire.bar(place(x,z,2.522),place(x,z,2.94),.047,0x232126)
       box(x,2.551,z,.145,.062,.145,0x1c1b21,0,S.wire)
       for(let k=0;k<8;k++){
         const dx=Math.round(Math.cos(k*Math.PI/4)),dz=Math.round(Math.sin(k*Math.PI/4))
         const y=k%2?2.241:2.323
         S.wire.bar(place(x,z,2.872),place(x+1.502*dx,z+1.502*dz,y),.021,0x221f20,.026)
         S.wire.bar(place(x,z,2.544),place(x+.427*dx,z+.427*dz,2.87+(y-2.87)*.285),.014,0x302e31)
       }
     }
   }
   stockMesh(S.plot,panel,cloth,items,'独立した四枚の白い膜')
   if(storeSide){
     const block=(rows,type,w,d,name,wood)=>{
       const poses=[]
       for(const [u,v,t] of rows){
         const loc=p(u,v),a=angle+t*rad
         poses.push([loc.x,0,loc.z,a,1,1,1])
         S.contact(loc.x,loc.z,w*.87,d*.85,type===1?.194:.251,-a,.004,type===1?.34:.193)
         const spread=(d-w)/2
         const dx=spread>=0?spread*Math.sin(a):spread*Math.cos(a),dz=spread>=0?spread*Math.cos(a):-spread*Math.sin(a)
         S.stop(new T.Vector3(loc.x+dx,0,loc.z-dz),new T.Vector3(loc.x-dx,0,loc.z+dz),Math.min(w,d)/2)
       }
       stockMesh(S.plot,terraceGeometry(type),wood,poses,name)
     }
     block(tables,1,.88,1.26,'店舗前・天板と細い四本脚',honey)
     block(seats,2,.552,.458,'店舗前・曲木の丸い腰掛け',nut)
   }else{
     const slats=[]
     for(const [u,v,t] of benches){
       const c=p(u,v),a=angle+t*rad
       const {p:place,box,occlude,stop:edge}=frame(S,c.x,c.z,a)
       for(let i=-1;i<=1;i++){
         const f=place(0,i*.152)
         slats.push([f.x,.423,f.z,a,1.86,.067,.146])
       }
       for(const s of [-.71,.71]){
         for(const t of [-.178,.178])box(s,.202,t,.059,.396,.041,0x424041)
         box(s,.03,0,.059,.04,.406,0x37363a)
       }
       occlude(0,0,1.82,.45,.234);edge(-.75,0,.75,0,.223)
     }
     stockMesh(S.plot,new T.BoxGeometry(),honey,slats,'広場側・木の長椅子')
   }
 })
}

// リング北、会期の周囲写真691〜702と床上の反射列。格子・店舗への通りを空ける。
// 連なる反射を標準の天板幅で割った推定。卓の3値は座面が手前と奥の両側。
function northernDining(section,light){
 const tables=[[-56.72,-337.31,-9.4,3],[-55.8,-341.63,12.0,3],[-55.23,-337.55,-9.4,3],[-54.55,-341.37,12.0,3],[-53.76,-344.33,12.6,3],[-53.3,-341.1,12.0,3],[-52.51,-344.05,12.6,3],[-51.96,-341.23,12.0,1],[-51.51,-337.56,-5.5,1],[-51.47,-340.08,10.7,2],[-51.29,-343.64,12.6,3],[-50.24,-337.81,-5.5,1],[-50.01,-343.49,12.6,3],[-49.96,-339.94,10.7,3],[-48.97,-337.94,-5.5,1],[-48.79,-343.08,12.6,3],[-47.86,-339.81,10.7,3],[-47.57,-342.67,12.6,3],[-42.21,-339.83,0.2,3],[-40.93,-339.82,0.2,3],[-40.74,-342.48,11.3,3],[-39.65,-339.82,0.2,3],[-38.25,-339.94,0.2,3],[-37.85,-342.27,1.8,3],[-37.59,-344.16,6.9,3],[-36.58,-341.96,1.8,3],[-36.32,-344.0,6.9,3],[-31.35,-340.25,-1.1,1],[-31.27,-342.41,7.9,3],[-30.76,-345.43,10.0,3],[-30.0,-342.23,7.9,3],[-29.83,-340.15,-1.1,1],[-29.5,-345.21,10.0,3],[-28.65,-343.5,12.3,1],[-27.37,-343.36,12.3,3],[-23.54,-341.81,13.4,1],[-23.14,-343.8,13.2,3],[-22.29,-341.51,13.4,3],[-21.05,-341.21,13.4,1],[-20.68,-344.04,15.7,3],[-20.55,-346.08,18.7,3],[-19.8,-340.92,13.4,1],[-19.48,-343.57,15.7,3],[-19.3,-345.79,18.7,3],[-12.6,-342.71,-0.9,3],[-11.32,-342.6,-0.9,3],[-11.31,-345.76,11.2,3],[-10.06,-345.51,11.2,3],[-10.04,-342.75,-0.9,3],[-7.03,-342.99,8.9,3],[-5.83,-342.4,8.9,3],[-5.42,-345.73,8.3,3],[-4.62,-343.81,8.4,1],[-4.13,-345.68,8.3,3],[-3.35,-343.62,8.4,3],[-2.87,-345.49,8.3,3],[-2.1,-343.31,8.4,3],[0.06,-342.75,5.2,3],[0.64,-345.01,10.2,3],[1.34,-342.64,5.2,3],[1.9,-344.78,10.2,3],[2.6,-342.39,5.2,3],[6.82,-344.09,95.2,3],[6.97,-342.79,95.2,3],[6.98,-341.5,95.2,3],[9.25,-341.61,96.6,3],[9.4,-342.88,96.6,3],[9.55,-344.15,96.6,3],[12.16,-342.8,94.0,3],[12.25,-344.08,94.0,3],[12.47,-341.5,94.0,3],[13.53,-347.12,20.4,3],[14.63,-344.41,93.5,3],[14.69,-343.13,93.5,3],[14.74,-341.84,93.5,3],[16.02,-346.48,20.4,3],[17.21,-342.7,95.9,3],[17.34,-343.97,95.9,3],[21.35,-340.66,3.7,1],[21.59,-343.3,15.7,3],[22.62,-340.58,3.7,1],[22.82,-342.95,15.7,3],[23.04,-345.38,27.0,1],[24.12,-344.67,27.0,3],[24.87,-340.46,4.5,1],[25.15,-342.45,20.2,3],[25.94,-344.64,20.5,3],[27.19,-340.28,4.5,1],[27.35,-342.35,18.7,2],[27.81,-344.66,20.5,3],[28.46,-340.18,4.5,1],[28.56,-341.94,18.7,1],[32.62,-340.33,7.7,3],[33.32,-342.29,6.9,3],[33.83,-339.76,7.7,1],[34.58,-342.01,6.9,3],[35.1,-339.59,7.7,1],[35.85,-341.85,6.9,3],[36.37,-339.42,7.7,1],[37.12,-341.7,6.9,3],[37.51,-343.92,18.4,3],[37.64,-339.25,7.7,1],[38.73,-343.52,18.4,3],[38.93,-339.21,7.7,1],[39.42,-341.25,12.6,3],[40.19,-339.03,7.7,1],[40.58,-340.58,12.6,1],[41.46,-338.86,7.7,1],[42.22,-341.48,26.2,3],[42.73,-338.69,7.7,1],[43.3,-340.79,26.2,3],[44.0,-338.52,7.7,1],[45.27,-338.35,7.7,1],[46.14,-341.12,18.8,3],[46.54,-338.18,7.7,1],[47.36,-340.7,18.8,3],[52.47,-339.78,105.8,3],[52.61,-338.29,105.8,3],[59.81,-336.33,13.6,1],[60.38,-338.83,14.6,3],[61.02,-335.9,13.6,1],[61.53,-340.55,14.7,3],[61.55,-338.24,14.6,3],[62.3,-335.73,13.6,1],[62.77,-340.22,14.7,3],[62.79,-337.92,14.6,3],[63.54,-335.43,13.6,1],[64.01,-339.9,14.7,3],[64.03,-337.6,14.6,3],[64.82,-335.26,13.6,1],[65.25,-339.57,14.7,3],[65.27,-337.28,14.6,3],[66.06,-334.96,13.6,1],[66.44,-336.69,14.6,3],[66.48,-339.25,14.7,3],[108.64,-323.97,18.6,1],[109.3,-326.05,18.6,3],[109.82,-323.44,18.6,1],[110.05,-327.92,18.6,3],[110.52,-325.64,18.6,3],[110.68,-330.1,18.6,3],[111.26,-327.51,18.6,3],[111.77,-322.99,19.3,3],[111.89,-329.69,18.6,3],[112.26,-325.02,19.3,3],[112.93,-326.99,19.3,3],[112.98,-322.57,19.3,3],[113.47,-324.6,19.3,3],[113.71,-328.96,19.3,3],[114.13,-326.57,19.3,3],[114.72,-324.3,19.3,3],[114.92,-328.54,19.3,3],[115.34,-326.15,19.3,3],[117.56,-322.74,111.0,3],[118.14,-323.89,111.0,3],[118.73,-320.97,110.3,3],[119.17,-322.18,110.3,1],[120.66,-319.72,110.7,3],[121.11,-320.92,110.7,3],[123.44,-321.37,111.0,3],[125.13,-318.25,111.5,3],[125.6,-319.44,111.5,3],[128.05,-319.65,111.9,3],[129.16,-316.54,112.2,3],[129.65,-317.73,112.2,3],[130.34,-318.99,112.2,3],[135.98,-316.82,22.3,3],[136.1,-314.15,23.4,3],[137.17,-316.33,22.3,3],[138.3,-313.26,23.9,3],[138.81,-315.43,26.8,3],[139.47,-312.74,23.9,3],[140.08,-317.29,18.9,3],[140.69,-312.18,24.3,3],[141.07,-314.37,20.4,3],[142.27,-313.93,20.4,3],[142.47,-311.22,24.6,3],[143.14,-316.02,17.5,3],[143.38,-317.48,17.4,1],[143.47,-313.48,20.4,3],[144.36,-315.64,17.5,3],[144.6,-317.1,17.4,1],[146.6,-309.42,22.5,3],[147.78,-308.93,22.5,3],[149.02,-310.69,20.6,3],[152.61,-305.81,22.6,1],[153.16,-308.26,15.6,2],[153.79,-305.32,22.6,3],[154.39,-307.91,15.6,3],[155.42,-310.32,12.7,3],[155.62,-307.57,15.6,3],[157.5,-303.76,16.3,0],[157.51,-304.66,18.5,1],[158.56,-306.56,15.6,3],[158.73,-304.25,18.5,1],[159.79,-306.22,15.6,3],[159.94,-303.84,18.5,3],[161.02,-305.88,15.6,3],[164.28,-300.09,13.9,3],[165.49,-299.65,13.9,3],[166.99,-299.33,17.3,3],[168.12,-301.6,13.2,3],[168.17,-298.82,17.3,3],[169.37,-301.31,13.2,3],[172.32,-295.42,29.3,3],[173.59,-294.07,28.8,1],[174.14,-297.84,28.3,3],[174.77,-293.56,28.8,1],[175.89,-292.95,28.8,1],[175.92,-295.29,30.8,3],[176.29,-297.52,24.8,3],[176.89,-299.65,19.7,3],[177.45,-296.98,24.8,3],[178.1,-299.22,19.7,3],[180.79,-291.2,24.9,3],[181.42,-293.25,22.7,3],[181.95,-290.66,24.9,3],[183.83,-292.44,22.2,3],[183.88,-289.07,29.6,3],[184.49,-294.78,21.1,3],[184.99,-288.44,29.6,3],[185.09,-297.16,12.8,3],[185.39,-291.2,22.6,3],[186.57,-290.71,22.6,3],[188.31,-284.85,27.5,1],[188.99,-286.26,21.4,1],[189.71,-288.53,23.3,3],[190.44,-283.4,25.0,1],[191.12,-287.75,19.7,3],[191.49,-290.65,21.6,3],[191.58,-285.23,24.9,3],[191.6,-282.86,25.0,1],[192.71,-287.33,19.7,3],[192.73,-290.3,21.6,3],[193.83,-291.4,19.7,1],[193.87,-289.71,21.6,3],[195.12,-291.22,19.7,3],[197.82,-280.51,21.3,3],[198.19,-283.49,18.0,3],[199.01,-280.05,21.3,3],[199.33,-285.45,17.1,3],[199.97,-277.15,33.8,1],[200.55,-285.08,17.1,3],[201.43,-279.0,30.8,3],[201.77,-284.7,17.1,3],[202.0,-286.53,19.2,3],[202.59,-280.97,28.8,3],[203.21,-286.11,19.2,3],[204.29,-273.49,34.8,1],[205.34,-275.43,25.7,3],[206.29,-277.51,20.6,3],[206.68,-272.09,33.2,1],[207.57,-274.41,19.1,3],[208.68,-270.64,37.6,1],[209.1,-278.59,19.9,3],[209.4,-272.77,25.5,3],[210.17,-274.85,23.4,3],[212.62,-268.45,29.5,3],[213.73,-267.82,29.5,3],[214.77,-273.42,19.2,3],[215.04,-270.3,24.5,3],[215.39,-267.07,31.0,3],[215.98,-273.0,19.2,2],[216.42,-266.3,31.0,3],[216.5,-269.26,21.8,3],[217.69,-268.79,21.8,3],[218.13,-272.26,19.9,3],[218.47,-274.6,19.6,3],[221.22,-261.11,32.3,3],[222.98,-263.35,25.4,3],[222.98,-266.27,19.0,3],[223.43,-260.39,18.6,3],[224.14,-265.72,19.0,1],[224.16,-268.13,18.0,3],[224.2,-262.91,25.4,3],[224.89,-270.53,18.8,3],[225.42,-267.86,18.0,3],[226.06,-269.99,18.8,3],[227.19,-260.02,22.1,3],[227.46,-257.41,20.6,3],[228.34,-254.66,22.9,3],[228.44,-262.21,20.2,3],[228.61,-256.84,20.6,3],[229.2,-259.45,20.4,3],[229.24,-264.36,20.0,3],[229.67,-266.45,19.9,3],[230.09,-261.6,20.2,3],[230.66,-263.84,20.0,3],[231.36,-265.98,19.9,3],[231.85,-251.62,23.7,3],[232.44,-253.63,22.7,3],[233.62,-253.13,22.7,3],[234.04,-251.31,28.0,2],[234.15,-257.32,23.3,3],[234.78,-259.95,22.1,3],[234.8,-252.64,22.7,3],[235.52,-254.73,18.8,3],[235.95,-256.85,19.6,3],[236.96,-258.99,21.5,3],[237.63,-256.25,18.8,2],[237.73,-261.48,20.4,3],[238.2,-257.84,22.7,2],[238.69,-259.38,19.6,2],[238.93,-261.03,20.4,3]]
 const covers=[[-54.24,-342.94,18.3,4.9],[-49.32,-341.31,18.3,4.9],[-39.22,-342.14,-9,4.9],[-29.93,-343.95,-6,4.9],[-21.38,-342.78,14.9,4.9],[-20.05,-347.77,14.9,4.9],[-11.43,-344.16,-0.9,4.9],[-6.07,-344.25,-2.0,4.9],[-0.64,-344.53,-3.0,4.9],[14.59,-347.09,3,4.9],[22.16,-344.74,17.3,4.9],[27.18,-343.18,17.3,4.9],[40.05,-342.71,16.2,4.9],[45.04,-341.26,16.2,4.9],[53.06,-340.62,11.6,4.9],[117.6,-321.25,17.3,4.9],[122.6,-319.7,18.0,4.9],[127.51,-318.04,18.7,4.9],[136.72,-318.48,18.9,4.9],[141.6,-316.8,18.9,4.9],[149.51,-316.19,21.1,4.9],[147.64,-311.35,21.1,4.9],[156.33,-313.95,18.2,4.9],[154.74,-309.08,17.0,4.9],[159.72,-307.66,17.5,4.9],[157.99,-302.7,19.2,4.9],[166.4,-302.16,18.8,4.9],[175.45,-298.97,18.8,4.9],[183.77,-297.23,15.1,4.9],[182.42,-292.21,15.1,4.9],[191.25,-289.36,17.2,4.9],[189.74,-284.32,16.6,4.9],[200.38,-286.78,17.5,4.9],[198.8,-281.78,17.5,4.9],[208.2,-280.16,17.0,4.9],[206.66,-275.13,17.0,4.9],[216.53,-273.86,18.4,4.9],[214.9,-268.97,18.4,4.9],[223.79,-264.8,20.0,4.9],[221.95,-259.74,20.0,4.9],[230.3,-265.54,19.4,4.9],[228.55,-260.57,19.6,4.9],[226.76,-255.55,19.7,4.9],[236.3,-260.19,20.3,4.9],[234.43,-255.15,20.0,4.9],[232.66,-250.19,19.6,4.9]]
 const panel=terraceGeometry(0),desk=terraceGeometry(1),seats=terraceGeometry(3)
 const fabric=light.material(5,null,[.961,.957,.948])
 const honey=seatWood(light,[.928,.624,.42]),nut=seatWood(light,[.824,.493,.393])
 const rad=Math.PI/180
 const pos=(a,x,z)=>[x,0,z,a]
 for(const [lo,hi] of [[-60,-18],[-18,21],[21,84],[84,148],[148,183],[183,218],[218,260]])section('リング北・店先の卓と白い角傘 '+lo,S=>{
   // 北の店舗の外階段。背面の壁と有効高さ2m未満の段裏のみ。ピザの入口へは踊り場の下を通る。
   if(lo===-60){
     const foot=(x,v)=>{
       const z=v+.00633*x
       return {x:-17.092-.95975052*x+.28085396*z,z:-355.799-.28085396*x-.95975052*z}
     }
     for(const [l,r,v,wall,i,j]of [[-65.65,-61.55,8.14,-53.21,5.42,10.85],[-20.25,-16.16,-2.64,-8.44,-5.39,.06],[24.59,28.93,-18.93,36.95,-24.28,-16.17]]){
       for(let k=0;k<4;k++){
         const q=v+.275+.55*k
         S.stop(foot(l+.275,q),foot(r-.275,q),.275)
       }
       S.stop(foot(wall,i),foot(wall,j),.034)
     }
   }
   const tents=[],tops=[],chairs=[]
   for(const [x,z,t,width] of covers){
     if(x<lo||x>=hi)continue
     const a=t*rad,r=width/2,{p,box,occlude,stop}=frame(S,x,z,a)
     tents.push([x,0,z,a,r/1.495,1,r/1.495])
     box(0,.064,0,.515,.115,.515,0xaaa7a3);box(0,.132,0,.413,.026,.413,0xcbc9c5)
     occlude(0,0,.536,.55,.42)
     stop(-.11,0,.11,0,.218)
     S.post(x,1.541,z,.087,2.832,.087,0xe2dfda)
     S.post(x,1.897,z,.124,.1,.124,0xd4d1cd)
     S.post(x,2.861,z,.154,.093,.154,0xd8d5d0)
     for(let i=0;i<8;i++){
       const dx=Math.round(Math.cos(i*Math.PI/4)),dz=Math.round(Math.sin(i*Math.PI/4))
       const y=i%2?2.244:2.331
       const pole=p(0,0,2.854),tip=p(dx*r*.991,dz*r*.991,y)
       S.wire.bar(pole,tip,.024,0xe0dfdc,.032)
       S.wire.bar(p(0,0,1.91),pole.lerp(tip,.453),.023,0xd4d2d1)
     }
   }
   for(const [x,z,t,side] of tables){
     if(x<lo||x>=hi)continue
     const a=t*rad,{p,stop,occlude}=frame(S,x,z,a)
     tops.push([...pos(a+Math.PI/2,x,z),.901,1,.984])
     occlude(0,0,1.203,.77,.197)
     stop(-.298,0,.298,0,.407)
     for(const s of [-1,1]){
       if(!(side&(s<0?1:2)))continue
       const c=p(0,.654*s)
       chairs.push([...pos(a+(s>0?Math.PI:0),c.x,c.z),1,1,1])
       occlude(0,.654*s,1.051,.398,.277)
       stop(-.381,.654*s,.381,.654*s,.201)
     }
   }
   stockMesh(S.plot,panel,fabric,tents,'北の店・角形の白い日傘')
   stockMesh(S.plot,desk,honey,tops,'北の店・木の天板と四本の脚')
   stockMesh(S.plot,seats,nut,chairs,'北の店・二つの座面と弧状の脚')
 })
}

export function avenueFittings(section,light){
 northernDining(section,light)
 westTerrace(section,light)
 section('西門・店舗の窓の表示',S=>westShopWindow(S,light))
 section('西門・二つの地図と誘導柱と立札',S=>{westGateSigns(S,light);westGuide(S,light,true)})
 section('西通路・W07南の三段',S=>westRingPost(S,light))
 section('西通路・球体前の案内',S=>westGuide(S,light,false))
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
