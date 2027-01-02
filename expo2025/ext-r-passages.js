// 屋上の斜面を抜ける通路13か所の、入口の額縁と手すりと溝の蓋。トイレへ5か所（roofPassages）、エレベーターと階段へ8か所（stairPassages）。
// 元の3Dは、トイレ側が丸い棒2本だけ、エレベーターと階段の側は高い枠が入口まで続き、屋上の低い手すりともつながっていなかった。
// 根拠: 協会の360度実写 729、747、759、765、778（入口の正面。晴れ、曇り、夕方）と、通路の中の 760、766。5か所とも同じ形。
// 支柱の間隔1.2mと最初の位置、左右の間隔は、元の roof-rooms.js にあった点群の値を引き継いだ。入口の斜めの線は timber.dat の群100の木組みの上端に合わせ、木組みは変えていない。
import * as T from './lib/three.module.min.js'
import {landingRails,zinc,plate,wire,bolt} from './ext-r-landing-rails.js'
const V=(x,y,z)=>new T.Vector3(x,y,z)
// 番号: [最初の支柱の半径, 額縁の上の端の半径, 屋上の低い手すりの端（左右の |t| と半径）]
const sites={41:[316.25,324.12,1.59,314.86],42:[315.95,322.53,1.33,314.55],43:[316.05,323.05,1.30,314.61],44:[315.85,323.05,1.30,314.61],45:[315.45,323.05,1.30,314.61]}
// エレベーター（1〜5号機）と階段の通路。実写 756、744、737、797、789、781、770（どれも入口の正面）。136度は近い実写が無く、遠くの729と724で入口があることだけ確かめた。
// [名前, 中心の方位, 入口の床の高さ, 奥の床の高さ, 額縁の上の端の半径, 高い枠の始まりの半径, 左の枠の線 t と半径の2点, 右の線, 屋上の低い手すりの端（左 t, 半径, 右 t, 半径）, 誘導帯の左右の端]
const stairs=[
  ['北',0.5,11.555,11.636,323.12,318.35,[-1.041,330.162,-1.311,314.696],[1.599,329.531,1.340,314.656],[-1.28, 314.65, 1.32, 314.65],[-0.49, -0.19]],
  ['北東',57.09,12.3,12.376,322.58,318.35,[-1.132,330.187,-1.398,314.911],[1.619,329.531,1.363,314.865],[-1.4, 314.51, 1.32, 314.54],[-0.52, -0.21]],
  ['東',93.12,12.43,12.506,322.53,318.35,[-1.628,329.530,-1.376,314.865],[1.122,330.139,1.385,314.914],[-1.33, 314.53, 1.35, 314.48],[0.21, 0.51]],
  ['南東',136.41,12.445,12.526,324.12,318.1,[-1.283,318.102,-1.344,314.503],[1.377,318.056,1.315,314.457],[-1.6, 314.23, 1.58, 314.24],undefined],
  ['南',167.16,12.445,12.526,324.13,318.35,[-1.780,329.527,-1.528,314.891],[1.249,329.580,1.503,314.943],[-1.60,314.84,1.58,314.94],null],
  ['南西',225.95,12.445,12.526,324.13,318.35,[-1.782,329.523,-1.532,314.890],[1.246,329.578,1.502,314.941],[-1.61,314.89,1.57,314.89],null],
  ['西',263.28,12.4905,12.572,323.06,318.35,[-1.556,330.100,-1.290,314.654],[1.085,330.157,1.350,314.695],[-1.27, 314.6, 1.32, 314.64],[0.15, 0.46]],
  ['北西',311.04,12.3805,12.461,323.06,318.35,[-1.585,330.105,-1.323,314.659],[1.056,330.161,1.317,314.699],[-1.3, 314.6, 1.3, 314.65],[0.22, 0.53]]
]
const half=1.475,grip=1.355,slope=.348,foot=314.86
// 屋上の植え床の縁の角材と同じ、風雨で灰色になった木。
const board=0xcccac8,edge=0xc2c0bf
const pit=0x3a3d40,slat=0xaeb4b8
// トイレへの5か所は、どれも誘導帯が同じ位置にある（左右の端）。
const guide5=[-.42,-.12]
let surface
// 測量の網のうち、実物に網が無い入口側の3枚分を外し、網の面を枠の位置へそろえる。
function net(geometry,o,start,side,tight){
  const p=geometry.attributes.position;let n=0
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);if(Math.abs(x-o.X)>16||Math.abs(z-o.Z)>16)continue
    const [t,r]=o.local(x,z),y=p.getY(i)-o.h0,w=Math.abs(t),near=r>314.6&&r<314.98,far=r>329.45&&r<330
    const s=Math.sign(t),line=side(s)
    if((tight?w<1.28||w>1.56:Math.abs(t-line(r))>.25)||y<-.012||y>1.26||!near&&!far||near&&(y>.76&&y<.9||y>.02&&y<.6))continue
    const R=near?start:r,rise=near?(o.h1-o.h0)*(start-314.9)/14.8:0,[X,Z]=o.at(line(R),R)
    p.setXYZ(i,X,p.getY(i)+rise,Z);n++
  }
  p.needsUpdate=true
  return n
}
export function roofPassages(scene,light,list,webs){
  return list.map(o=>{
    const [first,head,lowT,lowR]=sites[o.id]
    // roof-rooms.js の t は棟ごとに左右が入れ替わる。at も local も同じ向きなので、そのまま使う。
    return passage(scene,light,o,{first,head,side:s=>()=>s*half,low:s=>[s*lowT,lowR],guide:guide5,tail:true},webs)
  })
}
export function stairPassages(scene,light,webs){
  return stairs.map(([id,b,h0,h1,head,start,left,right,low,guide])=>{
    const c=Math.cos(b*Math.PI/180),s=Math.sin(b*Math.PI/180)
    const o={id,h0,h1,X:320*s,Z:-320*c,at:(t,r)=>[r*s+t*c,t*s-r*c],local:(x,z)=>[x*c+z*s,x*s-z*c]}
    const line=([t,r,u,v])=>w=>t+(u-t)*(w-r)/(v-r),lines=[line(left),line(right)]
    return passage(scene,light,o,{first:start-2.4,head,side:k=>lines[k>0?1:0],low:k=>k>0?low.slice(2):low.slice(0,2),guide,tail:false},webs)
  })
}
function passage(scene,light,o,{first,head,side,low,guide,tail},webs){
    const material=surface??=light.material(5,null,[1,1,1],true),start=first+2.4
    const moved=webs?net(webs,o,start,side,tail):0
    const xyz=[],normal=[],rgb=[],index=[],color=new T.Color()
    const quad=(p,hex,n)=>{
      const k=xyz.length/3;color.setHex(hex)
      for(const v of p){xyz.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);rgb.push(color.r,color.g,color.b)}
      const a=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(n)>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]
      index.push(...a.map(j=>k+j))
    }
    const deck=r=>o.h0+(o.h1-o.h0)*Math.max(0,Math.min(1,(r-314.9)/14.8))
    const pt=(t,r,h)=>{const [x,z]=o.at(t,r);return V(x,deck(r)+h,z)}
    // 8つの角 [t,r,絶対の高さ] から六面体。
    const hex=(c,tone,skip=[])=>{
      const p=c.map(([t,r,y])=>{const [x,z]=o.at(t,r);return V(x,y,z)}),m=p.reduce((a,b)=>a.add(b),V(0,0,0)).multiplyScalar(1/8)
      for(const [i,f] of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].entries()){
        if(skip.includes(i))continue
        const q=f.map(k=>p[k]),n=q[1].clone().sub(q[0]).cross(q[3].clone().sub(q[0])).normalize(),c0=q[0].clone().add(q[2]).multiplyScalar(.5)
        if(n.dot(c0.sub(m))<0)n.negate();quad(q,tone,n)
      }
    }
    const run=(t0,t1,r0,r1,a,b,tone)=>{const L=r=>o.h0+slope*(r-foot);hex([[t0,r0,L(r0)+a],[t1,r0,L(r0)+a],[t0,r0,L(r0)+b],[t1,r0,L(r0)+b],[t0,r1,L(r1)+a],[t1,r1,L(r1)+a],[t0,r1,L(r1)+b],[t1,r1,L(r1)+b]],tone)}
    for(const s of [-1,1]){
      // 額縁の斜めの材: 平らな板と、外側に立つ縁。
      run(s*1.55,s*1.77,foot,head+.21,0,.045,board)
      run(s*1.77,s*1.85,foot-.1,head+.29,-.42,.215,edge)
      // 入口側の3本は、屋上の低い手すりと同じ形。角で屋上の手すりにつながる。
      const wall=side(s),hold=r=>wall(r)-s*(half-grip),[lowT,lowR]=low(s),wide=Math.abs(lowT-hold(lowR)),line=[]
      if(wide>.1||!tail&&wide>.01)line.push([lowT,lowR])
      line.push([hold(lowR),wide>.1||!tail?lowR:314.58],[hold(first),first],[hold(first+1.2),first+1.2],[hold(start),start])
      const rod=(a,b,w,tone,n=8)=>{
        const d=b.clone().sub(a).normalize(),u=d.clone().cross(V(0,1,0)).normalize(),v=d.clone().cross(u)
        const c=Array.from({length:n},(_,i)=>{const k=(i+.5)*2*Math.PI/n;return u.clone().multiplyScalar(w*Math.cos(k)).addScaledVector(v,w*Math.sin(k))})
        for(let i=0;i<n;i++){const g=c[i],h=c[(i+1)%n];quad([a.clone().add(g),b.clone().add(g),b.clone().add(h),a.clone().add(h)],tone,g.clone().add(h).normalize())}
      }
      for(let i=1;i<line.length;i++)for(const [h,w,tone,n] of [[.78,.024,zinc,10],[.55,.0035,wire,3],[.35,.0035,wire,3],[.16,.0035,wire,3],[.05,.011,plate,6]])
        rod(pt(...line[i-1],h),pt(...line[i],h),w,tone,n)
      const box=(t,r,w,l,a,b,tone)=>hex([[t-w/2,r-l/2,deck(r)+a],[t+w/2,r-l/2,deck(r)+a],[t-w/2,r-l/2,deck(r)+b],[t+w/2,r-l/2,deck(r)+b],[t-w/2,r+l/2,deck(r)+a],[t+w/2,r+l/2,deck(r)+a],[t-w/2,r+l/2,deck(r)+b],[t+w/2,r+l/2,deck(r)+b]],tone,[])
      // 屋上の低い手すりの端が離れている所は、角にも支柱を立てる。
      for(const r of [...!tail&&wide>.25?[lowR]:[],first,first+1.2]){
        const g=hold(r)
        box(g,r,.078,.014,0,.76,plate);box(g,r,.15,.12,0,.016,plate)
        for(const a of [-.052,.052])for(const b of [-.042,.042])box(g+a,r+b,.014,.018,.015,.029,bolt)
      }
      if(!tail)continue
      // 3本目から奥は、ほかの渡り廊下と同じ、枠と網と握り棒。支柱は1.2mおき。
      const last=o.id===41?329.45:329.85,post=[]
      for(let r=start;r<last-.6;r+=1.2)post.push(r)
      post.push(last)
      const seen=(x,z)=>{const [t]=o.local(x,z);return Math.abs(t)<half}
      landingRails(quad,(x,z,h=0)=>{const [,r]=o.local(x,z);return V(x,deck(r)+h,z)},seen)(post.map(r=>o.at(s*half,r)))
    }
    // 上の材。奥に立つ縁は、斜めの縁と角でつながる。
    const top=o.h0+slope*(head-foot),bar=(r0,r1,a,b,w,tone)=>hex([[-w,r0,top+a],[w,r0,top+a],[-w,r0,top+b],[w,r0,top+b],[-w,r1,top+a],[w,r1,top+a],[-w,r1,top+b],[w,r1,top+b]],tone)
    bar(head-.04,head+.21,.0,.07,1.55,board);bar(head+.21,head+.29,-.12,.29,1.85,edge)
    // 入口の床を横切る溝の蓋。細い桟が通路と同じ向きに並ぶ。誘導帯の下では切れる。南東の階段の前は roof-links.js にある。
    if(guide!==undefined)for(const [a,b] of guide?[[-1.59,guide[0]-.01],[guide[1]+.01,1.59]]:[[-1.59,1.59]]){
      const flat=(t,u,r,q,h,tone)=>quad([[t,r],[u,r],[u,q],[t,q]].map(([v,w])=>pt(v,w,h)),tone,V(0,1,0))
      flat(a,b,314.62,314.85,.009,pit)
      for(let t=a+.008;t<b-.006;t+=.029)flat(t,t+.0075,314.625,314.845,.0125,slat)
      for(const r of [314.62,314.728,314.838])flat(a,b,r,r+.012,.0125,slat)
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(index);g.computeBoundingSphere()
    const m=new T.Mesh(g,material);m.name='屋上の横断通路の手すりと額縁 '+o.id
    m.userData.moved=moved;m.userData.start=start
    const lod=new T.LOD(),c=g.boundingSphere.center;lod.position.copy(c);m.position.copy(c).negate();lod.addLevel(m,0);lod.addLevel(new T.Object3D(),150);scene.add(lod)
    return m
}
