import * as T from './lib/three.module.min.js'
import {builder} from './hall-x04-parts.js'
import {ROOM,POST,SLIM} from './hall-x04-plan.js'
import {CUBE} from './hall-x04-room.js'

// 天井から逆さに下がる黒い六軸の腕と、先端のミラーキューブ。
// 竣工写真（北東向き）に写る直接像と、北・東のガラスに映る二つの鏡像から、輪郭を実寸に直して作る。
// x は根元の軸から箱へ向かう水平距離、y は館内の床からの高さ、z は左右。写真の姿勢をそのまま書く。
export const BASE=[ROOM.u+POST.at,ROOM.v+POST.at]
const SHOULDER=[.36,6.80],ELBOW=[.20,5.50],WRIST=[1.25,5.855],HOLD=[2.57,5.97]
const UPPER=Math.hypot(SHOULDER[0]-ELBOW[0],SHOULDER[1]-ELBOW[1]),FORE=Math.hypot(WRIST[0]-ELBOW[0],WRIST[1]-ELBOW[1])
const M=()=>new T.Matrix4(),V=(...a)=>new T.Vector3(...a)

export function armShape(fine=1){
  const b=builder(),{box,bar,tube,quad,tri}=b
  const ink=e=>({c:[.021,.021,.023],e}),rub=e=>({c:[.009,.009,.010],e}),metal=e=>({c:[.21,.21,.21],e})
  const n=k=>Math.max(6,Math.round(k*fine))
  const rod=(p,q,r,o,k=14)=>tube([p,q],r,n(k),o)
  // 蛇腹のホース。節の太さを交互に変える。
  const hose=(points,r,e)=>{
    const c=new T.CatmullRomCurve3(points.map(p=>V(...p))),k=Math.round(points.length*9*fine)
    tube(c.getPoints(k).map(p=>p.toArray()),Array.from({length:k+1},(_,i)=>r*(i%2?.84:1.08)),n(8),rub(e))
  }
  // 輪郭を左右へ押し出した鋳物。両側の角は斜めに落とす。輪郭は反時計回り。
  const cast=(line,half,cut,o,z=0)=>{
    const m=line.length,inner=line.map((p,i)=>{
      const a=line[(i+m-1)%m],c=line[(i+1)%m]
      const f=(x,y)=>{const l=Math.hypot(y[0]-x[0],y[1]-x[1]);return [(x[1]-y[1])/l,(y[0]-x[0])/l]}
      const g=f(a,p),h=f(p,c),k=1+g[0]*h[0]+g[1]*h[1],s=cut/Math.max(.45,k)
      return [p[0]+(g[0]+h[0])*s,p[1]+(g[1]+h[1])*s]
    })
    const rows=[[inner,z-half],[line,z-half+cut],[line,z+half-cut],[inner,z+half]]
    for(let k=0;k<3;k++)for(let i=0;i<m;i++){
      const j=(i+1)%m,[A,p]=rows[k],[B,q]=rows[k+1]
      quad([...A[i],p],[...A[j],p],[...B[j],q],[...B[i],q],o)
    }
    const pts=inner.map(p=>new T.Vector2(...p))
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(pts,[])){
      const P=(q,w)=>[...inner[q],w],front=(pts[j].x-pts[i].x)*(pts[k].y-pts[i].y)-(pts[k].x-pts[i].x)*(pts[j].y-pts[i].y)>0
      const [a,c]=front?[j,k]:[k,j]
      tri(P(i,z+half),P(a,z+half),P(c,z+half),o);tri(P(i,z-half),P(c,z-half),P(a,z-half),o)
    }
  }
  // 4：箱の下面に固定した取付台。部屋の向きにそろい、回らない。
  const f=ink(4),t=.365,l=.29,y1=POST.low-.004,y0=7.50
  quad([-l,y0,l],[l,y0,l],[t,y1,t],[-t,y1,t],f);quad([l,y0,-l],[-l,y0,-l],[-t,y1,-t],[t,y1,-t],f)
  quad([l,y0,l],[l,y0,-l],[t,y1,-t],[t,y1,t],f);quad([-l,y0,-l],[-l,y0,l],[-t,y1,t],[-t,y1,-t],f)
  for(const x of [-.2,.2])for(const z of [-.31,.31])box(x-.012,x+.012,7.52,7.62,z-.012,z+.012,metal(4))
  // 0：旋回台から肩。
  const o=ink(0)
  rod([0,7.52,0],[0,7.455,0],.335,o,28);tube([[0,7.46,0],[0,7.44,0],[0,7.385,0],[0,7.365,0]],[.41,.445,.445,.40],n(30),o)
  cast([[-.02,6.74],[.10,6.62],[.30,6.60],[.46,6.68],[.55,6.63],[.70,6.62],[.75,6.74],[.70,6.88],[.67,7.00],[.61,7.13],[.53,7.26],[.42,7.375],[-.33,7.375],[-.355,7.08],[-.31,6.88],[-.07,6.87]],.23,.07,o)
  rod([SHOULDER[0],SHOULDER[1],-.29],[SHOULDER[0],SHOULDER[1],.29],.205,o,24)
  rod([.55,6.565,.02],[.86,6.515,.02],.088,o,16);rod([.85,6.516,.02],[.905,6.51,.02],.062,o,14)
  // 背中側の釣り合い装置。先端だけ明るい金属の棒が見える。
  rod([-.17,7.24,0],[-.47,6.63,0],.088,o,16);rod([-.46,6.65,0],[-.625,6.315,0],.066,metal(0),14)
  rod([-.625,6.315,-.09],[-.625,6.315,.09],.05,o,12)
  // 旋回台の後ろの電装と、輪になったホース。
  box(-.60,-.40,7.44,7.62,-.13,.13,o);rod([-.58,7.55,.06],[-.72,7.56,.06],.045,o,12);rod([-.58,7.50,-.06],[-.69,7.50,-.06],.04,o,12)
  hose([[-.70,7.56,.06],[-.80,7.68,.12],[-.90,7.76,.18],[-.84,7.84,.2],[-.74,7.76,.15],[-.66,7.62,.05]],.017,0)
  hose([[-.52,7.60,-.08],[-.60,7.67,-.10],[-.68,7.58,-.12],[-.655,7.20,-.12],[-.60,6.80,-.11],[-.47,6.56,-.11],[-.36,6.62,-.11],[-.27,6.88,-.10]],.024,0)
  hose([[-.18,6.90,-.17],[-.18,6.70,-.19],[-.11,6.64,-.2],[-.03,6.70,-.2],[.08,6.66,-.21]],.020,0)
  // 1：上腕。断面は八角形で、後ろに細い平行の棒が付く。
  const u=ink(1)
  cast([[.10,5.58],[.50,5.58],[.525,5.77],[.60,6.02],[.625,6.30],[.595,6.56],[.50,6.76],[.36,6.84],[.20,6.78],[.135,6.60],[.12,5.92]],.19,.085,u)
  rod([ELBOW[0]+.02,ELBOW[1]+.02,-.26],[ELBOW[0]+.02,ELBOW[1]+.02,.26],.15,u,22)
  rod([.015,6.70,.03],[-.035,5.56,.03],.050,u,14)
  rod([.015,6.68,-.05],[.015,6.68,.11],.072,u,14);rod([-.035,5.60,-.05],[-.035,5.60,.11],.068,u,14);bar([.015,6.68,.03],[.24,6.76,.03],.09,.10,u)
  hose([[.10,6.58,-.13],[.095,6.32,-.15],[.115,6.06,-.15],[.05,5.90,-.13],[-.09,5.79,-.11],[-.07,5.66,-.09]],.021,1)
  hose([[.46,6.44,.21],[.58,6.44,.30],[.66,6.30,.32],[.58,6.14,.30],[.47,6.10,.23],[.47,5.86,.22],[.42,5.62,.2]],.020,1)
  hose([[-.22,6.92,.18],[-.24,6.66,.20],[-.12,6.44,.21],[.10,6.24,.20]],.019,1)
  // 2：肘の大きな面取りの塊と、先の細い前腕。
  const s=ink(2)
  cast([[-.15,5.34],[.06,5.21],[.32,5.30],[.42,5.43],[.45,5.68],[.34,5.78],[.04,5.78],[-.15,5.72],[-.28,5.52]],.25,.10,s)
  rod([-.12,5.70,.10],[-.25,5.70,.10],.050,s,12);rod([-.10,5.72,-.10],[-.21,5.74,-.10],.042,s,12)
  tube([[.34,5.55,0],[.52,5.62,0],[.80,5.72,0],[1.06,5.812,0],[1.13,5.84,0]],[.135,.108,.098,.092,.10],n(18),s)
  // 前腕の側面に貼られた金色の細い表示。文字は写真から読めないので、位置と色だけを残す。
  for(const z of [-1,1]){const a=[.60,5.665],c=[.88,5.765],q=z*.1065,g={c:[.10,.072,.028],e:2},h=.018;z>0?quad([a[0],a[1]-h,q],[c[0],c[1]-h,q],[c[0],c[1]+h,q],[a[0],a[1]+h,q],g):quad([c[0],c[1]-h,q],[a[0],a[1]-h,q],[a[0],a[1]+h,q],[c[0],c[1]+h,q],g)}
  hose([[.36,5.37,.05],[.55,5.46,.05],[.73,5.55,.04],[.92,5.655,.03],[1.03,5.67,.03],[1.13,5.58,.03],[1.24,5.35,.02],[1.36,5.14,.01],[1.48,5.08,0],[1.61,5.15,0],[1.71,5.32,0],[1.78,5.52,0]],.021,2)
  // 3：手首と取付板。箱の背面へ届く。
  const h=ink(3),[wx,wy]=WRIST
  tube([[1.09,wy,0],[1.12,wy,0],[1.19,wy,0],[1.21,wy,0],[1.29,wy,0],[1.31,wy,0],[1.385,wy,0],[1.40,wy,0]],[.095,.125,.127,.112,.112,.127,.127,.10],n(20),h)
  rod([1.39,wy,0],[1.79,wy,0],.074,h,18);rod([1.74,wy,0],[1.792,wy,0],.14,h,20)
  box(1.788,HOLD[0]-CUBE-.002,HOLD[1]-.33,HOLD[1]+.33,-.33,.33,metal(3))
  return b.geometry()
}
// 支柱と箱、ガラス上の細長い箱。いずれも鏡張り。
export function housings(){
  const b=builder(),{box,quad}=b,[u,v]=BASE,o={c:[1,1,1],k:7},dark={c:[1,1,1],k:8},{half:a,cap:h,low,mid,high}=POST
  box(u-a,u+a,mid,high,v-a,v+a,o,'nsewt')
  box(u-h,u+h,low,mid,v-h,v+h,o,'nsewt');quad([u-h,low,v-h],[u+h,low,v-h],[u+h,low,v+h],[u-h,low,v+h],dark)
  // 支柱の上は細く、天井の開口の奥まで暗い。
  box(u-.09,u+.02,high,ROOM.top+.02,v-.09,v+.02,dark,'nsew')
  // 鏡の帯の下端に付く箱。用途は確認できないため、外形と下面の黒い溝だけを作る。
  const c=ROOM.cell,g=ROOM.u-ROOM.half,e=ROOM.v-ROOM.half
  const frame=(p,q,r,s,y,m)=>{
    // 下面の縁だけを残し、内側は奥まった黒い面にする。
    const face=(a,b,c,d,o)=>quad([a,y,c],[b,y,c],[b,y,d],[a,y,d],o)
    face(p,q,r,r+m,o);face(p,q,s-m,s,o);face(p,p+m,r+m,s-m,o);face(q-m,q,r+m,s-m,o);face(p+m,q-m,r+m,s-m,dark)
  }
  const slim=(a0,a1,side)=>{
    const {low:lo,high:hi,deep:d}=SLIM
    if(side==='n'){box(g,g+d,lo,hi,e+a0,e+a1,o,'sewt');frame(g,g+d,e+a0,e+a1,lo,.035)}
    else{box(g+a0,g+a1,lo,hi,e,e+d,o,'nswt');frame(g+a0,g+a1,e,e+d,lo,.035)}
  }
  slim(.03,c-.03,'n');slim(5*c+.03,6*c-.03,'n');slim(4*c+.03,5*c-.03,'e');slim(5*c+.03,6*c-.03,'e')
  return b.geometry()
}
// 手首の位置から肩と肘の角を解き、部材ごとの行列と、反射計算用の節の座標を返す。
export function armPose(){
  const links=[M(),M(),M(),M(),M()],cube=M(),turn=new T.Matrix3(),at=V(0,0,0),arm=Array.from({length:11},()=>new T.Vector4())
  const root=M(),step=M(),p=V(0,0,0)
  links[4].makeTranslation(BASE[0],0,BASE[1])
  const local=(m,x,y,z,out,r)=>{p.set(x,y,z).applyMatrix4(m);out.set(p.x-ROOM.u,p.y,p.z-ROOM.v,r)}
  // 部材は写真の姿勢の座標で書いてあるので、節 a を b へ移し、角 t だけ回す行列を作る。
  const swing=(m,a,b,t)=>m.copy(root).multiply(step.makeRotationZ(t).setPosition(b[0],b[1],0)).multiply(step.makeTranslation(-a[0],-a[1],0))
  const rest=[Math.atan2(ELBOW[1]-SHOULDER[1],ELBOW[0]-SHOULDER[0]),Math.atan2(WRIST[1]-ELBOW[1],WRIST[0]-ELBOW[0])]
  // move：0で竣工写真の姿勢、1で演出中の大きさ。seconds はゆっくりした往復だけに使う。
  function set(seconds,move){
    const w=(k,a)=>Math.sin(seconds*k+a)*move
    const heading=.34*w(.113,.2),r=WRIST[0]+.13*w(.071,1.1),y=WRIST[1]+.20*w(.093,.5),pitch=.24*w(.083,2.),roll=.62*w(.061,.9),yaw=.12*w(.052,3.1)
    // x軸を北東の隅へ向ける。
    root.makeRotationY(Math.PI*.75+heading).setPosition(BASE[0],0,BASE[1])
    const dx=r-SHOULDER[0],dy=y-SHOULDER[1],D=Math.min(UPPER+FORE-.01,Math.hypot(dx,dy))
    const down=Math.atan2(-dy,dx),bend=Math.acos((UPPER**2+D*D-FORE**2)/(2*UPPER*D)),upper=-(down+bend)
    const e=[SHOULDER[0]+UPPER*Math.cos(upper),SHOULDER[1]+UPPER*Math.sin(upper)],fore=Math.atan2(y-e[1],r-e[0])
    links[0].copy(root)
    swing(links[1],SHOULDER,SHOULDER,upper-rest[0])
    swing(links[2],ELBOW,e,fore-rest[1])
    links[3].copy(root).multiply(step.makeRotationZ(pitch).setPosition(r,y,0)).multiply(step.makeRotationX(roll)).multiply(step.makeRotationY(yaw)).multiply(step.makeTranslation(-WRIST[0],-WRIST[1],0))
    cube.copy(links[3]).multiply(step.makeTranslation(HOLD[0],HOLD[1],0))
    at.setFromMatrixPosition(cube)
    turn.setFromMatrix4(cube).transpose()
    // 二度目以降の反射に使う、太さの違う棒。取付台・肩・上腕・肘・前腕、平行の棒、釣り合い装置。
    const [a,b,c,d]=links
    local(a,0,7.60,0,arm[0],.36);local(a,.06,7.28,0,arm[1],.29);local(a,.42,6.74,0,arm[2],.205)
    local(b,.36,5.80,0,arm[3],.21);local(c,.08,5.49,0,arm[4],.112);local(c,1.10,5.83,0,arm[5],.105);local(d,1.80,WRIST[1],0,arm[6],0)
    local(b,.015,6.68,.03,arm[7],.052);local(b,-.035,5.60,.03,arm[8],0);local(a,-.17,7.24,0,arm[9],.08);local(a,-.625,6.315,0,arm[10],0)
    at.set(at.x-ROOM.u,at.y,at.z-ROOM.v)
  }
  set(0,0)
  return {set,links,cube,turn,at,arm}
}
