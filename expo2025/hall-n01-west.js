// C-101 Korea mart【韓国市場】と C-102 インドカレーの店。
// m は躯体と大きな什器、s は近くでだけ描く小物、put は掲示の貼付け、fx は接触影。
import {F,WEST,edges,mart as M,curry as K} from './hall-n01-plan.js'
import {shadow,turned} from './hall-n01-kit.js'
const white=0xf0eee9,wire=0xdcdad5,iron=0x2b2a2c,zinc=0xa9a8a4
const PI=Math.PI
// 屋根の裏と梁。天井を張らない店で共通の見え方。
export function deck(m,a,b,c,d){
  m.slab(a,b,3.93,3.98,c,d,0x34363a,0,.62,63)
  for(let v=c+.5;v<d;v+=1.82){m.slab(a,b,3.76,3.92,v-.05,v+.05,0x2a2b2f,3,.8);for(let u=a+.45;u<b-.4;u+=.9)m.rod([u-.4,3.92,v],[u,3.77,v],.011,0x2a2b2f,3,.8,4)}
}
export function track(m,u,c,d,step,y,body,glow,lean=0){
  m.slab(u-.02,u+.02,y+.10,y+.14,c,d,body,3)
  for(let v=c+.4;v<d;v+=step){
    m.rod([u,3.92,v+.3],[u,y+.13,v+.3],.006,body,3,1,4)
    m.rod([u,y+.10,v],[u+lean,y-.07,v],.043,body,3,1,9,.043,1);m.rod([u+lean,y-.071,v],[u+lean*1.02,y-.074,v],.034,glow,4,1.1,9,.034,2)
  }
}
function cup(s,u,v,y,side,lid,r=.057,h=.105){s.tub(u,v,y,y+h,r*.80,side,7,1,9,r);s.tub(u,v,y+h,y+h+.006,r*1.05,lid,7,1.05,9,r*1.05,2)}
function pack(s,u,v,y,w,h,d,c,stripe){s.box(u,y+h/2,v,w,h,d,c,7);s.box(u,y+h*.56,v,w+.004,h*.34,d*.72,stripe,7)}

export function mart(m,s,put,fx){
  const [a,b]=[edges[0]+.07,edges[1]-.07],c=-14.02,d=WEST
  m.quad([a,F,c],[b,F,c],[b,F,d],[a,F,d],0xc6b59d,1)
  deck(m,a,b,c,d)
  m.quad([a,F,c],[b,F,c],[b,3.95,c],[a,3.95,c],white);m.quad([a,F,c],[a,F,d],[a,3.95,d],[a,3.95,c],white);m.quad([b,F,c],[b,F,d],[b,3.95,d],[b,3.95,c],white)
  for(const [x,y]of [[a,a+.02],[b-.02,b]])m.slab(x,y,F,.09,c,d,0xc9c6bf);m.slab(a,b,F,.09,c,c+.02,0xc9c6bf)
  // 戸口の正面、奥の壁の上に横一文字の灯り。北西の扉は平面図の位置。
  m.slab(a+.3,b-.3,2.83,2.97,c,c+.10,0xe3dccd);m.slab(a+.3,b-.3,2.80,2.828,c+.02,c+.085,0xfff1d2,4)
  m.slab(-40.45,-39.52,F,2.08,c,c+.035,0xd8d6d1,3);m.rod([-39.63,1.0,c+.07],[-39.63,1.13,c+.07],.012,zinc,3)
  m.slab(-37.35,-36.62,1.18,2.62,c+.01,c+.045,0x3b3230);m.slab(-37.27,-36.7,2.36,2.5,c+.046,c+.05,0xb2453f)
  for(const u of [-40.6,-37.2,-33.6,-30.4])track(m,u,-13.2,-5.2,1.75,3.05,iron,0xfff3dc)
  // 西壁の網棚2台。窓側から、カップ麺の棚、袋麺と粉末の棚。
  M.racks.forEach(([x0,x1,v0,v1],n)=>{
    const L=v1-v0,mid=(v0+v1)/2
    for(const v of [v0+.02,v1-.02])for(const u of [x0+.03,x1-.02])m.slab(u-.011,u+.011,F,u<x0+.1?2.02:.34,v-.011,v+.011,wire,3)
    for(let i=0;i<=11;i++)m.slab(x0+.025,x0+.031,F+.1,2.0,v0+i*L/11-.002,v0+i*L/11+.002,wire,3);for(let i=0;i<14;i++)m.slab(x0+.025,x0+.031,.12+i*.14,.124+i*.14,v0,v1,wire,3)
    for(const v of [v0+.008,v1-.008])for(let i=0;i<11;i++)m.slab(x0+.03,x1-.03,.3+i*.16,.304+i*.16,v-.002,v+.002,wire,3)
    ;[.20,.74,1.24,1.66].forEach((y,j)=>{
      m.slab(x0+.02,x1,y-.025,y,v0+.015,v1-.015,white,3);m.slab(x1,x1+.006,y-.032,y+.012,v0+.015,v1-.015,0xf7f6f2)
      for(let i=0;i<4;i++)put('price',[x1+.009,v1-.13-i*.245],[x1+.009,v1-.225-i*.245],y-.038,y+.018)
      const at=t=>v1-.09-t*(L-.18)
      if(n===0&&j!==1)for(let i=0;i<8;i++)for(let k=0;k<3;k++)for(let h=0;h<(j===0?1+(i+k)%2:2);h++){
        const hue=j===3?[0xb42a22,0xb42a22,0xd8573a,0xe9b52d,0xe9b52d,0x2d2b30,0x2d2b30,0x3c3a40][i]:j===2?[0xe9a3ae,0xe9a3ae,0xd98593,0xe7bd45,0xe28fa0,0xd2553a,0xd2553a,0xc94a30][i]:[0xb3362b,0xd8a02f,0x5c3a78,0x5c3a78,0xe5b638,0xe5b638,0x7a2f6a,0xd98db0][i]
        cup(s,x1-.075-k*.125,at(i/7),y+h*.112,hue,[0xf2e3da,hue,0xf6ead2][(i+k)%3])
      }
      if(n===0&&j===1)for(let i=0;i<5;i++)for(let h=0;h<3;h++)pack(s,x1-.18,at(i/4),y+h*.07,.27,.066,.16,[0xe48a99,0x2b2a2f,0x2b2a2f,0xe48a99,0xe6b72e][i],[0xf6dfe0,0xb8322a,0x3d8a4a,0xf6dfe0,0x2b2a2f][i])
      if(n===1){
        const hues=[[0xe0b02c,0xd9551f,0x2b2a2e,0xc32a25,0xc32a25],[0xd9763f,0x2f7a4a,0xe6b23a,0xe39bac,0x2b2a2f],[0xf0ede6,0xf0ede6,0x2f5e45,0x7b3b2c,0x25483a],[0xdc5a1e,0xdc5a1e,0xc42c25,0xc42c25,0x26342f]][j]
        hues.forEach((q,i)=>{for(let k=0;k<2;k++)for(let h=0;h<(j===2?1:2);h++){
          const w=j===2&&i>1?.24:.17
          if(j===2&&i<2||j===1&&i<3)for(let e=0;e<2;e++)cup(s,x1-.08-k*.14,at(i/4)+(e-.5)*.1,y+h*.112,q,0xf4efe6,.048)
          else pack(s,x1-.08-k*.12,at(i/4),y+h*(w+.005),.055,w,.15,q,[0xf7e7cf,0xefd06a,0xf3ede2][(i+j)%3])
        }})
        if(j===0)put('maximR',[x1+.012,v0+.36],[x1+.012,v0+.12],.21,.52)
      }
    })
    put('buldak',[x0+.12,v1-.02],[x0+.12,v0+.02],2.02,2.31);m.slab(x0+.09,x0+.112,2.0,2.32,v0+.01,v1-.01,0x8f1a1c)
    shadow(fx,(x0+x1)/2,mid,.9,L+.3,120)
  })
  const [x0,x1,v0,v1]=M.fridge,e=x1-.03
  m.slab(x0,x1-.05,F,.36,v0,v1,0xe9e8e4,3);m.slab(x0,x1-.05,1.66,2.02,v0,v1,0xe9e8e4,3);for(const v of [v0+.03,v1-.03])m.slab(x0,x1-.05,.36,1.66,v-.03,v+.03,0xe9e8e4,3)
  m.slab(x0,x0+.03,.36,1.66,v0,v1,0xf4f5f3,4,.82);for(let i=0;i<5;i++)m.slab(x1-.05,x1-.035,.07+i*.05,.095+i*.05,v0+.05,v1-.05,0xc6c4bf,3)
  for(const v of [v0+.03,v1-.03])m.slab(e-.03,e+.01,.36,1.78,v-.03,v+.03,0xb4bbc0,3);for(const y of [.375,1.77])m.slab(e-.03,e+.01,y-.02,y+.02,v0,v1,0xb4bbc0,3)
  put('freetop',[x1-.012,v1-.05],[x1-.012,v0+.05],1.79,1.97,.75)
  ;[.42,.68,.92,1.16,1.40].forEach((y,j)=>{
    m.slab(x0+.04,e-.05,y-.012,y,v0+.05,v1-.05,0xdfe8ec,4,.9)
    for(let i=0;i<8;i++)for(let k=0;k<2;k++){
      const hue=[[0x8a5a2c,0x7d3b22,0x9aa34a],[0x3f8fc9,0xb8322a,0xd6e3e8],[0xe2b52b,0x3b7f45,0xb8242a],[0x2d7fc4,0xe1872c,0x2f7d46],[0xb7242a,0xb7242a,0xc6332c]][j][Math.floor(i/2.7)]
      s.tub(x1-.13-k*.12,v1-.1-i*.076,y,y+(j%2?.115:.17),.03,hue,7,1.05,8,.03);s.tub(x1-.13-k*.12,v1-.1-i*.076,y+(j%2?.115:.17),y+(j%2?.12:.195),.028,0xdadada,3,1,8,j%2?.028:.013,2)
    }
  })
  shadow(fx,(x0+x1)/2,(v0+v1)/2,1.1,1.1,130)
  // 窓際の台。冊子と、網に掛けた靴下の束。
  const [t0,t1,w0,w1]=M.sill
  m.slab(t0,t1,.70,.74,w0,w1,white);for(const u of [t0+.04,t1-.04])for(const v of [w0+.03,w1-.03])m.slab(u-.02,u+.02,F,.70,v-.02,v+.02,white)
  for(let i=0;i<5;i++)for(let k=0;k<3+i%2;k++)s.box(t0+.22+i*.34,.755+k*.024,w0+.2+(i%2)*.05,.28,.022,.2,[0x6e6a66,0xb9a4d2,0x55665a,0xe8e5de,0x8d857d][i],0,1,i*.13)
  for(let i=0;i<9;i++)m.slab(t0+i*.1,t0+.004+i*.1,.80,2.05,w1+.05,w1+.054,0xb4352f,3);for(let i=0;i<9;i++)m.slab(t0,t0+.8,.82+i*.15,.824+i*.15,w1+.05,w1+.054,0xb4352f,3)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const u=t0+.1+i*.2,y=1.86-j*.4;s.box(u,y,w1+.02,.15,.09,.012,0xf1eee8);s.box(u,y-.16,w1+.02,.13,.23,.022,j?[0x2c3a55,0x7a2430,0x39404a,0xb58a35][i]:[0xe9e6df,0x9fb58c,0xd8896e,0xe9e6df][i],8)}
  shadow(fx,(t0+t1)/2,(w0+w1)/2,2.1,.8,90)
  // 菓子とコーヒーの2段の白い平台。北から南へ写真の順に並べる。
  const [u0,u1,p0,p1]=M.deck,[,u2]=M.tier
  m.slab(u0,u1,F,.74,p0,p1,white);m.slab(u1,u2,F,1.0,p0,p1,white);shadow(fx,(u0+u2)/2,(p0+p1)/2,1.8,2.9,120)
  const west=(n,u,v,w,y,h)=>put(n,[u,v-w/2],[u,v+w/2],y,y+h)
  s.box(u0+.27,.80,p0+.33,.36,.12,.5,0xf3f2ee);for(let i=0;i<22;i++)s.box(u0+.15+(i%4)*.08,.872,p0+.14+Math.floor(i/4)*.075,.07,.02,.055,[0xe2b32a,0xc5282a,0x2f7f49][Math.floor(i/8)],7,1,.2*(i%3))
  for(let i=0;i<4;i++){s.box(u0+.26,.785+i*.088,p0+.73,.24,.08,.2,0x1d5aa8,7);west('oreo',u0+.138,p0+.73,.2,.746+i*.088,.078)}
  for(let i=0;i<4;i++)for(let k=0;k<2;k++){s.box(u0+.26,.79+i*.092,p0+1.0+k*.262,.26,.088,.255,0xdb741d,7);west('margaret',u0+.128,p0+1.0+k*.262,.25,.747+i*.092,.086)}
  for(let i=0;i<4;i++)s.box(u0+.26,.77+i*.062,p0+1.50,.24,.056,.2,0xe5b645,7);for(let i=0;i<3;i++)s.box(u0+.24,.78+i*.075,p0+1.74,.26,.07,.22,0x5f1b22,7)
  for(let i=0;i<6;i++){const v=p0+1.96+(i%3)*.17,u=u0+.16+Math.floor(i/3)*.2;s.box(u,.86,v,.075,.22,.155,0x2f8d3e,7,1,.06*(i-2));if(i<3)west('ring',u-.045,v,.15,.76,.2)}
  s.box(u0+.27,.80,p1-.12,.36,.11,.2,0xf3f2ee)
  for(let i=0;i<4;i++){const v=p0+.2+i*.205;s.box(u1+.13,1.13,v,.12,.26,.2,i%2?0xc4181f:0xecbd18,7);west(i%2?'maximR':'maximY',u1+.066,v,.198,1.003,.256)}
  m.slab(u2-.17,u2-.05,1.0,1.55,p0+.06,p0+.98,0xc4a044,3)
  for(let i=0;i<9;i++)s.box(u1+.16+(i%2)*.1,1.09,p0+1.08+i*.1,.06,.18,.13,[0xc62f22,0x9e2420,0xe08a28][Math.floor(i/3)],7,1,.1*(i%3-1))
  for(let i=0;i<8;i++)for(let h=0;h<2;h++)cup(s,u1+.12+(i%2)*.14,p1-.62+Math.floor(i/2)*.15,1.0+h*.112,[0xe39cab,0xd8b13c][h],0xf3e8dc)
  for(let i=0;i<7;i++)west('price',u0-.004,p0+.3+i*.32,.1,.70,.045)
  // 炒め麺の平台。左に5袋入り、手前に重ねたカップ。
  const [n0,n1,q0,q1]=M.noodles
  m.slab(n0,n1,F,.74,q0,q1,white);shadow(fx,(n0+n1)/2,(q0+q1)/2,1.9,1.3,120)
  for(let i=0;i<3;i++)for(let k=0;k<2;k++)pack(s,n0+.2,q0+.2+k*.4,.745+i*.13,.3,.125,.34,i===2?0x5d2a24:0x263a86,i===2?0xc98a4a:0xe7ecf2)
  for(let i=0;i<6;i++)for(let k=0;k<4;k++)for(let h=0;h<(k===3?1:k<2?3:2);h++)cup(s,n0+.5+i*.165,q0+.14+k*.2,.742+h*.118,[0xe7a5b3,0xe39aa9,0xe39aa9,0x2e7d55,0xe2872f,0xe6bb35][i],[0xf5e4e6,0xf0c4cb,0xe58e9f,0x357f58,0xf0a34c,0xecc84e][i],.072,.112)
  // 工芸品の箱を載せた台、会計の白い引出し、奥の椅子と敷物、布の額。会計の位置は写真の後方からの推定。
  const [i0,i1,j0,j1]=M.box
  m.slab(i0,i1,F,.80,j0,j1,white);shadow(fx,(i0+i1)/2,(j0+j1)/2,1.6,1.2,110);s.box(i0+.42,.91,j0+.4,.36,.21,.26,0x1f4a3b,7);s.box(i0+.42,.96,j0+.4,.364,.012,.264,0xb99b4c,3)
  for(let k=0;k<4;k++)s.tub(i0+.75+k*.1,j0+.3+(k%2)*.18,.80,.86,.03,[0x1f4a3b,0xe4ded2,0x8e2f2f,0x23385c][k],7,1,10,.034,2)
  const [d0,d1,r0,r1]=M.desk
  m.slab(d0,d1,F,.90,r0,r1,white);m.slab(d0-.02,d1+.02,.90,.93,r0-.02,r1+.02,0xf8f7f4);for(let i=1;i<4;i++)m.slab(d0+i*.65-.003,d0+i*.65+.003,.1,.88,r1,r1+.004,0xb8b5ae)
  s.box(d0+.7,1.06,r0+.3,.34,.24,.05,0x2f3236,0,1,.1);s.box(d0+.7,.95,r0+.3,.2,.03,.18,0x2f3236);s.box(d0+1.6,.945,r0+.34,.3,.025,.22,0x56423a);shadow(fx,(d0+d1)/2,(r0+r1)/2,3,1.1,100)
  m.slab(-31.2,-29.0,F,F+.008,-12.5,-10.2,0x5b4a48,8);m.slab(-31.05,-29.15,F+.008,F+.011,-12.35,-10.35,0x8d7a70,8)
  for(const [u,v]of M.chairs){const q=turned(s,u,v,-PI/2);q.box(0,.45,0,.42,.03,.4,0xd9d7d2);q.box(0,.78,.2,.42,.2,.025,0xd9d7d2);for(const x of [-.2,.2]){q.rod([x,F,-.2],[x,.86,.22],.011,zinc,3,1,5);q.rod([x,F,.22],[x,.45,-.18],.011,zinc,3,1,5)}}
  m.slab(-32.0,-31.3,1.75,2.3,c+.01,c+.035,0x203f34);m.slab(-31.93,-31.37,1.82,2.23,c+.036,c+.038,0x3e6a57,8);m.slab(-30.95,-29.9,1.78,2.3,c+.01,c+.035,0x2b2023);m.slab(-30.87,-29.98,1.85,2.23,c+.036,c+.038,0x7d6a72,8)
  for(let i=0;i<6;i++)put('price',[-34.9+(i%3)*.42,c+.012],[-34.62+(i%3)*.42,c+.012],1.5+Math.floor(i/3)*.32,1.7+Math.floor(i/3)*.32)
}

export function curry(m,s,put,fx){
  const a=edges[1]+.07,b=edges[2]-.12,c=K.wall,d=WEST,gold=0xe6c452,bark=0x5a3f26
  m.quad([a,F,c],[b,F,c],[b,F,d],[a,F,d],0x84694a,1)
  m.quad([a,F,c],[b,F,c],[b,3.05,c],[a,3.05,c],gold);m.quad([a,F,c],[a,F,d],[a,3.05,d],[a,3.05,c],gold);m.quad([b,F,c],[b,F,d],[b,3.05,d],[b,3.05,c],0xcbb48b)
  // 天井は壁際と窓際を下げ、中央を一段上げる。
  for(const [v0,v1,y]of [[c,-7.45,2.85],[-7.45,-5.95,3.04],[-5.95,d,2.85]])m.quad([a,y,v0],[b,y,v0],[b,y,v1],[a,y,v1],0xe6d9c3)
  for(const v of [-7.45,-5.95])m.quad([a,2.85,v],[b,2.85,v],[b,3.04,v],[a,3.04,v],0xdccdb4)
  for(let u=a+.72;u<b-.3;u+=1.28)for(const v of [c+.42,-8.02,-5.2]){m.tub(u,v,2.842,2.85,.062,0xf3ece0,3,1,14,.062);m.tub(u,v,2.840,2.841,.048,0xfff0cc,4,1.1,14,.048,1)}
  for(const u of [-25.9,-17.4]){m.slab(u-.42,u+.42,3.015,3.04,-7.1,-6.26,0xeee6d8);m.slab(u-.27,u+.27,3.010,3.016,-6.95,-6.41,0xc9bda8)}
  m.tub(-23.9,-6.5,2.985,3.04,.075,0xf4efe6,0,1,14,.06,1)
  // 焦茶の帯と、上下で花頭形に広がる柱形。卓の腰掛け背から天井まで。
  const lo=.98,hi=2.85
  for(const [x0,x1]of [[a,b]]){m.slab(x0,x1,lo-.05,lo+.08,c,c+.012,bark);m.slab(x0,x1,hi-.13,hi,c,c+.012,bark);m.slab(x0,x1,F,.12,c,c+.012,bark)}
  m.slab(a,a+.012,lo-.05,lo+.08,c,d,bark);m.slab(a,a+.012,hi-.13,hi,c,d,bark)
  function post(at,w,open=3){
    const p=(o,y)=>at(o,y),strip=(o0,o1,y0,y1)=>m.quad(p(o0,y0),p(o1,y0),p(o1,y1),p(o0,y1),bark)
    strip(-w,w,lo,hi)
    for(const [y,sgn]of [[lo+.08,1],[hi-.13,-1]])for(const t of [-1,1]){
      if(t<0&&!(open&1)||t>0&&!(open&2))continue
      // 段のついた曲線。小さな出隅の後を四分円でつなぐ。
      let q=[[.30,0],[.30,.045],[.255,.05]];for(let i=0;i<=7;i++){const g=i/7*PI/2;q.push([.24-.17*Math.sin(g),.05+.17*(1-Math.cos(g))])}q.push([.055,.225],[0,.26])
      for(let i=1;i<q.length;i++)m.quad(p(t*(w+q[i-1][0]),y),p(t*(w+q[i][0]),y),p(t*(w+q[i][0]),y+sgn*q[i][1]),p(t*(w+q[i-1][0]),y+sgn*q[i-1][1]),bark)
    }
  }
  for(const u of [-26.75,-22.9,-19.6])post((o,y)=>[u+o,y,c+.013],.055);post((o,y)=>[a+.04+o,y,c+.013],.05,2);post((o,y)=>[a+.013,y,c+.04-o],.05,1)
  const wall=(n,u,y,w,h,e=.02)=>{m.box(u,y,c+e/2,w,h,e,0x241c18);put(n,[u-w/2,c+e+.003],[u+w/2,c+e+.003],y-h/2,y+h/2)}
  wall('small',-28.1,2.06,.2,.29);wall('small',-27.5,1.78,.2,.29);wall('lotus',-25.1,1.93,1.12,.63);wall('chilli',-21.9,1.83,.38,.38);wall('spice',-20.72,2.28,.46,.46)
  put('cloth',[a+.03,-7.02],[a+.03,-7.98],1.28,2.36)
  // 縦の縫い目が入る生成りの長い腰掛け。
  const [x0,x1,w0,w1]=K.bench
  m.slab(x0,x1,F,.16,w0,w1-.05,0x2c211b);m.slab(x0,x1,.16,.44,w0,w1,0xd9ccb8,8);m.slab(x0,x1,.44,.93,w0,w0+.13,0xe2d6c3,8);for(let u=x0+1.48;u<x1;u+=1.48)m.slab(u-.008,u+.008,.17,.935,w0,w0+.134,0xa99b86)
  function chair(u,v,k){
    const q=turned(s,u,v,k),rat=0x4a372b
    q.box(0,.44,0,.46,.05,.46,rat,8);q.box(0,.67,.235,.45,.44,.035,rat,8);for(const x of [-.205,.205])for(const z of [-.2,.2])q.rod([x,F,z*1.06],[x,.42,z],.015,0x2c211b,3,.9,5)
    for(let i=0;i<4;i++)q.box(0,.52+i*.09,.254,.44,.012,.01,0x6b513f,0)
  }
  const board=(u,v,w,h)=>{m.slab(u-w/2,u+w/2,.70,.735,v-h/2,v+h/2,0x7a5232,2);m.slab(u-.03,u+.03,F,.70,v-.03,v+.03,iron,3);m.slab(u-.28,u+.28,F,F+.03,v-.25,v+.25,iron,3)}
  K.tables.forEach((u,i)=>{board(u,K.line,1.15,.7);for(const e of [-.29,.29])chair(u+e,-7.4,PI);shadow(fx,u,-7.75,1.6,1.7,110)
    if(i%2===0){s.box(u+.2,.742,K.line,.42,.014,.3,0xf4f1ea,7);s.tub(u+.14,K.line,.75,.80,.075,0xc79d62,7,1,12,.085);s.tub(u+.14,K.line,.795,.797,.08,0xb75a22,7,1,12,.08,2);s.tub(u+.33,K.line+.05,.75,.84,.032,0xc89c62,7,1,10,.04,2)}})
  for(const u of K.pairs){board(u,K.window,.62,.62);chair(u-.52,K.window,PI/2);chair(u+.52,K.window,-PI/2);shadow(fx,u,K.window,1.9,1,100)}
  // 戸口の正面の注文口。黒い腰、会計の画面、灯りのついた見本の箱。奥の間取りは写っていない。
  const [c0,c1,r0,r1]=K.counter
  m.slab(c0,c1,F,.98,r0,r1,0x2f2a28);m.slab(c0-.03,c1,.98,1.02,r0-.03,r1+.04,0x5a3d28,2);for(let u=c0+.9;u<c1;u+=.9)m.slab(u-.004,u+.004,.12,.96,r1,r1+.004,0x4a413b);shadow(fx,(c0+c1)/2,r1,5.9,1.2,110)
  for(const u of [c0+.45,-17.75]){s.box(u,1.20,-7.15,.36,.25,.03,0xe9ecef,0,1,0);s.box(u,1.2,-7.133,.32,.21,.004,0x3f7fae,4,.8);s.box(u,1.05,-7.18,.16,.06,.16,0xd6d8da)}
  s.box(-17.0,1.13,-7.1,.62,.22,.3,0x3d3128);s.box(-17.0,1.13,-6.947,.56,.17,.006,0xe6bd6c,4,.86)
  for(let i=0;i<5;i++)s.tub(-16.2+i*.2,-7.2,1.02,1.16,.035,0xe5d7bd,7,1,10,.045,2)
  m.slab(-15.7,-14.85,F,2.06,c+.004,c+.03,0x5a3d28,2);m.slab(-19.05,-17.2,F,F+.009,-6.3,-4.72,0x5d1f22,8)
  // 窓に貼る縦長の料理写真。左から低い2枚、献立、ビール、店名、ナン、戸の右にチャイとラッシー。
  const pane=(n,u,w,y0,y1)=>{put(n,[u-w/2,d+.03],[u+w/2,d+.03],y0,y1);m.quad([u-w/2,y0,d+.014],[u+w/2,y0,d+.014],[u+w/2,y1,d+.014],[u-w/2,y1,d+.014],0xcfccc5)}
  const step=10.51/11,left=i=>-19.09-(i+.5)*step
  pane('naan',left(0),.88,.13,2.33);pane('shopname',left(1),.64,1.36,2.0);pane('hours',left(1)-.1,.29,1.1,1.31);pane('wifi',left(1)+.15,.16,1.1,1.31);pane('beer',left(2),.88,.13,2.33)
  pane('menu',left(3),.72,1.38,1.84);pane('low',left(8),.9,.42,1.0);pane('low',left(9),.9,.42,1.0);pane('chai',-16.73,.86,.16,1.18);pane('menu',-16.73,.6,1.24,1.62);pane('lassi',-15.84,.84,.16,2.24)
  // 店先の帯と支柱。
  K.poles.forEach(([u,v],i)=>{m.tub(u,v,.002,.03,.16,0xb8b6b1,3,1,18,.15,2);m.tub(u,v,.03,.92,.025,0xb8b6b1,3,1,10,.025);m.tub(u,v,.90,.98,.033,0x2f2f31,3,1,10,.033,2);shadow(fx,u,v,.5,.5,90,.004)
    if(i<2){const [q]=K.poles[i+1];m.slab(u,q,.90,.95,v-.002,v+.002,0xb31f28)}})
}
