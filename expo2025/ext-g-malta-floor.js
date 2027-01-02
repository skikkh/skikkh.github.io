// マルタ館（P37）の前の床。磨いた茶色の板石、点字の溝と点の帯、両脇の黒い水盤を抜いた床。
// 根拠: 協会の360度実写 39-1 の元の細かさの画像と、それを真上に起こした図（水盤の幅7.62mで縮尺を確かめた）。
// 寸法: 板石は約0.3m×0.9m、横長でずらし貼り。点の帯は長さ約7.2m、幅0.3m。色は同じ日の1回の撮影だけが根拠。
// 局所座標は malta-basin.js と同じ向き。x は入口の中心を0とし、z は道の側が正。
import * as T from './lib/three.module.min.js'
import {accessMaterials} from './service-lanes.js'
const [cx,cz]=[38.89,171.96],world=(x,z)=>{x-=1.639;return [cx+.958*x-.2867*z,cz+.2867*x+.958*z]}
const outer=[[-10.12,3.56],[-8.34,1.15],[9.04,-.08],[12.77,-.16],[14.47,12.49],[14.2,14.95],[7,14.7],[0,14.42],[-9.9,14.02]]
const pool=s=>[[1.242,1.345],[7.568,3.532],[7.94,11.346],[3.81,11.346]].map(([x,z])=>[s*x,z])
export function maltaFloor(scene,light,ground){
 const v=a=>a.map(p=>new T.Vector2(...p)),holes=[pool(1),pool(-1)],all=[outer,...holes].flat(),P=[],U=[],C=[],N=[],J=[]
 for(const [x,z] of all){const [X,Z]=world(x,z);P.push(X,ground(X,Z)+.0065,Z);U.push(11,Z);C.push(.66,.60,.525);N.push(0,1,0)}
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(v(outer),holes.map(v))){
  const [p,q,r]=[all[a],all[b],all[c]];J.push(a,...((q[1]-p[1])*(r[0]-p[0])-(q[0]-p[0])*(r[1]-p[1])>0?[b,c]:[c,b]))}
 const g=new T.BufferGeometry()
 for(const [n,a,k] of [['position',P,3],['uv',U,2],['color',C,3],['normal',N,3]])g.setAttribute(n,new T.Float32BufferAttribute(a,k));g.setIndex(J)
 const m=accessMaterials(light).pavement,key='gloss=.026+.018*coarse;'
 if(m.fragmentShader.split(key).length!==2)throw Error('マルタ館の床の式が合いません')
 m.fragmentShader='float slabSeed(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+m.fragmentShader.replace(key,`${key}
    {vec2 s=P.xz-vec2(${cx},${cz});s=vec2(.958*s.x+.2867*s.y+1.639,-.2867*s.x+.958*s.y);
    vec2 e=max(fwidth(s),vec2(.0004));float row=floor(s.y/.3),x=s.x/.9+slabSeed(vec2(row,2.)),t=slabSeed(vec2(floor(x),row));
    float close_=1.-smoothstep(.08,.35,e.y),vein=texture2D(grain,vec2(s.x*.37+t*5.,s.y*1.9+t*3.)).g-.5,mild=texture2D(grain,s*.043).g-.5;
    base=vec3(.66,.60,.525)*(1.+.11*(t-.5)*close_+.15*vein*close_+.10*mild);
    base=mix(base,base*vec3(1.02,.99,.965),step(.62,slabSeed(vec2(row,floor(x)+7.))));
    float jy=.15-abs(fract(s.y/.3)-.5)*.3,jx=(.5-abs(fract(x)-.5))*.9;
    base*=1.-.34*(1.-smoothstep(.002,.004+e.y,jy))*min(1.,.006/e.y);base*=1.-.30*(1.-smoothstep(.002,.004+e.x,jx))*min(1.,.006/e.x);
    gloss=.21+.05*vein;
    // 濃い灰色の点字の帯。中央の4本の溝と、道に沿う点
    vec2 q=vec2(s.x,s.y-(13.88+.04*s.x));vec3 lead=vec3(.355,.365,.385);
    if(abs(s.x)<.15&&s.y>.4&&q.y<-.15){float f=abs(fract(s.x/.075)-.5)*.075;base=lead*(1.+.32*(1.-smoothstep(.009,.012+e.x,f)));base*=1.-.2*(1.-smoothstep(.002,.004+e.y,(.5-abs(fract(s.y/.3)-.5))*.3));gloss=.12;}
    if(abs(q.y)<.15&&s.x>-3.5&&s.x<3.75){vec2 c=(fract(q/.06)-.5)*.06;float near_=1.-smoothstep(.012,.05,e.y);base=lead*(1.+near_*(.36*(1.-smoothstep(.011,.014+e.x,length(c)))-.05));base*=1.-.22*(1.-smoothstep(.002,.004+e.x,(.5-abs(fract(q.x/.3)-.5))*.3));gloss=.10;}
    // 道の側の縁の見切り
    base*=1.-.22*(1.-smoothstep(.02,.05+2.*e.y,14.42+.04*s.x-s.y));}`)
 const f=new T.Mesh(g,m);f.name='マルタ館の前の板石';scene.add(f);return f
}
