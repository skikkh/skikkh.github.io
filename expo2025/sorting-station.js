// 大屋根リング76番柱付近の資源回収箱。原点は77番柱。配列は時計回りと逆の順。
import * as T from './lib/three.module.min.js'
import {contacts} from './contacts.js'
const ink=[
  ['燃やすごみ','Combustible waste','#83aecd','#20477e'],
  ['燃やさないごみ','Non-combustible waste','#accc92','#62823c'],
  ['紙ごみ','Paper','#4eae78','#246d44'],
  ['プラスチック','Plastic','#83aecd','#20477e'],
  ['かん　びん','Cans    Bottles','#accc92','#62823c'],
  ['ペットボトル','Plastic bottles','#4eae78','#246d44'],
  ['ペットボトルキャップ','Plastic bottle caps','#83aecd','#20477e']
]
const X=228.129,Z=228.095,turn=Math.atan2(Z,X)
const stations=[[-1.51,-.379,.849],[-1.521,-1.108,.822],[-1.522,-1.853,.852],[-1.526,-2.578,.899],[-1.551,-3.301,.916],[-1.57,-4.029,.882],[-1.57,-4.745,.861]]
const height=1.61
function painting(){
  const c=document.createElement('canvas')
  c.width=2048;c.height=1536
  const a=c.getContext('2d')
  const panel=256
  for(let j=0;j<7;j++){
    a.save()
    a.translate(panel*j,0)
    const [title,en,bg,band]=ink[j]
    const rect=(x,y,w,h,color)=>{a.fillStyle=color;a.fillRect(x,y,w,h)}
    const label=(str,y,size,color='#fff',max=226)=>{
      a.fillStyle=color;a.textAlign='center';a.font='bold '+size+'px "Hiragino Sans","Noto Sans JP",sans-serif'
      a.fillText(str,128,y,max)
    }
    rect(0,0,panel,768,bg)
    rect(2,366,252,191,band)
    label(title,509,j===6?21:25)
    label(en,534,14)
    a.lineWidth=5;a.strokeStyle='#fff';a.fillStyle='#fff';a.lineJoin='round'
    const line=(d,fill=false)=>fill?a.fill(new Path2D(d)):a.stroke(new Path2D(d))
    const circle=(x,y,r)=>{a.beginPath();a.arc(x,y,r,0,2*Math.PI);a.stroke()}
    const bottle=x=>line('M'+(x-8)+' 396h16v16l7 11v42h-30v-42l7-11z')
    if(j<2){
      line('M133 390c-2 28 23 37 13 63-9 22-41 15-40-10 0-17 20-33 13-55 6 3 8 9 9 17z',true)
      a.fillStyle=band;line('M129 431c4 13 12 23 1 27-15 0-10-13-1-27z',true)
      if(j){circle(128,431,44);line('M98 400l60 62')}
    }else if(j===2){
      line('M115 397h39v52q-1 14-15 14H99v-50h16zM115 413v32h-16M125 410h20m-20 12h20m-20 12h20')
    }else if(j===3){bottle(146);line('M96 429h30v34H96zM103 429v-8h16v8')}
    else if(j===4){bottle(166);line('M78 416h30v46H78zM78 423h30')}
    else if(j===5)bottle(128)
    else{circle(128,419,21);line('M101 407q-11 37 24 39l19-12M115 449l-14 21m40-21 14 21')}
    // 反対側に続く回収過程のうち、実写で判読できた表示だけを作図する。
    a.translate(0,768)
    rect(0,0,panel,768,'#e2e0db')
    a.setLineDash([6,5]);a.lineWidth=2;line('M0 181H256');a.setLineDash([])
    const steps={0:['回収','Collect'],2:['選別','Sort'],3:['リサイクル','Recycle'],4:['製作','Manufacture']}
    if(steps[j]){
      const [jp,eng]=steps[j]
      label(jp,118,19,'#222');label(eng,138,12,'#222')
      a.fillStyle='#bf332f';line('M128 169l-7-10a8 8 0 1 1 14 0z',true)
    }
    if(j<2){
      a.fillStyle='#f8f7f4';a.beginPath();a.roundRect(j?0:31,379,209,220,17);a.fill()
      rect(j?0:42,479,171,27,'#24252c')
      a.strokeStyle='#b5b6b1';circle(j?87:128,431,34)
      rect(77,538,28,53,'#374671');rect(118,556,58,25,'#a0af69')
    }else if(j===2){
      rect(0,308,256,42,'#fbfbf8');rect(62,268,87,40,'#adb760')
      for(let x=14;x<254;x+=32){a.strokeStyle='#53575e';circle(x,329,5)}
      rect(94,442,133,58,'#fcfcfb')
    }else if(j===3){
      rect(0,268,213,347,'#fafaf9');rect(40,390,146,37,'#444a52')
      label('♻',555,114,'#284e81')
    }else if(j===4){rect(0,242,53,124,'#fff');rect(103,363,107,60,'#fafafa');rect(97,509,107,47,'#254579')}
    else if(j===5){for(let i=0;i<3;i++)rect(16+i*77,393-i*24,75,131,ink[i][3])}
    a.restore()
  }
  const texture=new T.CanvasTexture(c)
  texture.anisotropy=4
  return texture
}
function cutouts(j){
  const hole=(x,y,r)=>{const p=new T.Path();p.absarc(x,y,r,0,Math.PI*2);return p}
  const p=new T.Path()
  if(j<2){
    p.moveTo(-.105,1.105);p.bezierCurveTo(-.086,1.18,-.026,1.21,.044,1.177)
    p.bezierCurveTo(.16,1.278,.249,1.149,.112,1.08)
    p.bezierCurveTo(.091,.983,.026,.959,-.039,.985)
    p.bezierCurveTo(-.162,.87,-.249,1.02,-.105,1.105)
  }else if(j<4){
    p.moveTo(-.082,1.146);p.lineTo(.082,1.146);p.bezierCurveTo(.149,1.146,.149,.999,.082,.999)
    p.lineTo(-.082,.999);p.bezierCurveTo(-.149,.999,-.149,1.146,-.082,1.146)
  }else if(j===4)return [hole(-.084,1.006,.056),hole(.065,1.121,.077)]
  else if(j===5){
    p.moveTo(-.047,1.119);p.bezierCurveTo(-.047,1.227,.047,1.227,.047,1.119)
    p.bezierCurveTo(.047,1.077,.089,1.058,.089,1.015);p.bezierCurveTo(.089,.895,-.089,.895,-.089,1.015)
    p.bezierCurveTo(-.089,1.058,-.047,1.077,-.047,1.119)
  }else return [hole(-.103,.976,.06),hole(.025,1.169,.032),hole(.108,1.019,.044)]
  return [p]
}
export function sortingStation(scene,light){
  const g=new T.Group(),ao=contacts(g)
  g.name='76番柱・七分別の資源回収箱'
  g.position.set(X,0,Z);g.rotation.y=-turn
  const layers=[[],[],[]]
  const spans=[]
  const join=[[stations[0][0],-.014]]
  for(let j=1;j<stations.length;j++)join.push([0,1].map(k=>(stations[j][k]+stations[j-1][k])*.5))
  join.push([stations[6][0],-5.105])
  for(const [j,[,,t]] of stations.entries()){
    const c=Math.cos(t),s=Math.sin(t)
    const [x0,z0]=join[j],[x1,z1]=join[j+1],dx=x1-x0,dz=z1-z0
    const x=(x0+x1)*.5,z=(z0+z1)*.5
    const w=-s*dx-c*dz,d=c*dx-s*dz-.018
    const to=(u,y,v)=>[x+c*(u-.009)+s*v,y,z-s*(u-.009)+c*v]
    // 投入口と奥壁を離す。彩色面にのみ文字のアトラスを使う。
    const panel=new T.Shape()
    panel.moveTo(-w/2,0);panel.lineTo(w/2,0);panel.lineTo(w/2,height);panel.lineTo(-w/2,height);panel.closePath()
    panel.holes=cutouts(j)
    const face=new T.ExtrudeGeometry(panel,{depth:.018,bevelEnabled:false,curveSegments:9})
    const pos=face.getAttribute('position')
    const tex=(a,h,side)=>[(j+.005+.99*a)/8,(side?.001:.501)+h/height*.498]
    function tri(k,pt,uv=[0,0]){layers[k].push(...pt,...uv)}
    for(let i=0;i<pos.count;i+=3){
      const printed=[0,1,2].every(n=>pos.getZ(i+n)>.017)
      for(let k=i;k<i+3;k++){
        const h=pos.getY(k),v=-pos.getX(k)
        tri(printed?0:2,to(d/2+pos.getZ(k),h,v),tex(.5-v/w,h,false))
      }
    }
    const quad=(k,A,B,C,D,uv=[])=>{for(const i of [0,1,2,0,2,3])tri(k,[A,B,C,D][i],uv[i])}
    const side=(k,u,v,a,b,y=0,h=height,uv)=>quad(k,to(u,y,v),to(a,y,b),to(a,h,b),to(u,h,v),uv)
    const uv=[tex(0,0,true),tex(1,0,true),tex(1,height,true),tex(0,height,true)]
    side(0,-d/2,w/2,d/2,w/2,0,height,uv)
    side(1,-d/2,-w/2,-d/2,w/2,0,.966)
    side(2,-d/2,-w/2,-d/2,w/2,.966,.971)
    side(1,-d/2,-w/2,-d/2,w/2,.971,height)
    side(1,d/2,-w/2,-d/2,-w/2)
    side(2,-d/2+.004,-w/2,-d/2+.004,w/2)
    for(const y of [0,height])quad(1,to(-d/2,y,-w/2),to(-d/2,y,w/2),to(d/2,y,w/2),to(d/2,y,-w/2))
    ao(x,z,d,w,.57,t,.003,.27)
    spans.push({x,z,c,s,w,d})
  }
  for(const [i,a] of layers.entries()){
    const geo=new T.BufferGeometry()
    const buf=new T.InterleavedBuffer(new Float32Array(a),5)
    geo.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
    geo.setAttribute('uv',new T.InterleavedBufferAttribute(buf,2,3))
    geo.computeVertexNormals()
    const m=i===0?light.material(10,painting(),[1,1,1]):light.material(5,null,i===1?[.74,.747,.729]:[.072,.083,.087])
    if(i===0)m.fragmentShader=m.fragmentShader.replace('base*=printLayer.rgb;',`
      base*=printLayer.rgb;
      if(U.y>.5&&(U.y>.76||U.y<.635)){
        vec2 patchUV=vec2(P.x+P.z*.67,P.y);
        float chip=texture2D(grain,patchUV*2.71).r;
        base*=.74+.53*chip;
      }`)
    if(i===1)m.fragmentShader=m.fragmentShader.replace('base*=.89+tile*.237;',`
      vec2 patchUV=vec2(P.x*.77+P.z*.42-P.y*.365,P.z*.31+P.y)*1.93;
      float flake=texture2D(grain,patchUV).r;
      float chip=texture2D(grain,patchUV*1.95).r;
      base*=.52+.96*flake+.24*(chip-.5);`)
    const body=new T.Mesh(geo,m)
    body.name=['投入口と表示','再生素材の外板','開口の小口と奥壁'][i]
    g.add(body)
  }
  ao.add()
  scene.add(g)
  return {
    update(p){g.visible=Math.hypot(p.x-229,p.z-225,p.y)<104},
    block(x,z){
      if(Math.abs(x-229)>7||Math.abs(z-225)>7)return false
      const u=Math.cos(turn),v=Math.sin(turn)
      const l=(x-X)*u+(z-Z)*v,r=(z-Z)*u-(x-X)*v
      return spans.some(p=>{
        const a=l-p.x,b=r-p.z
        return Math.abs(a*p.c-b*p.s)<p.d*.5+.19&&Math.abs(a*p.s+b*p.c)<p.w*.5+.18
      })
    }
  }
}
