// 大屋根リングの踏切の遮断機。1台分の箱、台、柱、感知器、赤い回転灯の形。
// 寸法は協会の実写521・522・536・537・567・568・625・690番から、56台それぞれを正面図に直して読んだ。
// r は内から外、b は箱の車路側の面から車路へ向かう距離、h は台の上面からの高さ（m）。
import * as T from './lib/three.module.min.js'
const S=0x686c70,EDGE=0x7d8287,DARK=0x24272b,HOLE=0x0c0d0f,ZINC=0x7f868b,POST=0x5e6468
// 箱の中心は点群の値から車路側の面まで.053。台は面から車路へ.76、裏へ.22
export const FACE=.053,ARM=.04
// 台の厚さ。[柱番号][左右][内から外]。一番内側は写真で厚さを読めないので隣と同じにした
export const plinth={
  74:[[.045,.045,.07,.055,.065,.135,.035],[.04,.04,.13,.04,.05,.145,.035]],
  8:[[.04,.04,.14,.045,.05,.12,.03],[.045,.045,.1,.055,.045,.125,.035]],
  22:[[.035,.035,.125,.045,.05,.115,.035],[.035,.035,.135,.045,.055,.11,.035]],
  50:[[.26,.26,.2,.19,.2,.11,.2],[.2,.2,.17,.1,.2,.05,.19]]
}
// 赤い回転灯は内から数えて1、3、5、7番目の台だけ。間の台は灯の無い短い柱
export const lit=i=>i%2===0
// 2台1組の台で、灯の柱が立つ側
export const lampSide=id=>id===50?-1:1
export function ribGeometry(){
  const g=new T.BufferGeometry(),a=[[0,0],[1,0],[0,1]],p=[]
  for(const z of [.5,-.5]){const q=z>0?a:[a[0],a[2],a[1]];for(const [x,y]of q)p.push(x,y,z)}
  for(let i=0;i<3;i++){const [m,n]=[a[i],a[(i+1)%3]];p.push(m[0],m[1],-.5,n[0],n[1],-.5,n[0],n[1],.5,m[0],m[1],-.5,n[0],n[1],.5,m[0],m[1],.5)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();return g
}
// draw: {box(r,y,u,dr,dy,du,色), tube(r,y,u,太さ,高さ,色,種類), part}
export function gateUnit(draw,{id,i,j,r,u,left,right}){
  const {box,part}=draw,d=j*2-1,top=plinth[id][j][i],both=!!(left&&right),v=b=>u-d*(FACE+b)
  const b3=(x,h,b,w,k,t,c)=>box(x,top+h,v(b),w,k,t,c),rod=(x,h,b,w,k,c,kind='post')=>part(kind,x,top+h,v(b),w,k,w,c)
  // 台
  const w=both?1.2:.5
  box(r,top*.5-.01,v(.27),w,top+.02,.98,0xb9b7ae);box(r,top-.001,v(.27),w-.012,.006,.968,0xc4c3b8)
  for(const e of [-1,1]){
    if(!(e<0?left:right))continue
    const x=r+(both?.328*e:0)
    // 本体と足元の継ぎ目
    b3(x,.567,-.125,.365,1.026,.25,S);b3(x,.027,-.125,.371,.054,.256,S);b3(x,1.081,-.125,.369,.012,.254,EDGE)
    // 腕の出る縦長の覆い。箱の面から.09出て、箱より上へ伸びる
    b3(x-.028*e,.985,.045,.16,.43,.09,S);b3(x-.028*e,1.201,.045,.162,.006,.092,EDGE)
    b3(x+.02*e,1.1,.0905,.008,.008,.003,ZINC)
    // 下の細い覆い、掛け金、面の継ぎ目
    b3(x-.045*e,.56,.026,.085,.27,.052,S);b3(x-.045*e,.697,.026,.087,.005,.054,EDGE)
    b3(x+.05*e,.455,.03,.085,.05,.06,DARK);b3(x+.05*e,.447,.061,.06,.03,.003,ZINC)
    b3(x,.7,.0015,.35,.003,.003,DARK);b3(x-.145*e,.703,.004,.05,.008,.008,ZINC);b3(x+.15*e,.075,.004,.02,.01,.008,ZINC)
    // 車路側の札と、腕の側の側面の「接触禁止」
    part('stop',x-.008*e,top+.26,v(.004),.182,.295,1,0xffffff,d>0?Math.PI:0)
    part('hand',x+.186*e,top+.96,v(-.12),.14,.16,1,0xffffff,e*Math.PI/2)
    // 裏の面。札は車路側より高い位置
    part('stop',x,top+.7,v(-.2535),.192,.301,1,0xffffff,d>0?0:Math.PI)
    for(let l=0;l<8;l++)b3(x-.081*e,.93+l*.018,-.2525,.087,.008,.005,0x343b40)
    // 柱。灯の無い台では1台に1本、灯の台では片側に1本
    const lamp=lit(i);if(lamp&&both&&e!==lampSide(id))continue
    const q=.48
    b3(x,.02,q,.27,.012,.27,POST)
    for(const k of [-1,1])for(const l of [-1,1]){rod(x+k*.108,.03,q+l*.108,.026,.02,ZINC);rod(x+k*.108,.047,q+l*.108,.013,.03,ZINC)}
    for(let k=0;k<4;k++)part('rib',x,top+.026,v(q),.115,.13,.009,POST,k*Math.PI/2)
    const high=lamp?2.205:1.975;rod(x,high*.5+.01,q,lamp?.076:.07,high-.02,lamp?ZINC:POST)
    if(!lamp)rod(x,high,q,.072,.006,POST)
    // 感知器。黒い口が腕の伸びる向きを向く
    const sensor=!(lamp&&!both)
    if(sensor){
      const a=x+.075*e;b3(a,1.085,q,.09,.17,.16,S)
      const c=x+.18*e;for(const m of [-1,1]){b3(c,1.085+m*.0825,q,.12,.005,.16,S);b3(c,1.085,q+m*.0775,.12,.17,.005,S)}
      b3(x+.1215*e,1.085,q,.003,.16,.15,HOLE);b3(x+.128*e,1.085,q,.02,.07,.07,HOLE)
      b3(x+.18*e,1.0065,q,.115,.002,.148,HOLE);b3(x+.18*e,1.1635,q,.115,.002,.148,HOLE);for(const m of [-1,1])b3(x+.18*e,1.085,q+m*.074,.115,.155,.002,HOLE)
    }
    if(lamp){
      // 腕と反対側の盤と電線の口
      const c=x-.15*e;b3(c,sensor?.89:1.05,q,.17,.21,.17,S);b3(c,sensor?.998:1.158,q,.174,.006,.174,EDGE);b3(x-.055*e,sensor?.89:1.05,q,.03,.12,.06,DARK)
      // 灯の箱、白い胴、赤い灯
      b3(x,2.288,q,.17,.165,.17,S);b3(x,2.373,q,.178,.008,.178,EDGE)
      rod(x,2.415,q,.135,.075,0xd9d8d2);rod(x,2.462,q,.105,.02,0xb9b8b2)
      rod(x,2.52,q,.1,.1,0xaa2118,'lamp');rod(x,2.576,q,.078,.014,0x791810,'lamp')
    }
  }
}
// 横棒のしま。継手から黒.23、黄の帯.04、以後は約.297ごと、先端は黄と黒の短い帯
export function stripes(tip){
  const n=Math.max(2,Math.round((tip-.38)/.297)),k=(tip-.38)/n,o=[[0,.23,0],[.23,.27,1]]
  for(let i=0;i<n;i++)o.push([.27+i*k,.27+(i+1)*k,i%2])
  o.push([tip-.11,tip-.055,1],[tip-.055,tip,0]);return o
}
