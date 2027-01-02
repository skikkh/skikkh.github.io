// 団体休憩所 東（E43、建築物0-10）の近景。屋根の下の卓・長椅子、番号札、銀色の柵、鎖の柱。
// 位置は service-rest-plan.js。屋根の面と梁は group-roofs.js のまま、柱と軒は ext-i-east-rest-roof.js。奥の白いテントと運営の機器は扱わない。
import {serviceKit,frame,line,rounded} from './service-kit.js'
import {rows} from './service-marks.js'
import {rest,tables,benches,boards,posts,panels} from './service-rest-plan.js'
import {eastRestRoof} from './ext-i-east-rest-roof.js'
const wood=[0xcba88c,0xc4a084,0xd0ad92,0xbf9a7d],iron=0x2a2a2d,steel=0xb3b7bc,{PI,cos,sin}=Math
export function eastRest(meshes,light,mobile){
  const b=serviceKit(meshes,light,'団体休憩所 東',frame(...rest),{kind:9,size:1024,mobile}),s=b.skin
  eastRestRoof(meshes,b,rest)
  // 長手を v に向けた木の天板。n枚の板を u 方向に並べる。
  const top=(u,v,w,l,y,h,n)=>{for(let i=0;i<n;i++){const a=u-w/2+w*i/n;s.box(a+.004,a+w/n-.004,y,h,v-l/2,v+l/2,wood[(i+Math.abs(Math.round(u*7+v*3)))%4],{back:true})}}
  // 両端の黒い枠の脚。幅 w、材の太さ t、上端 h。
  const legs=(u,v,w,reach,t,h,cross)=>{
    for(const e of [-1,1]){
      const z=v+e*reach
      for(const i of [-1,1])s.box(u+i*(w/2-t/2)-t/2,u+i*(w/2-t/2)+t/2,0,h,z-t/2,z+t/2,iron,{back:true,top:false,bottom:false})
      for(const y of [0,h-t,...(cross?[cross]:[])])s.box(u-w/2+t,u+w/2-t,y,y+t,z-t/2,z+t/2,iron,{back:true})
    }
  }
  for(const [u,v]of tables){
    top(u,v,.6,1.8,.678,.72,4);legs(u,v,.5,.66,.07,.678)
    s.box(u-.03,u+.03,.3,.36,v-.63,v+.63,iron,{back:true})
    for(const i of [-1,1]){top(u+i*.58,v,.31,1.8,.41,.45,3);legs(u+i*.58,v,.27,.68,.055,.41)}
  }
  for(const [u,v]of benches){top(u,v,.44,1.8,.345,.45,3);legs(u,v,.36,.71,.03,.345,.24)}
  // 銀色の柵。上の角が丸い管の枠に縦桟8本、直交する足2本。
  for(const [a,z,c,t] of panels){
    const width=Math.hypot(c-a,t-z),du=(c-a)/width,dv=(t-z)/width
    const point=(u,y,d=0)=>[a+du*u-dv*d,y,z+dv*u+du*d]
    const l=.015,r=width-.015,q=.135,arc=(u,f,g)=>Array.from({length:4},(_,i)=>{const o=f+(g-f)*i/3;return point(u+q*cos(o),.97+q*sin(o))})
    s.tube([point(l,.15),...arc(l+q,PI,PI/2),...arc(r-q,PI/2,0),point(r,.15)],.019,steel,5)
    s.tube([point(l,.15),point(r,.15)],.017,steel,4)
    for(let i=1;i<9;i++){const u=l+(r-l)*i/9;s.tube([point(u,.15),point(u,1.1)],.0105,steel,3)}
    for(const u of [l+.34,r-.34]){s.tube([point(u,.15),point(u,.02)],.017,steel,4);s.tube([point(u,.02,-.27),point(u,.02,.31)],.017,steel,4)}
  }
  // 白い柱と、垂れた鎖。鎖は輪の代わりに細い白い管で描く。
  for(const p of posts){
    const z=p[p.length-1],us=p.slice(0,-1)
    us.forEach((u,i)=>{
      s.lathe(u,z,[[.17,0],[.17,.05],[.12,.085],[.03,.09]],0x222225,14);s.lathe(u,z,[[.03,.08],[.03,.82],[.036,.83],[.036,.86],[.022,.88],[.03,.91],[0,.94]],0xdfe2e6,10)
      const w=us[i+1];if(w!=null)s.tube(Array.from({length:7},(_,j)=>{const t=j/6;return [u+(w-u)*t,.84-1.9*t*(1-t),z+.05*sin(PI*t)]}),.012,0xe4e6ea,4)
    })
  }
  // 番号札。版面は East-067・068 の原寸で判読した（赤い数字、E43、団体休憩所 東、Group Rest area）。
  const face=n=>b.cell(420,420,(c,w,h)=>{
    c.fillStyle='#dfe5f0';rounded(c,0,0,w,h,16);c.fill()
    line(c,n,w*.51,h*.4,112,'#c4283f',{weight:500})
    c.fillStyle='#d21f45';rounded(c,w*.055,h*.795,w*.275,h*.155,31);c.fill();line(c,'E 43',w*.193,h*.876,38,'#f4eef0',{weight:700,width:w*.21})
    line(c,'団体休憩所',w*.61,h*.848,40,'#3a4048',{weight:500,width:w*.47});line(c,'東',w*.925,h*.848,36,'#b8324a',{weight:500})
    line(c,'Group Rest area',w*.615,h*.94,24,'#7d828b',{weight:500,width:w*.47})
  })
  for(const [n,u,v,side=1]of boards){
    s.box(u-.3,u+.3,.94,1.54,v-.012,v+.008,0xd9dde4,{back:true});s.box(u-.025,u+.025,.06,.96,v-.012-(side>0?.038:0),v+.008+(side<0?.038:0),0xdadcdf,{back:true})
    s.box(u-.26,u+.26,0,.02,v-.22,v+.22,0xd6d8da);for(const [i,j]of [[-.1,.05],[.09,.07],[0,-.08]])s.ball(u+i,.07,v+j,.11,.055,.08,0x55524d,8,5)
    b.on(.88,.44);b.print(face(n),side>0?[u-.3,u+.3,.94,1.54,v+.012]:[b.P(u+.3,.94,v-.016),b.P(u-.3,.94,v-.016),b.P(u-.3,1.54,v-.016),b.P(u+.3,1.54,v-.016)])
  }
  // 柵に結んだお知らせ。文は判読できないので、行の位置と右下の絵の形だけを示す。
  const note=b.cell(300,220,(c,w,h)=>{
    c.fillStyle='#dfe3ea';rounded(c,0,0,w,h,22);c.fill();rows(c,16,42,212,4,18,{t:7,color:'#6d7178'});rows(c,16,126,180,1,1,{t:3});rows(c,16,146,180,4,11,{t:3})
    c.fillStyle='#202226';c.beginPath();c.ellipse(272,86,17,15,0,0,2*PI);c.fill();c.strokeStyle='#33363b';c.lineWidth=3
    c.strokeRect(218,150,32,40);c.beginPath();c.moveTo(214,112);c.lineTo(258,112);c.moveTo(214,130);c.lineTo(258,130);c.moveTo(222,104);c.lineTo(222,150);c.moveTo(252,112);c.lineTo(252,150);c.stroke()
  })
  for(const [u,v] of [[3.95,4.63],[-4.9,4.73]]){
    b.on(.88,.44);b.print(note,[u-.2,u+.2,.79,1.08,v+.059]);s.panel(u-.2,u+.2,.79,1.08,v+.055,0xd9dde4)
  }
  // 南端の「一般開放中」の案内。時刻は会期映像で読める部分だけを記す。
  const south=b.cell(420,1260,(c,w,h)=>{
    c.fillStyle='#eeeeef';c.fillRect(0,0,w,h)
    c.fillStyle='#b51c40';rounded(c,87,46,246,134,68);c.fill()
    line(c,'E 43',210,113,78,'white',{weight:700,width:194})
    line(c,'一般開放中',210,235,43,'#21212d',{weight:700,width:285})
    line(c,'Feel free to use',210,311,24,'#292e38',{weight:600,width:238})
    line(c,'the rest area',210,341,24,'#292e38',{weight:600})
    for(const [i,v]of Array.from('休憩所東').entries())line(c,v,259,413+i*96,87,i===3?'#b71e3d':'#232737',{weight:700})
    c.save();c.translate(143,472);c.rotate(PI/2);line(c,'Rest area',0,0,46,'#292939',{weight:600});c.restore()
    c.fillStyle='#87888b';c.fillRect(53,774,314,300);c.fillStyle='#373a3d';c.fillRect(65,805,290,226)
    line(c,'CLOSE',210,862,66,'#faf9f7',{weight:700,width:253});line(c,'21:00',210,965,83,'#faf9f7',{weight:700,width:251})
    line(c,'ご自由にご利用ください',210,1145,27,'#272933',{weight:700,width:320})
    line(c,'Feel free to use',210,1185,23,'#292e38',{weight:600,width:239});line(c,'the rest area',210,1213,23,'#292e38')
  })
  b.on(.98,.58);s.box(32.25,32.81,0,1.94,-4.73,-4.08,0xeff0f3,{back:true})
  b.print(south,[b.P(32.814,.012,-4.085),b.P(32.814,.012,-4.725),b.P(32.814,1.938,-4.725),b.P(32.814,1.938,-4.085)])
  b.done()
}
