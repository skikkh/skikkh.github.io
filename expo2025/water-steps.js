// F43 トイレ6。上りと下りで位置が一致する2列の階段と、直下の地上通路。
import {workbench} from './facility-kit.js'
import {ceramicFixtures} from './wall-ware.js'
const t=.0705,c=Math.cos(t),s=Math.sin(t),cx=67.75,cz=-178.53
const world=(x,z)=>[cx+x*c-z*s,cz+z*c+x*s]
const rel=([x,z])=>world(x,z)
const inv=(x,z)=>[(x-cx)*c+(z-cz)*s,(z-cz)*c-(x-cx)*s]
const pt=(x,y,z)=>{const [u,v]=world(x,z);return [u,y,v]}
const wood=0xc8966e,timber=0xbe8e64,paint=0x577370,rim=0xb6b9ad,iron=0x697778
// 支柱の反射と天蓋外周。基部は既存の踏面に接続。
const parasols=[
 [-11.11,-3.85,0,2.77,1.166,.26],[-3.45,1.22,1.92,4.69,1.168,.29],
 [1.57,-2.02,3.42,6.17,1.159,.26],[5.89,2.11,4.17,6.96,1.168,.33],
 [8.35,-1.14,4.77,7.59,1.152,.23],[11.84,1.21,5.82,8.56,1.156,.18]
]
function stair(X,Z,eye){
  if(Math.abs(X-cx)>20||Math.abs(Z-cz)>10)return
  const [x,z]=inv(X,Z)
  const flight=z> -4.185&&z< -2.259||z>.611&&z<2.524
  const over=eye>3.56&&eye<8.58
  if(x< -9.55||x>14.11||z< -5.25||z>3.63)return
  if(x< -1.14){
    if(!flight){
      if(over||x< -1.388&&z> -2.259&&z< -2.022||x< -1.388&&z>.36&&z<=.611)return false
      return
    }
    if(x> -3.01&&!over&&Number.isFinite(eye)&&eye<2.47)return false
  }else{
    if(!over)return
    if(x>13.32||z< -4.133||z>2.487||x<-.731&&!flight)return false
  }
  for(const [u,v]of parasols)if((x-u)**2+(z-v)**2<.056)return false
  // 乗り上げ判定は歩行用の踏面と同じ段の上端を使用する。
  if(x< -9.16)return .12
  if(x<2.927)return .27+.15*Math.floor((x+9.16)/.5036)
  if(x<5.376)return 3.87
  return 4.02+.15*Math.floor((x-5.376)/.5036)
}
function build(scene,light,ground){
  const kit=workbench(scene,light,'トイレ6・水の階段',cx,cz,24,ground)
  const {pipe,strip,box,surface}=kit
  const {urinals}=ceramicFixtures(kit,p=>p,pt)
  for(const [x,z,y,top,R,k] of parasols){
    pipe(pt(x,y,z),pt(x,top-.027,z),.028,rim,'鋼板')
    pipe(pt(x,y,z),pt(x,y+.055,z),.091,iron,'鋼板',16)
    const ring=(i,d)=>{
      const a=2*Math.PI*i/24,r=d*R
      return pt(x+r*Math.cos(a),top-k*r*r,z+r*Math.sin(a))
    }
    const pts=[pt(x,top,z)],faces=[]
    for(let i=0;i<24;i++){
      if(i%3===0)pipe(pt(x,top-.382,z),ring(i,.849),.009,rim,'鋼板',6)
      for(let j=1;j<=5;j++)pts.push(ring(i,j/5))
      const a=1+i*5,b=1+((i+1)%24)*5
      faces.push(0,b,a)
      for(let j=0;j<4;j++)faces.push(a+j,b+j,b+j+1,a+j,b+j+1,a+j+1)
      pipe(ring(i,1),ring(i+1,1),.016,0x10586e,'普通',6)
    }
    surface(pts,faces,0x13819c)
    if(y===0)kit.collide(world(x-.02,z),world(x+.02,z),.115)
  }
  // 入口の上部を維持しつつ、通路幅だけ開ける。
  strip(world(-1.196,-1.855),world(-1.196,.187),2.274,3.856,.127,timber)
  for(const z of [-1.851,.186])strip(world(-9.51,z),world(-1.22,z),null,.117,.043,timber,'普通',true)
  const plan=([u,v])=>[-1.196+.05785*(u-340),-6.735+.0581*(v-329)]
  const plank=(a,b,w=.058,h=2.324,cl=wood)=>strip(rel(plan(a)),rel(plan(b)),null,h,w,cl,'普通',true)
  // 向かい合わせの個室列。入口前に通路幅を確保する。
  function row(u,v,w,back,n){
    plank([u,back],[w,back],.106,2.465)
    const delta=(w-u)/n
    for(let j=0;j<=n;j++){
      const k=u+j*delta
      plank([k,v],[k,back],.087,2.306)
      if(j===n)break
      const [x,z]=plan([k,v]),[q]=plan([k+delta,v])
      const sign=v>back?1:-1
      strip(world(x+.039,z),world(q-.039,z),.022,2.175,.051,0x233535,'普通',true)
      strip(world(x+.049,z+.032*sign),world(q-.049,z+.032*sign),.043,2.151,.023,paint)
      for(const y of [.91,1.11])pipe(pt(x+.153,y,z+.046*sign),pt(x+.153,y,z+.102*sign),.013,rim,'鋼板')
      pipe(pt(x+.153,.91,z+.102*sign),pt(x+.153,1.11,z+.102*sign),.013,rim,'鋼板')
      strip(world(x+.039,z),world(q-.039,z),2.17,2.307,.083,wood)
    }
  }
  row(379,399,637,367,16)
  row(343,462,605,495,16)
  plank([360,366],[652,366],.105,2.38)
  plank([360,366],[360,350],.104,2.38)
  strip(rel(plan([360,365])),rel(plan([648,365])),.012,1.153,.029,0x476861)
  urinals(plan([635,365]),plan([364,365]),20,.023)
  // 両側から使える中央の洗面。分割部と端の隙間は竣工図に従う。
  for(const [a,b]of [[375,400],[407,464],[470,529],[535,594],[600,624]]){
    const [x,z]=plan([a,430]),[u]=plan([b,430])
    strip(world(x,z),world(u,z),.078,.78,.564,0x939b91,'普通',true)
    strip(world(x-.016,z),world(u+.016,z),.777,.853,.648,0xc5ccc3,'鋼板')
    strip(world(x+.046,z),world(u-.046,z),.85,.859,.518,0x737e7b,'鋼板')
    strip(world(x+.035,z),world(u-.035,z),.847,.974,.064,iron,'鋼板')
    const count=b-a>31?4:2
    for(let j=0;j<count;j++){
      const k=x+(u-x)*(j+.5)/count
      pipe(pt(k,.974,z),pt(k,1.087,z),.014,rim,'鋼板')
      pipe(pt(k,1.087,z-.171),pt(k,1.087,z+.171),.014,rim,'鋼板')
    }
  }
  // 外から直接入る戸。既存の引き込み面を残し、取手・閉鎖時の戸面を加える。
  for(const [u,v,z]of [[.09,1.13,5.16],[2.65,3.71,5.17],[4.5,5.54,5.19],[7.07,8.12,5.16],[9.43,10.01,5.24],[10.62,11.21,5.24],[11.83,12.42,5.24],[13.03,13.62,5.24]]){
    strip(world(u+.024,z+.018),world(v-.024,z+.018),.055,1.977,.026,0x72857d,'普通',true)
    const x=u+.099
    pipe(pt(x,.82,z+.105),pt(x,1.146,z+.105),.013,rim,'鋼板')
    for(const y of [.82,1.146])pipe(pt(x,y,z+.032),pt(x,y,z+.105),.011,rim,'鋼板')
  }
  // 木の軸組は屋根の既存傾斜に沿わせ、屋根の上に出さない。
  for(const v of [367,495]){
    const z=plan([340,v])[1]
    for(const u of [352,408,469,523,580,627]){
      const x=plan([u,v])[0],h=Math.min(6.327,2.592+(x+1.196)*.286)
      const [a,b]=world(x,z)
      box(a,h/2,b,.142,h,.142,t,timber)
      kit.collide(world(x-.063,z),world(x+.063,z),.142)
    }
  }
  // 南から撮影された夜景。既設の金属手すりの下向き光と、向かいの板壁を伝う間接光。
  // 斜面・踊り場・斜面に分ける。区切りは器具の分割数ではない。
  const wash=(z,path,flux,range,soft,axis)=>{
    const [dy,dz]=axis
    for(let i=1;i<path.length;i++){
      const [a,y]=path[i-1],[b,h]=path[i]
      light.rig.line(pt(a,y,z),pt(b,h,z),flux.map(q=>q*Math.hypot(b-a,h-y)),range,soft,.64,[-dz*s,dy,dz*c])
    }
  }
  wash(2.791,[[-9.05,1.063],[3.45,4.744],[5.346,4.744],[14.69,7.5]],[.875,.744,.487],2.626,.378,[-.59,-1])
  wash(-6.298,[[-9.49,1.34],[3.447,5.207],[5.34,5.207],[18.25,9.03]],[.201,.159,.094],1.27,.195,[-.54,-1])
  // 入口側は青い小庇の内側から木の壁へ向く既存の光。外の通路に抜ける分を絞る。
  wash(6.143,[[-3.079,2.085],[15.397,2.085]],[.729,.544,.383],2.524,.396,[-.825,-1])
  const item=kit.end()
  for(const mesh of item.group.children)if(mesh.name==='鋼板'){
    mesh.material.fragmentShader=mesh.material.fragmentShader.replace('vec3 skyTone=atmosphere(steelView);','vec3 skyTone=(P.y<1.25?vec3(.43,.399,.371):atmosphere(steelView));')
  }
  item.stair=stair
  item.passage=(x,z)=>{
    if(Math.abs(x-cx)>21||Math.abs(z-cz)>10)return false
    const [a,b]=inv(x,z)
    if(a>=-9.92&&a<.08&&b> -1.676&&b<.011)return true
    if(a> -12.85&&a< -9.41&&b> -4.1&&b<2.51)return true
    return a> -1.08&&a<15.36&&b> -6.365&&b<2.526&&a<17.65-.23*(b+6.35)
  }
  return item
}
export const waterSteps={groups:[17],build,
  replaces(x,y,z){
    const [a,b]=inv(x,z)
    return Math.abs(a+1.196)<.031&&b>=-1.875&&b<.21&&y<3.89
  }
}
