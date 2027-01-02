// 会場の白いテント（共通部品P）。頂が細く尖り、縁に弓形の垂れ幕が付く、角4.0mの組み立てテント。
// 形は協会の360度実写 173-4・174-0（アメリカ館前）。側幕は付いていない。
import {builder,parasolLook,instanced} from './ext-common-p-parasol.js'
const STEEL=8,DISC=3,FABRIC=7
export const tentSide=4
// 角3.0mの組み立て式テント。垂れ幕はまっすぐで、白い支柱の足元に重りが付く。協会の360度実写 177-1・179-1・179-2（フィリピン館の前）。
const popupTent={side:3,eave:2.09,top:3.26,bend:1.6,drop:()=>.36,popup:true}
// 3m×6mの棟のある型。長い辺の中央にも支柱が立つ。同 600-0・598-0（ロボット＆モビリティステーションの裏）。
const ridgeTent={side:3,long:6,ridge:1.49,eave:2.15,top:3.22,bend:1.4,drop:()=>.3,popup:true}
const usual={side:tentSide,eave:2.1,top:3.55,bend:1.45,drop:t=>.17+.28*Math.abs(t)**2.8}
const made=new Map()
const shape=(o=usual)=>near=>{
  const key=(o.popup?2:0)+(o.ridge?2:0)+(near?1:0)
  if(made.has(key))return made.get(key)
  const b=builder(),R=o.side/2,RX=(o.long||o.side)/2,half=o.ridge||0,EAVE=o.eave,TOP=o.top,E=near?[0,.03,.1,.22,.4,.65,1]:o.popup?[0,.3,1]:[0,.08,.35,1],N=near?10:4
  // 遠い形は、頂の留め具の分だけ先端を伸ばす
  const y=e=>e===0&&!near&&!o.popup?TOP+.1:EAVE+(TOP-EAVE)*(1-e)**o.bend
  const drop=o.drop
  for(let k=0;k<4;k++){
    const c=[1,0,-1,0][k],s=[0,1,0,-1][k],at=(e,t)=>[(half+(RX-half)*e)*(c-t*s),y(e)-.05*e*e*(1-t*t),R*e*(s+t*c)]
    for(const back of [false,true]){
      const g=E.map(e=>Array.from({length:N+1},(_,j)=>{
        const t=j/N*2-1,h=.02,q=Math.min(.98,Math.max(e,.03)),u=at(q,t+h).map((v,i)=>v-at(q,t-h)[i]),w=at(q+h,t).map((v,i)=>v-at(q-h,t)[i])
        let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)*(n[1]<0?-1:1)*(back?-1:1);n=n.map(v=>v/l)
        const p=at(e,t);return b.put(back?[p[0],p[1]-.006,p[2]]:p,n,FABRIC,e)
      }))
      for(let a=0;a<E.length-1;a++)for(let j=0;j<N;j++){
        const [p,q,x,z]=[g[a][j],g[a+1][j],g[a+1][j+1],g[a][j+1]]
        for(const [f,h,i]of a||(half&&s)?[[p,x,q],[p,z,x]]:[[p,x,q]])b.idx.push(...(back?[f,i,h]:[f,h,i]))
      }
      // 垂れ幕
      for(let j=0;j<N;j++){
        const [t,v]=[j/N*2-1,(j+1)/N*2-1],o=back?-.006:0,P=(t,d)=>{const p=at(1,t);return [p[0]+o*c,p[1]-d,p[2]+o*s]}
        const q=[P(t,0),P(v,0),P(v,drop(v)),P(t,drop(t))];b.flat(back?q.reverse():q,FABRIC,near?1:.5)
      }
    }
    // 角の支柱、重ねた重り、軒の横棒
    const K=o.popup?.025:.05,[px,pz]=[(RX-K)*(c-s),(R-K)*(s+c)],[qx,qz]=[(RX-K)*(c+s),(R-K)*(s-c)]
    b.box(px,1.04,pz,.045,2.08,.045,o.popup?FABRIC:STEEL)
    if(o.popup){
      // 重りは支柱の内側に寄せた、3段に重ねた筒
      const wx=px-.1*(c-s),wz=pz-.1*(s+c)
      if(!near)b.box(wx,.2,wz,.22,.4,.22,DISC)
      else{
        for(let i=0;i<3;i++){const ring=Array.from({length:10},(_,j)=>{const a=-j/10*2*Math.PI;return [wx+.12*Math.cos(a),wz+.12*Math.sin(a)]});b.prism(ring,.01+i*.135,.13+i*.135,DISC)}
        b.bar([px,1.98,pz],[qx,1.98,qz],.025,.03,STEEL);b.bar([px,1.8,pz],[half*Math.sign(px),TOP-.8,0],.02,.025,STEEL)}
      if(half&&s)b.box(0,1.04,(R-K)*s,.045,2.08,.045,FABRIC)
    }else if(near){
      b.bar([px,2.05,pz],[qx,2.05,qz],.03,.03,STEEL)
      b.bar([px,1.95,pz],[0,2.62,0],.022,.026,STEEL)
      b.box(px,.012,pz,.42,.024,.42,DISC)
      for(let i=0;i<3;i++){const ring=r=>Array.from({length:12},(_,j)=>{const a=-j/12*2*Math.PI;return [px+r*Math.cos(a),pz+r*Math.sin(a)]});b.prism(ring(.165),.03+i*.105,.125+i*.105,DISC)}
    }else b.box(px,.17,pz,.3,.34,.3,DISC)
  }
  // 頂の丸い留め具
  if(near&&!o.popup){const n=10,ring=(r,h)=>Array.from({length:n},(_,j)=>{const a=-j/n*2*Math.PI;return [r*Math.cos(a),h,r*Math.sin(a)]}),A=ring(.085,3.47),B=ring(.055,3.58),C=ring(.02,3.65)
    for(const [p,q]of [[A,B],[B,C]])for(let i=0;i<n;i++){const j=(i+1)%n;b.flat([p[i],p[j],q[j],q[i]],FABRIC,.5)}
    b.flat(C,FABRIC,.5)}
  const g=b.done();made.set(key,g);return g
}
// items は [x,y,z,角rad,横の倍率?,縦の倍率?]（グループ内の座標、角は stockMesh と同じ向き）。
export const tents=(group,light,items,name)=>instanced(group,light,shape(),items,name)
export const popupTents=(group,light,items,name)=>instanced(group,light,shape(popupTent),items,name)
export const ridgeTents=(group,light,items,name)=>instanced(group,light,shape(ridgeTent),items,name)
