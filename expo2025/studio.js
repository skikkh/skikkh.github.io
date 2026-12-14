import * as T from './lib/three.module.min.js'
import {axis,V,forward,attach,panes,meshBatch} from './join.js'
import {incandescent} from './fixtures.js'

const ferro=0x545358,dark=0x333234,zinc=0xb4b5b3,white=0xf6f2e8,alloy=0x8b8c92
function panels(S,face,start,end,h0,h1,color=ferro){
  const width=end-start
  const n=Math.ceil(width/.143)
  const h=h1-h0,y=(h1+h0)*.5
  face.metal((start+end)*.5,y,-.069,width,h,.136,color)
  for(let j=0;j<n;j++){
    const u=start+(j+.5)*width/n
    face.metal(u,y,.027,.048,h-.004,.058,0x676669)
    face.metal(u-.027,y,.009,.011,h-.012,.034,0x414144,.253)
  }
  for(let v of [h0+.015,h1-.013])face.metal((start+end)*.5,v,.038,width,.027,.069,alloy)
}
function balcony(S,face,start,end){
  // 1階のガラス上端、梁、腰壁、縦格子の手すり、軒天
  panels(S,face,start,end,3.151,4.832)
  panels(S,face,start,end,7.815,11.328)
  const center=(start+end)*.5,w=end-start
  face.box(center,4.796,-1.917,w,.177,3.904,0x757579)
  face.box(center,7.823,-1.874,w,.107,3.741,0x959592)
  face.box(center,3.177,-1.874,w,.092,3.711,0xc8c9c7)
  for(const h of [4.955,5.938])face.metal(center,h,.015,w,.056,.074,zinc)
  const n=Math.ceil(w/.115)
  for(let j=0;j<=n;j++){
    const p=j%n===0?.05:j%14===0?.043:.021
    face.metal(start+(w-.05)*j/n+.025,5.394,.014,p,.991,.028,zinc)
  }
  const l=Math.ceil(w/2.614)
  for(let j=0;j<l;j++){
    const u=start+(j+.5)*w/l
    for(const h of [3.101,7.739]){
      face.put(S.disk,u,h,-1.251,.202,.042,.202,0x67676a)
      face.put(S.unit,u,h-.029,-1.251,.115,.023,.115,0xfff6db)
      face.beam(u,h-.097,-1.251,.147,[3.171,2.834,2.511],5.446,.482,[0,-1,0],.051)
    }
  }
}
function doors(S,face,start,end,glass,h0=.027,h1=3.142,n=9,door=1){
  const w=(end-start)/n,mid=(h0+h1)*.5,H=h1-h0
  for(let j=0;j<=n;j++){
    const u=start+w*j
    face.metal(u,mid,0,.056,H,.097,alloy)
    face.metal(u+.011,mid,.051,.009,H,.013,zinc)
    if(j===n)continue
    const active=door===j||door+1===j
    const p=u+w*.5
    face.metal(p,h1-.061,.028,w,.119,.154,zinc)
    face.metal(p,h0+.034,.012,w,.059,.105,alloy)
    face.metal(p,h1-.574,0,w,.055,.097,zinc)
    face.put(glass,p,mid,-.009,w-.055,H-.061,.018,white)
    for(let k=0;k<2;k++)face.put(S.disk,u+(.255+.49*k)*w,h0+1.119,.009,.041,.008,.041,white,0,Math.PI*.5)
    if(active){
      const x=j===door?u+w-.124:u+.124
      face.pipe(x,h0+.853,.132,.036,.879,.036,0x474748)
      for(const y of [h0+.443,h0+1.27])face.pipe(x,y,.088,.034,.101,.034,dark,0,Math.PI*.5)
      face.metal(p,h1-.564,.079,w,.101,.139,alloy)
      face.metal(p,h1-.598,.149,.127,.044,.014,dark)
    }
  }
}
function stair(S,block){
  const {box,metal,pipe,beam}=S
  const top=4.851
  const z=-6.24,w=2.061
  // 踏面と蹴上、両側の斜桁、縦子、笠木、2本のステンレス手すり。下の通路にも光を落とす。
  const count=29,depth=.287,step=top/count,x=16.59
  for(let i=0;i<count;i++){
    const y=top-(i+1)*step,k=x+(i+.5)*depth
    metal(k,y-.037,z,depth,.078,w,0x878787)
    metal(k-depth*.5,y+.067,z,.032,step+.022,w,0x6d6d71)
    metal(k+.104,y+.006,z,.056,.01,w,0xb9b7b2)
  }
  for(const sign of [-1,1]){
    const v=z+sign*w*.5
    const end=x+count*depth,L=Math.hypot(end-x,top)
    const center=(x+end)*.5
    metal(center,top*.5-.227,v,L+.153,.351,.089,0x8a8b8c,0,0,-Math.atan2(top,end-x))
    metal(center,top*.5-.096,v,L+.133,.061,.128,zinc,0,0,-Math.atan2(top,end-x))
    const h=1.096
    metal.bar(V(x,top+h,v),V(end,h,v),.049,zinc)
    for(let j=0;j<=count*3;j++)metal(x+depth*j/3,top+h*.417-j*step/3,v,j%12===0?.051:.023,h+.169,.031,zinc)
    for(let dy of [.654,.864]){
      const a=v-.089*sign
      pipe.bar(V(x,top+dy,a),V(end,dy,a),.041,zinc)
      pipe.bar(V(end,dy,a),V(end+.302,dy,a),.041,zinc)
      pipe.bar(V(x-.29,top+dy,a),V(x,top+dy,a),.041,zinc)
      for(let k=1;k<9;k++)metal(x+depth*k*3,top+dy-step*k*3,v-.043*sign,.025,.024,.095,zinc)
    }
    block(x,v,end,v,.17)
  }
  metal(x-1.087,top-.102,z,2.179,.214,w,0x72757a)
  box(18.179,top*.5-.681,z-.587,.243,top-1.362,.243,0x999895)
  block(x,z,25.02,z,1.054)
  // 玄関上の段床
  const L=axis(S,14.38,-8.08,26.086,-8.086)
  for(let h of [5.072,6.831])L.metal(5.757,h,-.221,11.516,.076,.13,alloy)
  beam(16.135,4.366,-6.31,.87,[2.423,1.741,1.043],5.21,.742,[0,-.998,.069],.186)
}
function entrance(S,block,glass){
  const {box,metal,lens,pipe,print,beam}=S
  const F=axis(S,0,0,14.403,0)
  const E=axis(S,14.403,0,14.403,-8.11)
  const C=axis(S,14.403,-8.11,32.665,-8.084)
  const W=axis(S,-31.0552,-34.96736,0,0)
  panels(S,W,0,W.len,.0,11.324)
  panels(S,F,0,2.83,0,3.15)
  panels(S,F,11.91,14.403,0,3.15)
  panels(S,F,11.023,14.403,3.151,11.326)
  balcony(S,F,0,11.023)
  doors(S,F,2.822,11.904,glass,.025,3.144,10,1)
  // W01の案内板は動線に沿った2面。側面の角に入るアルミ止縁。
  const luminous=incandescent(S.light,[.82,.91,.95],1.81,1.29)
  const blue=S.light.material(5,null,[.068,.314,.573]),navy=S.light.material(5,null,[.045,.106,.173]),red=S.light.material(5,null,[.711,.143,.173])
  for(const [X,Z]of [[3.174,.123],[3.686,-2.141]]){
    box(X,1.531,Z,.502,3.041,.14,0xafaeb0)
    lens(X,1.538,Z+.075,.451,2.922,.014,0xdaf6ff)
    const label=(str,y,w,h,mat)=>print(str,V(X,y,Z+.109),forward,w,h,.006,mat)
    label('Theme',2.335,.339,.092,red)
    label('Weeks',2.237,.339,.092,blue)
    box(X,1.951,Z+.095,.267,.112,.019,0x1179ac)
    label('W01',1.923,.137,.053,luminous)
    label('テーマウィークスタジオ',1.762,.397,.047,navy)
    label('Theme Weeks Studio',1.681,.373,.037,navy)
    box(X,1.393,Z+.104,.19,.034,.019,0x2586bf)
    for(let a of [-1,1])box(X-.083,1.393+.027*a,Z+.104,.041,.102,.021,0x2586bf,0,0,a*.887)
  }
  box(7.424,.006,-1.813,9.377,.017,3.726,0x9f9a92)
  box(7.416,1.597,-3.612,9.301,3.193,.163,0xdcdad1)
  for(let x of [2.876,11.862])box(x,1.604,-1.692,.13,3.216,3.347,0xd5d3d1)
  box(4.508,1.212,-3.51,1.587,2.418,.072,0x34333b)
  box(4.505,1.718,-3.467,1.541,1.13,.011,0xd29d61)
  for(let i=0;i<3;i++)metal(4.497,1.287+.296*i,-3.421,1.56,.034,.061,0x373539)
  lens(4.244,1.504,-3.399,.371,.515,.012,0xefbd7b)
  box(7.832,1.753,-3.501,4.208,.896,.042,0x782a2e)
  box(7.832,1.753,-3.476,4.156,.837,.009,0xf9f4e9)
  for(const [t,x,y,w,h,c]of [['大阪を代表するグルメが集結',7.753,1.959,3.04,.159,navy],['1000',7.699,1.686,.676,.203,red],['席',8.226,1.679,.205,.194,navy],['フードコート',7.83,1.418,2.29,.211,navy]]){
    print(t,V(x,y,-3.461),forward,w,h,.008,c)
  }
  for(const x of [4.46,7.863,10.156]){
    lens(x,3.052,-1.543,1.288,.033,.282,0xfdfbf4)
    beam(x,2.926,-1.63,1.029,[6.311,6.014,5.339],4.211,.618,[0,-.91,-.24],.54)
  }
  beam(6.614,2.45,-1.56,3.16,[4.946,4.522,4.074],5.34,.975,[0,-.48,.94],.251)
  beam(7.45,2.663,-1.407,2.316,[4.816,4.832,4.141],4.815,.764,[0,-.259,-.962],.467)
  const rear=axis(S,0,-3.31,11.09,-3.31)
  doors(S,rear,.102,11.026,glass,4.812,7.747,11,-3)
  box(5.539,6.317,-3.414,11.104,3.014,.095,0x20232c)
  for(const x of [.694,5.587,10.818]){
    box(x,6.262,-.364,.39,3.015,.371,0x929499)
    box(x,4.986,-.364,.426,.214,.407,0x74757a)
  }
  panels(S,E,0,4.345,0,11.316)
  panels(S,E,4.345,8.11,0,4.759)
  balcony(S,E,4.345,8.11)
  box(12.715,6.219,-4.397,3.45,3.162,.093,0x606166)
  balcony(S,C,0,18.267)
  doors(S,C,.01,18.227,glass,.011,3.121,16,9)
  const R=axis(S,14.297,-11.491,32.745,-11.466)
  doors(S,R,.1,18.238,glass,4.819,7.762,16,-3)
  box(21.439,6.253,-11.675,22.631,3.079,.098,dark)
  box(23.442,1.553,-11.541,18.381,3.155,.092,0x7b603c)
  for(let x of [14.881,20.886,27.053,32.171]){
    metal(x,6.429,-8.67,.326,3.288,.322,0x939498)
    beam(x,2.621,-9.921,2.088,[3.76,2.995,1.851],5.681,.818,[0,-.71,.71],.47)
    lens(x+1.316,2.936,-9.165,2.577,.037,.19,0xffddbc)
  }
  for(let i=0;i<12;i++){
    const x=14.96+1.153*i
    box(x,1.565,-10.636,1.128,2.811,.129,i%3===0?0xb68247:0x8a5a30)
    for(let j=0;j<3;j++){
      box(x,.698+.794*j,-10.183,1.152,.065,.826,0x36261c)
      lens(x,1.404+.794*j,-10.028,1.073,.024,.116,0xedcd99)
    }
  }
  block(.006,.015,14.4,.015,.209)
  block(14.402,0,14.401,-8.102,.184)
  stair(S,block)
}
function terrace(S,block){
  const {metal,pipe,box}=S
  const canopy=S.light.material(14,null,[.931,.91,.847])
  const g=new T.BufferGeometry()
  const points=[],idx=[]
  const coord=(s,t)=>{
    const d=Math.max(Math.abs(s),Math.abs(t))
    return V(s,3.526-d*.183-.121*(1.-Math.abs(Math.abs(s)-Math.abs(t))*.366)**2*(1.-Math.abs(1.-d/2.746)),t)
  }
  const sides=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const p=(j,u)=>coord(...sides[j].map((v,k)=>2.746*(v*(1-u)+sides[(j+1)%4][k]*u)))
  for(let i=0;i<4;i++)for(let j=0;j<12;j++)for(let r=0;r<8;r++){
    const a=p(i,j/12),b=p(i,(j+1)/12),start=points.length/3
    for(const [t,k]of [[a,r],[b,r],[a,r+1],[b,r+1]]){
      const v=t.clone().lerp(V(0,3.536,0),1-k/8)
      const y=v.y-.081*Math.sin(k/8*Math.PI)*Math.sin((j+1)/12*Math.PI)
      points.push(v.x,y,v.z)
    }
    idx.push(start,start+1,start+2,start+2,start+1,start+3)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setIndex(idx);g.computeVertexNormals()
  const seat=new T.Shape()
  seat.moveTo(-.323,.011);seat.lineTo(-.282,.315)
  seat.quadraticCurveTo(-.271,.418,-.193,.42);seat.lineTo(.193,.42)
  seat.quadraticCurveTo(.271,.418,.282,.315);seat.lineTo(.323,.011);seat.lineTo(.294,.011)
  seat.quadraticCurveTo(.206,.311,0,.311);seat.quadraticCurveTo(-.206,.311,-.294,.011);seat.closePath()
  const bench=meshBatch(S,S.light.material(5,null,[1,1,1]),new T.ExtrudeGeometry(seat,{depth:.383,steps:1,curveSegments:7,bevelEnabled:true,bevelSize:.005,bevelThickness:.007,bevelSegments:2}).translate(0,0,-.1915))
  for(const [x,z,angle]of [[8.714,3.614,-.057],[20.693,-.331,0],[26.593,-.345,0]]){
    // 店内外から天蓋の下へ漏れる光
    S.beam(x,2.849,z-1.771,2.466,[3.931,3.291,2.517],6.49,1.768,[0,-.381,.633],.11)
    const m=attach(S,'広場の幕と放射状の支持骨',g,canopy);m.position.set(x,0,z);m.rotation.y=angle
    const pole=V(x,0,z)
    const to=a=>a.applyAxisAngle(V(0,1,0),angle).add(pole)
    pipe(x,1.768,z,.099,3.548,.099,0xe1e0d8)
    pipe(x,2.361,z,.127,.173,.127,zinc)
    pipe(x,3.526,z,.187,.118,.187,white)
    box(x,.171,z,.767,.334,.767,0x464448)
    for(let j=0;j<8;j++){
      const tip=to(p(j%4,j<4?0:.5))
      const single=V(x,3.454,z)
      const mid=tip.clone().lerp(single,.37)
      pipe.bar(single,tip,.046,white)
      pipe.bar(V(x,2.389,z),mid,.033,zinc)
      if(j<4)pipe.bar(tip,to(p(j,.5)),.014,white)
    }
    block(x,z,x,z,.478)
    // 木の曲げ脚と座面の小口を作り分ける。傘の支柱を避けて二列。
    for(let side of [-1,1]){
      const tx=x+side*1.377,tz=z-side*.129
      box(tx,.723,tz,.914,.066,2.705,0xae7844)
      for(let j=0;j<7;j++)box(tx,.759,tz+(j-3)*.383,.953,.023,.377,j%2?0xcc955c:0xc58b51)
      for(let j of [-1,1])for(let k of [-1,1]){
        metal(tx+j*.311,.367,tz+k*1.086,.068,.694,.066,0x3f3933,0,0,-.133*j)
      }
      block(tx,tz-1.22,tx,tz+1.22,.549)
      for(let j of [-1,1]){
        for(let k=-1;k<=1;k++){
          bench(tx+j*.735,.006,tz+k*.741,1,1,1,[0xb68049,0xb57b42,0xbc844d][k+1],Math.PI/2)
        }
        block(tx+j*.738,tz-.855,tx+j*.738,tz+.855,.327)
      }
    }
  }
  bench.add()
}
export function studio(S,block){
  const glass=panes(S,[.184,.241,.271],.319)
  entrance(S,block,glass)
  glass.add()
  terrace(S,block)
}
