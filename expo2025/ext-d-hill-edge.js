// 休憩所4の東の縁。草の帯、黒い網の柵、銀の手すり（411番の実写を真上の図に直して測った。手すりは見えているZ-117.5まで）。
import * as T from './lib/three.module.min.js'
import {tuft,within} from './ext-d-thai-yard.js'
import {field} from './ext-d-grass-field.js'
import {eastEdge,LEVEL} from './ext-d-hill-level.js'
export const strip=[[93.2,-111.15],[92.55,-111.0],[91.95,-110.25],[91.40,-109.2],[91.25,-108.2],[91.50,-107.0],[91.35,-106.0],[91.35,-104.3],[93.2,-104.3]]
export function hillEdge(scene,light,ground){
 const root=new T.Group();root.name='休憩所4・東の縁';const p=[],c=[],I=[]
 const quad=(L,k)=>{const i=p.length/3;for(const v of L){p.push(...v);c.push(...k)}I.push(i,i+1,i+2,i,i+2,i+3)}
 const box=(x0,x1,y0,y1,z0,z1,k)=>{const f=(a,b,d)=>[[x0,x1][a],[y0,y1][b],[z0,z1][d]];for(const q of[[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]])quad(q.map(v=>f(...v)),k)}
 const tube=(a,b,r,k,n=8)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),u=new T.Vector3(...(Math.abs(d.y)>.9?[1,0,0]:[0,1,0])).cross(d).normalize(),v=u.clone().cross(d);for(let i=0;i<n;i++){const q=j=>{const h=j*2*Math.PI/n,x=Math.cos(h)*r,y=Math.sin(h)*r;return [u.x*x+v.x*y,u.y*x+v.y*y,u.z*x+v.z*y]},s=q(i),t=q(i+1);quad([a.map((w,j)=>w+s[j]),b.map((w,j)=>w+s[j]),b.map((w,j)=>w+t[j]),a.map((w,j)=>w+t[j])],k)}}
 const black=[.020,.021,.023],silver=[.42,.43,.44],F=93.56,g=(x,z)=>ground(x,z)
 // 黒い網の柵。通路の下の地面に立つ。右の端に細い門
 const posts=[-113.70,-112.07,-110.73,-109.90,-109.40]
 posts.forEach((z,i)=>{const w=i>2?.035:.022;box(F-w,F+w,-.02,i>2?1.18:1.14,z-w,z+w,black)})
 for(const y of[.12,.56,.96,1.10])box(F-.012,F+.012,y-.013,y+.013,-113.7,-109.4,black)
 for(let z=-113.65;z<-109.42;z+=.05)box(F-.0022,F+.0022,.12,1.10,z-.0022,z+.0022,black)
 for(let y=.22;y<1.08;y+=.10)box(F-.002,F+.002,y-.002,y+.002,-113.7,-109.4,black)
 box(F-.05,F+.05,.80,.87,-109.86,-109.72,black)
 // 銀の手すり。通路の東の縁に沿う
 const R=[];for(let z=-111.92;z>=-125.6;z-=.76)R.push([eastEdge(z)-.05,z]);const top=LEVEL+.04
 for(const [X,z]of R)tube([X,top-.06,z],[X,top+1.03,z],.017,silver)
 for(let i=1;i<R.length;i++)for(const [h,r]of[[1.04,.021],[.52,.004],[.26,.004]])tube([R[i-1][0],top+h,R[i-1][1]],[R[i][0],top+h,R[i][1]],r,silver)
 // 通路の縁の立ち上がり
 for(let z=-111.5;z>-137.9;z-=1.2){const w=Math.max(z-1.2,-138);quad([[eastEdge(z)+.012,-.03,z],[eastEdge(w)+.012,-.03,w],[eastEdge(w)+.012,LEVEL+.036,w],[eastEdge(z)+.012,LEVEL+.036,z]],[.40,.385,.375])}
 // 草の下の土
 const S=.25,soil=[.085,.075,.050];for(let x=91.2;x<93.2;x+=S)for(let z=-111.2;z<-104.3;z+=S)if(within(strip,x+S/2,z+S/2))quad([[x,z+S],[x+S,z+S],[x+S,z],[x,z]].map(([a,d])=>[a,g(a,d)+.012,d]),soil)
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('color',new T.Float32BufferAttribute(c,3));G.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));G.setIndex(I);G.computeVertexNormals()
 const m=light.material(9,null,[1,1,1],true);m.side=T.DoubleSide;const o=new T.Mesh(G,m);o.name='休憩所4・東の縁の柵と手すり';o.castShadow=true;root.add(o)
 // 膝丈の細い草。外へしだれる
 let s=40417;const r=()=>(s=(s*48271)%2147483647)/2147483647,items=[]
 for(let i=0;i<900&&items.length<150;i++){const x=91.2+2*r(),z=-111.2+6.9*r();if(within(strip,x,z)&&!items.some(q=>Math.hypot(q[0]-x,q[1]-z)<.20))items.push([x,z,.8+.45*r(),6.283*r()])}
 const leaf=light.material(5,null,[1,1,1],true);leaf.side=T.DoubleSide
 const Q=new T.Quaternion(),up=new T.Vector3(0,1,0),at=new T.Vector3(),size=new T.Vector3()
 field(root,'休憩所4・東の縁の草',[0,1,2].map(l=>tuft(913,64,.011,.95,[[.21,.265,.125],[.255,.31,.16],[.32,.31,.19]],undefined,l)),leaf,items,([x,z,k,a],t)=>t.compose(at.set(x,g(x,z)-.01,z),Q.setFromAxisAngle(up,a),size.set(.70*k,.62*k,.70*k)),160)
 root.userData.tufts=items.length;scene.add(root);return root
}
