// スシローの棟の裏（北側）の壁に付く設備。元の画像では、ぼやけた写真として壁に貼られていた。
// 位置と大きさは元の画像（幅15.2mの壁を1画素約5mmに拡大）から読んだ。北側は協会の360度実写に写らないので、資料はこの画像1点。
import * as T from './lib/three.module.min.js'
const A=[-70.32,-169.31],B=[-55.22,-168.02],L=Math.hypot(B[0]-A[0],B[1]-A[1]),x=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[x[1],-x[0]]
const at=(s,y,d)=>[A[0]+x[0]*s+n[0]*d,y,A[1]+x[1]*s+n[1]*d]
export function sushiroBack(scene,light){
 const P=[],K=[],I=[]
 const quad=(a,b,c,d,t)=>{const k=P.length/3;P.push(...a,...b,...c,...d);for(let i=0;i<4;i++)K.push(...t);I.push(k,k+1,k+2,k,k+2,k+3)}
 const box=(s0,s1,y0,y1,d0,d1,t)=>{
  quad(at(s0,y0,d1),at(s1,y0,d1),at(s1,y1,d1),at(s0,y1,d1),t);quad(at(s0,y0,d0),at(s0,y0,d1),at(s0,y1,d1),at(s0,y1,d0),t);quad(at(s1,y0,d1),at(s1,y0,d0),at(s1,y1,d0),at(s1,y1,d1),t)
  quad(at(s0,y1,d1),at(s1,y1,d1),at(s1,y1,d0),at(s0,y1,d0),t);quad(at(s0,y0,d0),at(s1,y0,d0),at(s1,y0,d1),at(s0,y0,d1),t)}
 // 縦の筒。prof=[[半径,高さ],…]
 const turn=(s,d,prof,t,N=14)=>{for(let j=0;j<prof.length-1;j++)for(let i=0;i<N;i++){const a=i/N*6.28319,c=(i+1)/N*6.28319,p=(q,e)=>at(s+Math.cos(e)*q[0],q[1],d+Math.sin(e)*q[0]);quad(p(prof[j],a),p(prof[j],c),p(prof[j+1],c),p(prof[j+1],a),t)}}
 const zinc=[.60,.62,.63],pipe=[.62,.63,.63],dark=[.16,.165,.18],grey=[.56,.575,.58],lamp=[.40,.41,.42]
 // 四角い排気の覆い。上が斜め、下が開く。
 const hood=(s,y,w,h,e)=>{const t=zinc,s0=s-w/2,s1=s+w/2,y1=y+h/2,y0=y-h/2
  quad(at(s0,y1,.06),at(s1,y1,.06),at(s1,y1-h*.38,e),at(s0,y1-h*.38,e),t);quad(at(s0,y1-h*.38,e),at(s1,y1-h*.38,e),at(s1,y0,e),at(s0,y0,e),t)
  for(const q of[s0,s1]){quad(at(q,y0,0),at(q,y0,e),at(q,y1-h*.38,e),at(q,y1,.06),t);quad(at(q,y1,0),at(q,y1,.06),at(q,y0,0),at(q,y0,0),t)}
  quad(at(s0,y0+.05,0),at(s1,y0+.05,0),at(s1,y0+.05,e-.01),at(s0,y0+.05,e-.01),[.05,.055,.06]);box(s0-.03,s1+.03,y0-.02,y1+.03,0,.02,zinc)}
 for(const s of[.97,4.83,8.12,8.67])hood(s,2.95,s===8.67?.40:.52,.36,.34)
 // 丸い換気の蓋
 for(const [s,y,r]of[[2.11,2.95,.12],[5.31,2.95,.12],[5.85,2.95,.12],[9.82,2.95,.12],[1.14,2.18,.10],[4.36,2.16,.065],[7.70,2.16,.065]])for(let i=0;i<14;i++){const a=i/14*6.28319,c=(i+1)/14*6.28319,g=(q,e,d)=>at(s+Math.cos(e)*q,y+Math.sin(e)*q,d);quad(g(r,a,0),g(r,c,0),g(r*.86,c,.11),g(r*.86,a,.11),grey);quad(g(r*.86,a,.11),g(r*.86,c,.11),g(0,c,.125),g(0,a,.125),grey)}
 // 電源の箱と2本の配管
 box(2.43,2.98,2.84,3.24,0,.24,grey);box(2.63,2.71,.05,2.84,.03,.11,pipe);box(2.78,2.86,.05,2.84,.03,.11,pipe)
 // 壁を横に走るガス管と、ボンベへの下り
 const g=.035;box(3.98,10.95,3.23,3.23+g,.05,.05+g,pipe);box(3.98,3.98+g,1.96,3.23,.05,.05+g,pipe);box(3.98,5.0,1.94,1.94+g,.05,.05+g,pipe);box(4.97,4.97+g,1.45,1.94,.05,.05+g,pipe);box(3.72,6.6,1.52,1.52+g,.05,.05+g,pipe)
 box(3.92,4.20,1.68,1.90,.02,.20,grey);box(4.30,4.56,1.66,1.90,.02,.20,[.66,.67,.66])
 for(let s=4.6;s<10.9;s+=1.55)box(s,s+.04,3.20,3.30,0,.10,dark)
 // 太い竪樋と細い管
 turn(7.09,.10,[[.062,.02],[.062,2.96],[0,2.97]],pipe,12);for(const y of[.6,1.7,2.7])box(7.01,7.17,y,y+.035,0,.17,lamp);box(7.22,7.27,.02,.86,.03,.08,lamp);box(8.50,8.53,.02,2.77,.02,.05,[.30,.30,.30])
 // LPガスの50kgボンベ7本。明るい灰色の胴と首の覆い、留める鎖。
 for(const [s,t]of[[3.77,[.68,.69,.67]],[4.16,[.50,.51,.51]],[4.55,[.68,.69,.67]],[4.94,[.66,.67,.65]],[5.38,[.67,.68,.66]],[5.78,[.52,.53,.53]],[6.18,[.68,.69,.67]]]){
  turn(s,.26,[[.15,.04],[.182,.10],[.182,1.12],[.165,1.22],[.105,1.30],[.045,1.33]],t,18);turn(s,.26,[[.085,1.31],[.085,1.45]],t,12);turn(s,.26,[[.022,1.33],[.022,1.43],[0,1.44]],[.45,.38,.18],8);box(s-.012,s+.012,1.41,1.53,.10,.27,[.10,.10,.11])}
 box(3.55,6.42,.86,.885,.448,.462,lamp);box(3.50,6.46,0,.04,.02,.50,[.44,.44,.43])
 // 消火器の箱
 box(3.32,3.52,.06,.80,.03,.24,[.55,.030,.035])
 const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('color',new T.Float32BufferAttribute(K,3));G.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));G.setIndex(I);G.computeVertexNormals();G.computeBoundingSphere()
 const m=light.material(10,null,[1,1,1],true);m.side=T.DoubleSide
 const o=new T.Mesh(G,m);o.name='スシローの棟の裏の設備';o.castShadow=o.receiveShadow=true;scene.add(o)
}
