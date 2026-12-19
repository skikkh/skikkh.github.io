import {arenaArrays} from './arena-arrays.js'
import {batch} from './scenery.js'
import {arenaApron} from './arena-apron.js'
// 44-0 舞台の中央。第142回の前面から舞台幅を抜き、利用ガイド10頁と会期中の点群で奥を補う。
import * as T from './lib/three.module.min.js'
const left=-27.9,right=-10.505,cx=-19.382
export function arenaOpening(g,[x,z,nx,nz]){
  const a=g.index.array,p=g.attributes.position.array,rows=[]
  for(let j=0;j<a.length;j+=3){
    if(a[j]===a[j+1]||a[j+1]===a[j+2]||a[j]===a[j+2])continue
    let l=Infinity,r=-Infinity,k=0
    for(;k<3;k++){
      const i=a[j+k]*3,dx=p[i]-x,dz=p[i+2]-z,h=p[i+1],v=dx*nx+dz*nz
      if(Math.abs(v+2.004)>.017||h>11.70||h<1.984)break
      const u=dx*nz-dz*nx
      if(u< -45.22||u>6.48)break
      l=Math.min(l,u);r=Math.max(r,u)
    }
    if(k===3&&l<left&&r>right)rows.push(j)
  }
  return rows.length===4?rows:null
}
export function arenaStage({root,light,box,metal}){
  // SXH218。黒い塗装合板のケースだけ線状の金属反射を外す。前の網と梁は金属のまま。
  const blackFinish=light.material(9,null,[1,1,1],false,false)
  if(blackFinish.fragmentShader)blackFinish.fragmentShader=blackFinish.fragmentShader
    .replace('gloss=.168;','gloss=.057;')
    .replace('if((kind==9||kind==10)&&dist<31.){','if(kind==10&&dist<31.){')
  const cabinet=batch(root,blackFinish)
  arenaApron(box,metal,cabinet)
  arenaArrays(cabinet,metal)
  cabinet.add().name='L06 低音用の黒い塗装合板'
  const frame=0x292934,plate=0x14151d,edge=0x353640
  const beam=(x,y,z,X,Y,Z,w=.105,k=frame)=>metal.bar(new T.Vector3(x,y,z),new T.Vector3(X,Y,Z),w,k)
  // 奥床と閉じた裏側。見えている柱越しに背後の屋外が抜けないようにする。
  box(left,right,1.798,2.011,-10.36,-1.999,0x35343a,metal)
  box(-29.155,-9.616,2.002,11.495,-10.46,-10.36,0x17161e,metal)
  box(-29.15,-9.615,11.51,11.635,-10.45,-1.998,0x1f2028,metal)
  for(const x of [left,right]){
    const outside=x<cx?-.105:.105
    box(Math.min(x,x+outside),Math.max(x,x+outside),1.957,11.67,-10.36,-1.997,0x16161d,metal)
    for(const v of [-1.926,-5.9,-9.277])beam(x,2.009,v,x,11.624,v,.159)
    for(const y of [2.145,6.528,9.681,11.51])beam(x,y,-9.3,x,y,-1.884,.129)
  }
  // 断面で前後に並ぶ4列の吊りトラス。前端の局所v=4.55、高さ10.95～11.25m。
  for(const v of [4.549,1.467,-1.616,-4.699]){
    const l=-27.4,r=-11.45
    for(const y of [10.941,11.319])for(const dz of [-.156,.156])beam(l,y,v+dz,r,y,v+dz,.059,edge)
    for(let j=0;j<=8;j++){
      const x=l+(r-l)*j/8
      beam(x,11.32,v,x,v> -2?12.089:11.55,v,.058)
      beam(x,11.32,v-.167,x,11.32,v+.167,.063)
      beam(x,10.94,v-.159,x,10.94,v+.159,.053)
    }
    for(let j=0;j<32;j++){
      const u=l+(r-l)*j/32,w=l+(r-l)*(j+1)/32
      const b=j%2?11.312:10.951,t=j%2?10.951:11.312
      for(const d of [-.156,.156])beam(u,b,v+d,w,t,v+d,.038)
    }
  }
  // 前面高さは点群で確認。催事ごとに動く灯体と吊り物の追加や演出は行わない。
  const l=cx-7.5,r=cx+7.5,h=10.755,b=h-8
  for(const x of [l-.194,l+2.0,cx-3.29,cx+3.24,r-2.,r+.198]){
    beam(x,2.009,-7.793,x,11.433,-7.793,.122)
    beam(x,2.119,-8.911,x,4.52,-7.817,.091)
  }
  box(l-.067,r+.067,b-.069,h+.06,-7.747,-7.51,plate,metal)
  for(const y of [b-.043,h+.026])beam(l-.052,y,-7.502,r+.06,y,-7.502,.072,edge)
  // 会期の公開ガイド W15,000 × H8,000。舞台の明るい面のみを出し、絵・ロゴ・催事映像を複製しない。
  const m=light.material(5,null,[1,1,1])
  const hook='if(any(isnan(result))'
  if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace(hook,`
    float stageView=pow(abs(dot(n,view)),.54);
    vec3 stageTone=mix(vec3(.727,.733,.797),vec3(.860,.838,.906),max(night,after));
    result=mix(vec3(.097,.102,.117),stageTone,.52+.47*stageView);
    `+hook)
  const led=new T.Mesh(new T.PlaneGeometry(15,8),m)
  led.position.set(cx,h-4,-7.455)
  led.name='L06 中央LED表示面'
  root.add(led)
}
