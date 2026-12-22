// 光の広場。座面中心X、Z、長手角。06OC95894B/C・95990C、協会167-2・168-2/3・198-4。
// ベトナム館側7台は公式2地点から再投影。可動の席は測量と会期写真を重ねない。北西は写真に見える4本の連結列を採用。
import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js'
import {stageParts} from './east-stage.js'
import {contacts} from './contacts.js'

const rows=[
 // 遊具の西
 [267.1528,-13.1802,-1.1973],[268.4242,-12.576,-1.2959],[269.9524,-11.8673,-1.1674],
 [271.3779,-11.13,-1.2894],[272.5878,-10.7465,-1.2019],[274.2757,-10.5597,-1.1704],
 // 遊具の東
 [281.2612,-8.8618,-1.4355],[282.4844,-8.6639,-1.4408],[283.6734,-8.5704,-1.4076],
 [285.2135,-8.5404,-1.3835],[287.1031,-8.1783,-1.3691],[290.266,-7.6434,1.5647],
 [291.9923,-7.9132,1.426],[293.5074,-8.4284,1.3468],
 // ベトナム館前
 [279.0484,3.5961,1.5852],[280.6775,3.5093,1.5787],[282.1808,3.5457,-1.5054],
 [284.1831,3.6969,-1.5484],[287.2844,3.9607,-1.5168],[290.1829,4.8802,-1.4695],
 [293.7301,5.2856,-0.0037],[278.9163,8.7372,0.8751],[280.6543,9.4005,-0.0413],
 [283.2818,9.8648,0.167],[286.2784,10.5246,0.3178],[288.4811,11.4728,0.3028],
 [290.4163,11.7225,-0.1657],[292.3139,10.778,-0.5628],
 // 東内の手前・198-4の投影
 [259.908,-28.16,-1.0176],[260.854,-29.691,-1.0176],[259.0,-28.887,-1.0318],
 [259.924,-30.432,-1.0318],[258.232,-29.561,-1.0498],[259.128,-31.122,-1.0498],
 [257.423,-30.089,-1.0815],[258.269,-31.678,-1.0815],
 // アメリカ館の向かい。散策5125秒、測量の別々の2台
 [239.1514,-52.9542,1.7079],[237.8654,-49.1654,1.9125],
]
// 地際の柱と、各前面の向き。地下の配管は不明。放送や音響の再生は行わない。
const stands=[
 [285.684,5.304,.057,.805,[[285.48,5.217,-2.947],[285.631,5.108,-1.794],[285.895,5.459,.691]]],
 [254.17,-24.001,.044,.815,[[253.963,-24.072,-2.558],[254.297,-24.148,-.046],[254.156,-23.797,.832]]]
]
const bounds=rows.map(([x,z,t])=>[x,z,Math.cos(t),Math.sin(t)])
export function hikariBlocked(x,z){
 if(x<236||x>296||z< -55||z>13)return false
 if((x<253||z< -33)&&(x>240||z> -47))return false
 for(const [a,b,c,s] of bounds){
   const u=x-a,v=z-b
   if(u*u+v*v>1.27)continue
   const i=Math.max(0,Math.abs(u*c+v*s)-.895),j=Math.max(0,Math.abs(v*c-u*s)-.19)
   if(i*i+j*j<.0361)return true
 }
 for(const [a,b,,,boxes] of stands){
   if((x-a)**2+(z-b)**2>.35)continue
   if((x-a)**2+(z-b)**2<.065)return true
   for(const [u,v] of boxes)if((x-u)**2+(z-v)**2<.084)return true
 }
 return false
}
const V=(x,y,z)=>new T.Vector3(x,y,z)
function broadcast(group,light,ground){
 // 金網の粒は描画近似。孔の実寸を示さない。16x16、視距離で縮小し、遠くでは平均色になる。
 const sheet=new Uint8Array(16*16*4)
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const q=Math.min(1,Math.max(0,Math.hypot(i-7.5,j-7.5)-4.64))
   const c=52+203*q
   sheet.set([c,c,c,255],4*(16*j+i))
 }
 const tex=new T.DataTexture(sheet,16,16)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.generateMipmaps=true
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.needsUpdate=true
 const material=light.material(10,tex,[1,1,1],true)
 const grille=[]

 const m=stageParts(),iron=0x343638,casing=0x272832
 for(const [x,z,r,mid,boxes] of stands){
   const bottom=ground(x,z),h=bottom+mid
   m.tube(V(x,bottom-.033,z),V(x,h+.068,z),r,iron,16)
   for(const y of [h-.069,h+.046])m.tube(V(x,y-.014,z),V(x,y+.014,z),r+.006,0x494b49,16)
   for(const [u,v,t]of boxes){
     const c=Math.cos(t),s=Math.sin(t)
     const p=(a,d,b)=>V(u+a*c-b*s,h+d,v+a*s+b*c)
     // 柱から筐体背面まで。マウント以外の枝間は空ける。
     for(const y of [-.066,.047]){
       m.tube(V(x,h+y,z),p(-.085,y,0),.014,iron)
       m.tube(p(-.092,y,-.046),p(-.092,y,.046),.014,iron,8)
     }
     m.box(p(-.087,0,0),.024,.258,.084,iron,t)
     const shape=[[-.081,-.043],[-.068,-.054],[.064,-.072],[.081,-.066],[.081,.066],[.064,.072],[-.068,.054],[-.081,.043]]
     const rim=y=>shape.map(([a,b])=>p(a,y,b))
     const lo=rim(-.151),hi=rim(.151)
     for(let i=0;i<8;i++){
       const j=(i+1)%8
       m.quad(lo[i],hi[i],hi[j],lo[j],casing)
     }
     for(let i=1;i<7;i++){
       const b=m.point(lo[0],casing)
       m.ids.push(b,m.point(lo[i],casing),m.point(lo[i+1],casing))
       const q=m.point(hi[0],iron)
       m.ids.push(q,m.point(hi[i+1],iron),m.point(hi[i],iron))
     }
     const lip=0x323335
     for(const k of [-1,1]){
       m.box(p(.082,k*.144,0),.004,.004,.131,lip,t)
       m.box(p(.082,0,k*.064),.004,.284,.003,lip,t)
     }
     const panel=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([w,d])=>m.point(p(.0835,.142*d,.0625*w),0x404449))
     m.ids.push(panel[0],panel[1],panel[2],panel[2],panel[3],panel[0])
     grille.push(panel)
     // 位置だけ読める下部の黒いプレート。読めない文字は補わない。
     m.box(p(.0844,-.108,0),.0025,.017,.017,0x1c2025,t)
   }
 }
 const mesh=m.mesh(group,material,'低い放送柱2本・各3方向の筐体と背面金物')
 const uv=mesh.geometry.attributes.uv
 for(const [a,b,c,d] of grille){
   uv.setXY(a,0,0);uv.setXY(b,0,75);uv.setXY(c,33,75);uv.setXY(d,33,0)
 }
}
function seats(group,wood,material,ground){
 const occlude=contacts(group),frame=stageParts(),black=0x272627
 const timber=new T.InstancedMesh(new RoundedBoxGeometry(1.79,.091,.0915,1,.0032),wood,rows.length*4)
 timber.name='天然木の角材・四本組の座面'
 const o=new T.Object3D()
 let i=0
 for(const [x,z,t]of rows){
   const c=Math.cos(t),s=Math.sin(t)
   const p=(a,y,b)=>V(x+c*a-s*b,y,z+s*a+c*b)
   const floor=(a,b)=>ground(x+c*a-s*b,z+s*a+c*b)
   const top=.44+(floor(-.81,0)+floor(.81,0))*.5,under=top-.091
   for(let k=-1.5;k<=1.5;k++){
     o.position.copy(p(0,top-.0455,k*.0954))
     o.rotation.y=-t;o.updateMatrix();timber.setMatrixAt(i++,o.matrix)
   }
   for(const sign of [-1,1]){
     const a=.81*sign,h=.008,d=.17
     frame.box(p(a,under-.012,0),.057,.024,.348,black,t)
     frame.tube(p(a,under-.012,0),p(a+.031*sign,under-.012,0),.0075,0x969485,8)
     const left=floor(a,-d),right=floor(a,d)
     for(const k of [-1,1]){
       const base=k===-1?left:right
       frame.box(p(a,(under-.024+base)/2,d*k),.054,under-.024-base,h,black,t)
       frame.tube(p(a,base+.004,.142*k),p(a,base+.016,.142*k),.009,0x77736c,6)
     }
     // 下桟の両端を同じ地表の高さで接続。底面は1mm埋める。
     const line=(side,y,k)=>p(a+.027*side,(k<0?left:right)+y,k*d)
     for(const side of [-1,1]){
       frame.quad(line(side,-.001,-1),line(side,h,-1),line(side,h,1),line(side,-.001,1),black)
       const y=side===1?h:-.001
       frame.quad(line(-1,y,-1),line(1,y,-1),line(1,y,1),line(-1,y,1),black)
     }
     const q=p(a,0,0)
     occlude(q.x,q.z,.054,.35,.56,-t,Math.min(left,right)+.003,.066)
   }
   occlude(x,z,1.73,.35,.21,-t,floor(0,0)+.002,.28)
 }
 timber.computeBoundingSphere()
 group.add(timber)
 frame.mesh(group,material,'黒い脚・下桟と取付金具')
 occlude.add()
}

// 白い粗い砂利。植込みに向かって左から右へ法線を取る。
// 遊具の東南面は測量の死角を残し、既存 playGravel の外周と二重に置かない。
function gravel(scene,group,material,ground){
 const edge=stageParts()
 let seed=95894
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function strip(path,closed){
   let prev,first
   const n=path.length
   for(let j=0;j<n-(closed?0:1);j++){
     const [x,z,b]=path[j],[u,v,e]=path[(j+1)%n]
     const dx=u-x,dz=v-z,L=Math.hypot(dx,dz),steps=Math.ceil(L/.092)
     for(let k=0;k<steps;k++){
       const f=k/steps,X=x+f*dx,Z=z+f*dz
       const arc=(i)=>path[(i+n)%n],a=arc(j-1),c=arc(j+2)
       const t0=j===0&&!closed?0:1-f,t1=j===n-2&&!closed?0:f
       const nx=dx+t0*(x-a[0])+t1*(c[0]-u),nz=dz+t0*(z-a[1])+t1*(c[1]-v)
       const width=(b+f*(e-b))*(.94+.12*rand())/Math.hypot(nx,nz)
       const row=[]
       for(let i=0;i<=4;i++){
         const t=i/4-.5,x1=X-nz*width*t,z1=Z+nx*width*t
         const y=ground(x1,z1)+.003+rand()*.012+(i===4?.009:0)
         const s=Math.floor((i===4?115:147)+rand()*57)
         row.push(edge.point(V(x1,y,z1),((s+6)<<16)|((s+4)<<8)|s))
       }
       if(prev)for(let i=0;i<4;i++)edge.ids.push(prev[i],prev[i+1],row[i],prev[i+1],row[i+1],row[i])
       prev=row
       first??=row
     }
   }
   if(closed)for(let i=0;i<4;i++)edge.ids.push(prev[i],prev[i+1],first[i],prev[i+1],first[i+1],first[i])
 }
 strip([
   [278.12,5.69,.32],[278.83,5.23,.28],[279.76,4.74,.27],[282.06,4.81,.25],[284.56,4.59,.26],
   [285.78,4.61,.23],[287.86,5.36,.22],[290.15,6.19,.29],[292.74,6.07,.28],[293.91,5.63,.26],
   [295.56,5.67,.25],[296.24,5.97,.25],[296.69,6.82,.24],[296.28,7.6,.25],[295.43,8.76,.27],
   [293.1,9.77,.31],[291.28,10.92,.28],[289.59,11.36,.28],[288.34,10.98,.3],[286.12,9.75,.29],
   [284.36,9.28,.24],[282.51,8.77,.25],[280.02,8.52,.28],[278.61,7.54,.33],[278.14,6.44,.23]
 ],true)
 strip([[252.77,-32.18,.18],[253.52,-31.18,.21],[253.79,-30.2,.22],[255.32,-29.28,.21],
   [256.64,-28.65,.22],[257.76,-28.34,.23],[258.74,-27.72,.21],[259.26,-27.52,.22],
   [260.21,-26.62,.24],[260.62,-25.47,.22],[260.49,-24.79,.19],[259.96,-24.35,.24],
   [258.96,-23.98,.21],[257.83,-23.64,.22],[256.37,-23.19,.18],[254.48,-23.45,.21],
   [252.87,-23.79,.21],[252.18,-24.44,.2]],false)
 // 5129.21秒の外角と見切りを座板・脚から投影。外側XZ、内側XZの順。
 // 北縁は5130.97・5131.44秒と06OC95894Bを併用して曲がる所まで。
 const rim=[
   [237.707,-47.88,237.893,-47.84],[237.82,-48.52,238.04,-48.44],
   [238.111,-49.316,238.369,-49.224],[238.269,-49.747,238.511,-49.653],
   [238.463,-50.183,238.677,-50.097],[238.696,-50.882,238.904,-50.798],
   [239.025,-51.468,239.275,-51.352],[239.247,-52.164,239.537,-52.076],
   [239.318,-52.876,239.619,-52.834],[239.463,-53.896,239.806,-53.862],
   [239.614,-54.87,239.94,-54.552],[240.188,-54.89,240.459,-54.557],
   [241.41,-55.032,241.472,-54.733],[242.13,-55.231,242.16,-54.94],
   [242.642,-55.268,242.626,-55.013],[243.012,-55.132,242.906,-54.877]
 ]
 let last,lip
 for(let j=1;j<rim.length;j++){
   const a=rim[j-1],b=rim[j]
   const length=(i)=>Math.hypot(b[i]-a[i],b[i+1]-a[i+1])
   const steps=Math.ceil(Math.max(length(0),length(2))/.057)
   for(let k=j===1?0:1;k<=steps;k++){
     const q=a.map((v,i)=>v+(b[i]-v)*k/steps),row=[]
     for(let i=0;i<=6;i++){
       const f=i/6,x=q[0]+(q[2]-q[0])*f,z=q[1]+(q[3]-q[1])*f
       const y=ground(x,z)+.005+rand()*.018+f*.006
       const s=Math.floor(148+rand()*57+8*(i!==6))
       row.push(edge.point(V(x,y,z),((s+9)<<16)|((s+4)<<8)|s))
     }
     if(last)for(let i=0;i<6;i++)edge.ids.push(last[i],last[i+1],row[i],last[i+1],row[i+1],row[i])
     last=row
     const x=q[2],z=q[3],y=ground(x,z),w=.007/Math.hypot(x-q[0],z-q[1])
     const pos=(r,h,s)=>edge.point(V(x+r*(x-q[0]),y+h,z+r*(z-q[1])),s,1)
     const now=[pos(0,-.003,0x625e56),pos(0,.031,0xaaa59b),pos(w,.031,0xc6c1b7),pos(w,-.003,0x59544c)]
     if(lip)for(let i=0;i<3;i++)edge.ids.push(lip[i],lip[i+1],now[i],lip[i+1],now[i+1],now[i])
     lip=now
   }
 }
 return edge.mesh(group,scene.getObjectByName('光の広場・植え込みの砂利')?.material||material,'ベンチの背後・白い敷き砂利')
}

// 協会167・168と会期映像5127.16秒。上面から側面へ木目を回し、木口を区別する。
// 米国館向かいの1台だけ前縁の濃い斑を逆投影。ほかの板の細かな木目と節は近似。
function planks(light){
 const mat=light.material(5,null,[.623,.519,.458])
 const varying='varying vec4 plank;\n'
 mat.vertexShader=varying+mat.vertexShader.replace('  U=uv;',`  U=uv;
   plank=vec4(position,0.);
   #ifdef USE_INSTANCING
     plank.w=float(gl_InstanceID);
   #endif`)
 mat.fragmentShader=varying+mat.fragmentShader.replace('if(U.x>8.){',`
    vec2 cut=vec2(plank.x,plank.z-plank.y);
    vec2 offset=fract(vec2(.63315,.35841)*(plank.w+1.));
    float size=max(.0003,max(fwidth(cut.x),fwidth(cut.y)));
    float endFace=smoothstep(.890,.895,abs(cut.x));
    float band=1.-smoothstep(.009,.028,size);
    float cell=floor(cut.x*3.16+offset.x);
    vec3 rnd=fract((cell+6.+offset.y)*vec3(.587,.823,.359)+offset.x*vec3(.93,.57,.35));
    vec2 eye=vec2((cell+.22+.56*rnd.x-offset.x)/3.16,(rnd.y-.5)*.165);
    vec2 radius=vec2(.013,.0095)*(.73+.62*rnd.z);
    if(abs(plank.w-147.)<.1&&cut.y>-.018&&cut.x<.47){
      vec4 mark=cut.x<-.68?vec4(-.843,.019,.016,.012):
        cut.x<-.47?vec4(-.517,.024,.017,.010):
        cut.x<-.382?vec4(-.423,.062,.012,.010):
        cut.x<-.24?vec4(-.340,-.004,.018,.008):
        cut.x<-.069?vec4(-.137,.013,.016,.011):
        cut.x<.085?vec4(.001,.035,.013,.008):
        cut.x<.258?vec4(.170,.051,.014,.011):vec4(.346,.057,.014,.008);
      eye=mark.xy;radius=mark.zw;
    }
    vec2 around=cut-eye;
    float curl=exp(-dot(around*vec2(14.,36.),around*vec2(14.,36.)));
    vec2 uvGrain=vec2(cut.x*.452,(cut.y+around.y*.72*curl)*1.68)+offset;
    float endR=length(plank.yz+(offset-.5)*.087);
    float rings=cos(endR*775.+3.*offset.x)*(1.-smoothstep(.001,.006,size));
    uvGrain=mix(uvGrain,plank.yz*2.2+offset,endFace);
    float fibre=dot(texture2D(wood,uvGrain).rgb,vec3(.27,.62,.11));
    float knot=1.-smoothstep(.37,1.42,length(around/(radius+size*.23)));
    float warm=.956+.112*offset.x;
    float seam=1.-smoothstep(.039,.046,abs(plank.z))*.28*max(0.,n.y);
    base*=mix((.330+1.26*fibre)*mix(vec3(1.),vec3(1.14,1.209,1.315),max(0.,n.y)),vec3(1.115,1.012,.966)*(.474+1.20*fibre+.062*rings),endFace);
    base*=vec3(warm,1.,1.045-.074*offset.y)*(.93+.134*offset.y)*seam;
    base*=1.-(1.-endFace)*band*(.475*knot+.056*curl);
    gloss=.057;
    if(U.x>8.){`)
 return mat
}

export function hikariSeats(scene,light,ground){
 let group,edge,pending
 return p=>{
   const range=(p.x-275)**2+(p.z+12)**2+p.y*p.y,active=range<188**2
   if(!group&&active){
     group=new T.Group()
     group.name='光の広場・木製ベンチと植込みの放送設備'
     const material=light.material(10,null,[1,1,1],true)
     seats(group,planks(light),material,ground)
     broadcast(group,light,ground)
     edge=gravel(scene,group,material,ground)
     pending=edge.material===material
     scene.add(group)
   }
   if(group)group.visible=active
   // 遠方から歩いて来た場合は、遊具の砂利が準備できた時点で材質を共有。
   if(pending&&range<136**2){
     const src=scene.getObjectByName('光の広場・植え込みの砂利')
     if(src)edge.material=src.material
     pending=false
   }
 }
}
