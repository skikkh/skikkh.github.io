import {workbench} from './facility-kit.js'
const centers={"183": [-210.337, -283.199, -0.7071067811865493, 0.7071067811865457], "184": [-232.907, -286.57, 0.7353767812187988, -0.6776584609110101], "194": [-79.189, -158.014, 0.08134122576392562, -0.9966863122323001], "196": [-127.552, -58.71, -0.9969805911631163, -0.07765114837555945]}
const ring183=[[-3.97, -0.629], [-3.581, -1.825], [-2.842, -2.842], [-1.825, -3.581], [-0.629, -3.97], [0.629, -3.97], [1.825, -3.581], [2.842, -2.842], [3.581, -1.825], [3.97, -0.629], [3.97, 0.629], [3.581, 1.825], [2.842, 2.842], [1.825, 3.581], [0.629, 3.97], [-0.629, 3.97], [-1.825, 3.581], [-2.842, 2.842], [-3.581, 1.825], [-3.97, 0.629]]
const ring184=[[-3.395, -2.365], [-2.718, -3.658], [-1.463, -4.721], [-0.089, -5.379], [1.481, -5.551], [2.917, -5.371], [4.137, -4.86], [5.077, -4.18], [6.052, -3.129], [6.785, -1.581], [7.051, 0.067], [6.798, 1.573], [6.319, 2.951], [5.455, 4.159], [4.364, 4.834], [3.157, 5.303], [1.465, 5.551], [0.319, 5.439], [-0.56, 5.153], [-1.468, 4.663], [-2.286, 4.072], [-2.982, 3.233], [-3.454, 2.309]]
// 休憩所2の円形2室と、35-2・37-2の設備側。近傍のパビリオンや路面は別。
function make(n){
 const [X,Z,c,s]=centers[n],at=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
 const info=n===183,round=info||n===184
 function build(scene,light,ground){
  const kit=workbench(scene,light,'移管施設 '+n,X,Z,round?10:24,ground)
  const face=(a,b,d,y,t,w,col,kind)=>kit.strip(at(a,d),at(b,d),y,t,w,col,kind)
  const end=(a,b,d,y,t,w,col,kind)=>kit.strip(at(d,a),at(d,b),y,t,w,col,kind)
  const p=(u,y,v)=>{const [x,z]=at(u,v);return [x,y,z]}
  function rim(line,a,b,d,y,t,color,mid=false){
   for(const x of [a,b-.072])line(x,x+.072,d,y+.075,t-.075,.098,color)
   if(mid)line((a+b)/2-.028,(a+b)/2+.028,d,y+.075,t-.075,.074,color)
   line(a,b,d,y,y+.075,.121,color)
   line(a,b,d,t-.075,t,.10,color)
  }
  if(round){
   // 縁の折点は原屋根の投影と合わせる。184の後ろの矩形棟は残す。
   const pts=info?ring183:ring184,h=info?2.611:3.191,top=h-(info?.226:.34)
   const A=(q,y)=>p(q[0],y,q[1]),loc=q=>at(...q)
   const trim=0x898880
   kit.slab(pts.map(loc),top,h-.017,0xddd9ce)
   kit.slab(pts.map(loc),-.034,.018,0xaea697)
   for(let i=0;i<pts.length;i++){
    const a=pts[i],b=pts[(i+1)%pts.length],u=loc(a),v=loc(b)
    if(!info&&i===pts.length-1){
     kit.strip(u,v,.018,top,.085,0xaf7952)
     continue
    }
    kit.strip(u,v,top-.014,h,.069,0xd7d3cb)
    kit.strip(u,v,.018,.102,.081,trim)
    // 連続した透明部。面と締結材を分けて地面の誘導線は変更しない。
    kit.surface([A(a,.102),A(a,top-.014),A(b,top-.014),A(b,.102)],[0,1,2,0,2,3],0x879799,'透過')
    const gate=info?i===6||i===7:i===5||i===6
    if(gate||i%2===0)kit.pipe(A(a,.018),A(a,top),gate?.059:.046,trim,'支柱',10)
    if((info?i===6:i===5)){
     kit.strip(u,v,top-.145,top,.14,0x766f68,'支柱')
     kit.strip(u,v,.104,.16,.121,trim,'支柱')
    }
    if(info?i===7||i===3:i===7||i===15)
     kit.pipe(A(a,.124),A(b,top-.062),.045,0xa39e90,'支柱',8)
   }
   if(info){
    // 点群の内側の半円と斜めの仕切り。案内台の面だけを追う。
    let last
    for(let j=0;j<=14;j++){
     const a=(.76+j/14*3.4)
     const cur=at(-.96+1.98*Math.cos(a),.03+1.98*Math.sin(a))
     if(last)kit.strip(last,cur,.018,top,.115,0xb6b2a9)
     last=cur
    }
    kit.strip(at(-1.93,-1.17),at(.24,1.03),.018,top,.113,0xbebbb3)
    kit.strip(at(-1.52,1.68),at(.64,-.32),.018,.928,.42,0xc5b79f)
    kit.strip(at(-1.52,1.68),at(.64,-.32),.928,.988,.51,0xddd6c9)
   }else{
    // 実測で向きの確かな二つの長い家具と後室の小口。
    for(const [x,a,b]of [[3.11,-3.05,-1.22],[4.39,-.02,1.77]]){
     end(a,b,x,.019,.408,.47,0xb3a18b,'支柱')
     end(a,b,x,.408,.475,.57,0xcdb69c,'支柱')
    }
    face(-7.051,-4.049,-4.705,.018,3.18,.059,0xad7049)
    end(-4.685,2.309,-7.072,.018,3.18,.059,0xb77953)
    face(-5.971,-4.563,-4.752,.631,2.137,.046,0x626566)
    rim(face,-5.971,-4.563,-4.774,.631,2.137,0x887969)
   }
  }else if(n===194){
   const col=0x88898d
   rim(end,-.323,1.257,7.626,.438,2.516,col,true)
   rim(end,-.453,1.257,7.626,4.308,6.36,col,true)
   // 35-2-47の戸の上の小口。夜の器具点灯は未同定。
   for(const y of [2.77,6.56]){
    end(.123,.788,7.68,y,y+.102,.165,0x6c6e70)
    end(.145,.766,7.768,y+.012,y+.079,.026,0xe0dbcd)
   }
   for(const [left,right]of [[-2.34,-.54],[-.48,1.33],[3.06,4.86],[4.92,6.73]])rim(face,left,right,-5.19,5.16,6.51,col,true)
   rim(face,-2.39,-.61,-5.19,.44,2.47,col,true)
   // 2列2段の室外機。ファンの回転は記録がないため固定の吸排気面まで。
   for(const z of [-4.657,-3.678]){
    for(const y of [.114,.804]){
     end(z-.447,z+.447,8.006,y,y+.633,.485,0xc9c8bd)
     kit.pipe(p(8.241,y+.322,z+.126),p(8.267,y+.322,z+.126),.25,0x656764,'普通',16)
     kit.pipe(p(8.264,y+.322,z+.126),p(8.281,y+.322,z+.126),.074,0x828381,'普通',10)
    }
    for(const dz of [-.34,.34])end(z+dz-.039,z+dz+.039,8.004,.007,.119,.502,0x767676)
    end(z-.47,z+.47,8.015,.742,.804,.519,0x737476)
   }
   end(-2.884,-2.307,7.711,.92,1.29,.22,0xb2ada2)
  }else{
   // 37-2の既存段は1段目145mm、次の2段は155mm。高さには触れない。
   for(const [x,y,z]of [[2.963,.145,-7.473],[3.257,.3,-7.473],[3.552,.455,-7.237]]){
    end(z,-5.786,x-.008,y-.042,y,.032,0x807d72)
   }
   rim(face,4.38,6.19,-5.093,.455,2.52,0x818185,true)
   for(const [l,r] of [[-15.43,-13.64],[-10.02,-8.24],[-4.62,-2.84],[.78,2.57],[6.19,7.97],[11.59,13.37],[16.99,18.77]]){
    rim(face,l,r,6.966,5.09,6.55,0x868789,true)
    rim(face,l,r,6.966,1.19,2.67,0x777b7d,true)
    if(l<1)rim(face,l,r,-5.09,5.09,6.55,0x82878c,true)
   }
  }
  const item=kit.end()
  if(round){
   const sheet=item.group.children.find(m=>m.name==='透過')
   const mat=sheet.material
   mat.transparent=true
   mat.depthWrite=false
   mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',`
     float grazing=1.-abs(dot(normalize(n),normalize(view)));
     vec3 sheen=atmosphere(reflect(-view,n));
     gl_FragColor=vec4(clamp(mix(result,sheen,.18+.28*grazing),0.,16.),.28+.42*grazing*grazing);`)
   item.update=eye=>{
    const r=Math.hypot(eye.x-X,eye.z-Z,eye.y)
    for(const m of item.group.children)if(m.name==='支柱')m.visible=r<115
   }
  }else item.update=eye=>{item.group.visible=Math.hypot(eye.x-X,eye.z-Z,eye.y)<76}
  return item
 }
 if(!round)return {build}
 return {build,groups:[32],
  replaces(x,y,z){
   const u=c*(x-X)+s*(z-Z),v=c*(z-Z)-s*(x-X)
   return info?y<2.67&&Math.hypot(u,v)<4.09:
    u> -3.51&&y<3.235&&Math.hypot(u-1.48,v)<5.79
  },
  vertical(pos,i,j,k){
   const a=pos.getY(i),b=pos.getY(j),d=pos.getY(k)
   return Math.max(a,b,d)-Math.min(a,b,d)>1.75
  }
 }
}
export const stoneEdges=[183,184,194,196].map(make)
