// 六つの筒灯が付く高い柱（共通部品Q）。先が斜めに切れた濃い灰色の先細りの柱、下から3分の1ほどに旗、腰の高さに角箱。
// 位置、根元の向き、灯具の付く向き、箱の向きは会期の測量点群（10cm升）で1本ずつ当てはめた。
// 灯具は0.355mごとに90度ずつ回って付く。測量済みの調和の広場といのちパークの2本で確かめた並び。
// 柱の径、箱と筒の寸法はその2本の測定値。切り口、筒の口の形、札は協会の360度実写 887、201 からの近似。
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {contacts} from './contacts.js'
// X, Z, 一番下の灯具の向き, 箱の向き（rad、東から南へ）。箱を確かめられない柱はnull。その後は、途中の箱の向き、旗の腕の向き（布は disc-lamp.js の guests）
export const sixLamps=[
  [48.14,-253.28,.21,.09,[1.274,-1.867],.21+Math.PI],
  [53.09,-235.82,.42,1.87,[1.8,-1.34],.42],
  [80.41,-251.26,.21,null,[2.27,-.87],.21],
  [396.56,-87.96,1.61,-1.73],
  [456.23,-86.63,1.19,.89],
  [-212.17,97.64,4.40,2.93],
  // Q13。1本目は途中に黒い箱3つと小さな器具2つ（実写238、240、241、230）。2本目は点群の範囲の外で、側箱は未確認
  [-86.84,158.6,3.51,-.88,[-1.2,.35,3.49]],
  [26.74,192.29,3.45,null],
  // 3本目は点群の範囲の外で、実写939、942、961の方位と仰角と空中写真から解いた（誤差は約0.7m）
  [-340.9,-170.9,-1.4,null]
]
export const HEADS=[0,1,2,3,4,5].map(k=>({y:7.56+.355*k,t:-k*Math.PI/2}))
export const TILT=1.10,LONG=.32,BORE=.0602,OFF=.255
const shaftInk=0x3a3b45,boxInk=0x343640,joint=0x30333d,tube=0x555965,lip=0x272a33,label=0xe5e6e5
const profile=[[0,.143],[1.1,.1345],[2.1,.125],[3.1,.118],[4.1,.1083],[5.1,.0969],[6.1,.0884],[7.1,.0812],[8.1,.0729],[9.78,.0622]]
const girth=y=>{for(let i=1;i<profile.length;i++)if(y<=profile[i][0]){const [a,r]=profile[i-1],[b,s]=profile[i];return r+(s-r)*(y-a)/(b-a)}return .0622}
export const sixLampTree=(x,z)=>sixLamps.some(([a,b])=>Math.abs(a-x)<.45&&Math.abs(b-z)<.45)

function builder(){
  const pos=[],nor=[],col=[],idx=[],p=new T.Vector3(),n=new T.Vector3(),up=new T.Vector3(0,1,0),tone=new T.Color()
  function add(g,hex,m=new T.Matrix4()){
    const a=g.attributes,at=pos.length/3,flip=new T.Matrix3().getNormalMatrix(m);tone.set(hex).convertLinearToSRGB()
    for(let i=0;i<a.position.count;i++){
      p.fromBufferAttribute(a.position,i).applyMatrix4(m);n.fromBufferAttribute(a.normal,i).applyMatrix3(flip).normalize()
      pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);col.push(tone.r,tone.g,tone.b)
    }
    if(g.index)for(const i of g.index.array)idx.push(at+i);else for(let i=0;i<a.position.count;i++)idx.push(at+i)
    g.dispose()
  }
  const along=(a,b)=>new T.Matrix4().compose(a.clone(),new T.Quaternion().setFromUnitVectors(up,b.clone().sub(a).normalize()),new T.Vector3(1,1,1))
  const rod=(a,b,r,hex,n=8)=>{const l=a.distanceTo(b);add(new T.CylinderGeometry(r,r,l,n).translate(0,l/2,0),hex,along(a,b))}
  const box=(x,y,z,w,h,d,hex)=>add(new T.BoxGeometry(w,h,d),hex,new T.Matrix4().makeTranslation(x,y,z))
  const done=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);return g}
  return {add,rod,box,along,done}
}
// 灯具の軸と、筒の中心
export function aim(k){
  const {y,t}=HEADS[k],c=Math.cos(t),s=Math.sin(t)
  return {dir:new T.Vector3(c*Math.cos(TILT),-Math.sin(TILT),s*Math.cos(TILT)),mid:new T.Vector3(c*OFF,y,s*OFF),t}
}
// 口が斜めに切れた筒。軸は+Y、口は上端。長い側が+X
function snout(r,l,cut,n,open){
  const g=new T.CylinderGeometry(r,r,l,n,1,open),a=g.attributes.position
  for(let i=0;i<a.count;i++)if(a.getY(i)>0)a.setY(i,a.getY(i)+cut*a.getX(i)/r)
  return g
}
function pole(near){
  const b=builder(),n=near?32:9
  // 柱。上端は斜めの切り口
  const rows=near?profile:[profile[0],profile[5],profile[9]],g=new T.LatheGeometry(rows.map(([y,r])=>new T.Vector2(r,y)),n),a=g.attributes.position
  const slant=-.105
  for(let i=0;i<a.count;i++)if(a.getY(i)>9.7)a.setY(i,9.857+slant*a.getX(i)/.0622)
  b.add(g,shaftInk)
  const cap=new T.CircleGeometry(.0622,n).rotateX(-Math.PI/2),q=cap.attributes.position
  for(let i=0;i<q.count;i++)q.setY(i,9.857+slant*q.getX(i)/.0622)
  const e=Math.hypot(.0622,slant);for(let i=0;i<q.count;i++)cap.attributes.normal.setXYZ(i,-slant/e,.0622/e,0)
  b.add(cap,shaftInk)
  if(near){
    const ring=new T.TorusGeometry(.0622,.0045,6,n).rotateX(Math.PI/2),v=ring.attributes.position
    for(let i=0;i<v.count;i++)v.setY(i,v.getY(i)+9.857+slant*v.getX(i)/.0622)
    b.add(ring,lip)
  }
  for(let k=0;k<6;k++){
    const {dir,mid}=aim(k),at=t=>mid.clone().addScaledVector(dir,t)
    const hub=at(-.085),root=new T.Vector3(0,hub.y,0),turn=new T.Matrix4().makeRotationY(-HEADS[k].t)
    b.rod(root,hub,.0125,joint,near?10:4)
    if(near){
      // 柱側の座と、首の折れる所
      const out=new T.Vector3(Math.cos(HEADS[k].t),0,Math.sin(HEADS[k].t)),r=girth(hub.y)
      b.rod(root.clone().addScaledVector(out,r-.012),root.clone().addScaledVector(out,r+.012),.027,joint,16)
      const side=new T.Vector3(-out.z,0,out.x)
      b.rod(hub.clone().addScaledVector(side,-.03),hub.clone().addScaledVector(side,.03),.022,joint,14)
      b.rod(hub.clone().addScaledVector(side,.03),hub.clone().addScaledVector(side,.036),.011,lip,6)
    }
    // 筒。局所の+Yを灯の軸へ、+Xを上側へ向ける。口は上側が長い
    const y=dir,x=new T.Vector3(Math.cos(HEADS[k].t)*Math.sin(TILT),Math.cos(TILT),Math.sin(HEADS[k].t)*Math.sin(TILT)),z=x.clone().cross(y),m=new T.Matrix4().makeBasis(x,y,z).setPosition(mid)
    b.add(snout(BORE,LONG,.026,near?28:8,near),tube,m)
    if(near){
      b.add(new T.CylinderGeometry(BORE*.86,BORE,.012,28).rotateX(Math.PI).translate(0,-LONG/2-.006,0),tube,m)
      b.add(new T.CylinderGeometry(BORE*1.02,BORE*1.02,.01,28,1,true).translate(0,.035,0),lip,m)
      // 口の内側の黒い壁
      const w=snout(BORE*.93,.09,.024,28,true);w.translate(0,LONG/2-.045,0);w.index.array.reverse();const N=w.attributes.normal;for(let i=0;i<N.count;i++)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));b.add(w,lip,m)
    }
  }
  if(near)b.add(new T.CylinderGeometry(girth(1.37)+.0015,girth(1.33)+.0015,.062,4,1,true,-.02,.42),label,new T.Matrix4().makeTranslation(0,1.35,0))
  return b.done()
}
function chest(near){
  const b=builder()
  if(!near){b.box(.257,1.455,0,.214,.5,.306,boxInk);return b.done()}
  b.box(.257,1.455,0,.196,.5,.3,boxInk)
  // 前の蓋と、周りの細い合わせ目
  b.box(.3575,1.455,0,.005,.488,.288,lip);b.box(.362,1.455,0,.006,.5,.306,boxInk)
  for(const y of [1.27,1.64])b.box(.146,y,0,.05,.045,.09,joint)
  b.rod(new T.Vector3(.24,1.19,.07),new T.Vector3(.24,1.21,.07),.014,joint,12)
  return b.done()
}
// 柱の途中の、下向きに傾いた箱と、その下の小さな器具2つ。向きは会場の角度そのもの。種類（拡声器か灯か）は未確認
function crates(turns){
  const b=builder()
  for(const t of turns){
    const m=new T.Matrix4().makeRotationY(-t),at=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m)
    b.rod(at(.085,5.46,0),at(.225,5.46,0),.02,joint,10)
    b.add(new T.BoxGeometry(.05,.1,.1),joint,m.clone().multiply(new T.Matrix4().makeTranslation(.115,5.46,0)))
    const q=m.clone().multiply(new T.Matrix4().makeTranslation(.317,5.5,0)).multiply(new T.Matrix4().makeRotationZ(-.2))
    b.add(new T.BoxGeometry(.17,.3,.2),boxInk,q);b.add(new T.BoxGeometry(.008,.27,.175),lip,q.clone().multiply(new T.Matrix4().makeTranslation(.0865,0,0)))
  }
  b.add(new T.CylinderGeometry(.108,.108,.05,24,1,true),joint,new T.Matrix4().makeTranslation(0,4.76,0))
  for(const t of turns.slice(-2)){
    const m=new T.Matrix4().makeRotationY(-t),at=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m)
    b.rod(at(.09,4.78,0),at(.21,4.74,0),.012,joint,8);b.rod(at(.2,4.74,0),at(.29,4.73,0),.03,lip,12)
  }
  return b.done()
}
// 旗の腕。角の丸い笠の街灯と同じ高さの横棒、柱を抱く帯2本、旗を下げる輪2つ（実写904・905・907・908・914・915）
function arm(){
  const b=builder(),y=4.36,r=girth(y),V=(x,y,z)=>new T.Vector3(x,y,z)
  b.rod(V(r*.6,y,0),V(.965,y,0),.0135,joint,10);b.rod(V(.965,y-.012,0),V(.965,y+.01,0),.017,joint,10)
  for(const h of [4.335,4.52]){const q=girth(h);b.add(new T.CylinderGeometry(q+.006,q+.006,.032,24,1),joint,new T.Matrix4().makeTranslation(0,h,0));for(const k of [-1,1])b.box(0,h,k*(q+.022),.012,.034,.044,joint)}
  b.box(r+.012,y,0,.03,.07,.05,joint)
  for(const u of [.27,.72]){b.add(new T.TorusGeometry(.021,.0035,6,14).rotateY(Math.PI/2),label,new T.Matrix4().makeTranslation(u,y-.008,0));b.add(new T.TorusGeometry(.021,.003,6,14),label,new T.Matrix4().makeTranslation(u,y-.05,0))}
  return b.done()
}
// 筒の奥の光る面
function lenses(){
  const b=builder()
  for(let k=0;k<6;k++){const {dir,mid}=aim(k),c=mid.clone().addScaledVector(dir,LONG/2-.05);b.rod(c,c.clone().addScaledVector(dir,.004),BORE*.92,0xfffcf6,20)}
  return b.done()
}
const reach=45,far2=151**2
export function sixLampRow(scene,light,ground){
  const group=new T.Group();group.name='六灯の柱';scene.add(group)
  const paint=light.material(5,null,[1,1,1],true);paint.vertexColors=true
  // 前からある同じ型の柱と同じ直し。自分の灯で柱の上部が光り過ぎるのと、舗装用の雨だれを避ける
  paint.fragmentShader=paint.fragmentShader.replace('if((kind==9||kind==10','if((kind==5||kind==9||kind==10')
    .replace('vec3 nearLight=nearFixtures(','vec3 nearLight=(1.-smoothstep(4.6,7.1,P.y))*nearFixtures(')
    .replace('base=weathered(base,n,P,dist,sampleGrit);','base*=1.-.072*exp(-2.8*max(P.y,0.));')
  const glow=incandescent(light,[1,.791,.551],1.56,.32),shade=contacts(group),o=new T.Object3D()
  const spots=sixLamps.map(([x,z,t,c])=>{const y=ground(x,z)||0;shade(x,z,.286,.286,.47,0,y+.002,.159)
    for(let k=0;k<6;k++){
      const {dir,mid}=aim(k),turn=new T.Matrix4().makeRotationY(-t),d=dir.clone().applyMatrix4(turn),a=mid.clone().addScaledVector(dir,LONG/2+.03).applyMatrix4(turn).add(new T.Vector3(x,y,z)),h=mid.y,w=h*h*.637/6
      light.rig.line(a.toArray(),a.clone().addScaledVector(d,.02).toArray(),[w,w*.791,w*.551],h*2.103,.833,.978,d.toArray())
    }
    return [x,y,z,t,c]})
  shade.add()
  const mesh=(g,m,rows,name)=>{const e=new T.InstancedMesh(g,m,rows.length);e.name=name;rows.forEach(([x,y,z,t],i)=>{o.position.set(x,y,z);o.rotation.set(0,-t,0);o.updateMatrix();e.setMatrixAt(i,o.matrix)});e.computeBoundingSphere();group.add(e);return e}
  const boxes=spots.filter(s=>s[4]!==null).map(([x,y,z,,c])=>[x,y,z,c])
  const sets=[[pole,spots,'六灯の柱と筒'],[chest,boxes,'六灯の側箱']].map(([f,rows,name])=>{
    const far=mesh(f(false),paint,rows,name+'・遠景'),near=mesh(f(true),paint,rows,name+'・近景');near.count=0;near.visible=false;near.frustumCulled=false;far.frustumCulled=false;return {far,near,rows,state:''}})
  sixLamps.forEach((e,i)=>{if(e[4])mesh(crates(e[4]),paint,[[...spots[i].slice(0,3),0]],'六灯の途中の箱')})
  mesh(arm(),paint,spots.map((p,i)=>[...p.slice(0,3),sixLamps[i][5]]).filter(p=>p[3]!==undefined),'六灯の旗の腕')
  const lens=mesh(lenses(),glow,spots,'六灯の光る面')
  const put=(e,i,[x,y,z,t])=>{o.position.set(x,y,z);o.rotation.set(0,-t,0);o.updateMatrix();e.setMatrixAt(i,o.matrix)}
  return p=>{
    let any=false
    for(const s of sets){
      const kind=s.rows.map(([x,,z])=>{const d=(p.x-x)**2+(p.z-z)**2;if(d>=far2||p.y>=67)return 0;any=true;return d<reach**2?2:1}),key=kind.join('')
      if(key===s.state)continue
      s.state=key;let f=0,n=0
      s.rows.forEach((r,i)=>{if(kind[i]===1)put(s.far,f++,r);else if(kind[i]===2)put(s.near,n++,r)})
      s.far.count=f;s.near.count=n;s.far.visible=f>0;s.near.visible=n>0
      s.far.instanceMatrix.needsUpdate=s.near.instanceMatrix.needsUpdate=true
    }
    lens.visible=any
  }
}
