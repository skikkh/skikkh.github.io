// 日本館南西。RL-out08〜10で確認した2連の小棟。E11の躯体や案内窓口の一部ではない。
const C=Math.cos(.252),S=Math.sin(.252),X=333.101,Z=106.993
const p=(u,h,t)=>[X+C*u-S*t,h,Z+S*u+C*t]
const W=7.058,B=5.222,H=3.542
const openings=[[.775,2.482],[4.72,6.407]]
export function atPlazaShop(x,z){
  if(x<331.58||x>340.68||z<104.77||z>114.12)return false
  const u=(x-X)*C+(z-Z)*S,t=-(x-X)*S+(z-Z)*C
  if(t>-.868&&t<B+.105&&u>-.105&&u<W+.105)return true
  if(t<=-2.014||t>=-.868)return false
  return (u>.766&&u<2.536)||(u>4.657&&u<6.464)
}

export function plazaShop({block,face,strut,quad}){
  const body=0x383840,trim=0x17171e,edge=0x26272e,steel=0x5a5a60
  const box=(a,b,y,Y,t,T,col,k=12,v=0)=>block(p,a,b,y,Y,t,T,col,k,v)
  // 台車とデッキを分離。ステップ間から地面が見える。
  for(const t of [0,2.635]){
    box(.07,W-.07,.538,.739,t+.078,t+2.506,trim)
    box(0,W,.734,.881,t,t+2.587,edge)
    box(-.009,W+.009,H-.058,H,t-.01,t+2.595,edge)
    for(const u of [.292,W-.292])for(const v of [t+.19,t+2.34]){
      box(u-.046,u+.046,.024,.554,v-.045,v+.045,edge)
      box(u-.108,u+.108,-.012,.032,v-.096,v+.096,steel)
    }
    // 677-1で見える下部の双輪。反対面は同形とする外形近似。
    for(const u of [2.61,3.29])for(const v of [t+.174,t+2.406]){
      const circle=(i,k,r)=>p(u+r*Math.sin(i*Math.PI/8),.306+r*Math.cos(i*Math.PI/8),v+k)
      for(let i=0;i<16;i++){
        quad(circle(i,-.109,.309),circle(i+1,-.109,.309),circle(i+1,.109,.309),circle(i,.109,.309),0x121117,12)
        const k=v<t+1?-.109:.109
        quad(circle(i,k,.309),circle(i+1,k,.309),circle(i+1,k,.162),circle(i,k,.162),0x1d1c22,12)
        if(!(i%2))quad(circle(i,k,.162),circle(i+1,k,.162),circle(i+2,k,.162),p(u,.306,v+k),0x56545b,12)
      }
    }
  }
  // 袖壁の細い縦溝。中央に2台の継ぎ目が残る。見えていない裏側は無地。
  box(0,.092,.879,H-.055,.003,.998,0x1c1a22,13)
  box(0,.092,.879,H-.055,1.574,2.588,0x1c1a22,13)
  box(0,.092,.879,1.08,.997,1.575,0x1c1a22,13)
  box(0,.092,2.707,H-.055,.997,1.575,0x1c1a22,13)
  box(.037,.074,1.079,2.71,.997,1.575,0x47434a,14)
  box(0,.092,.879,H-.055,2.633,B,0x1e1e25,13)
  box(.052,.105,.881,H-.075,2.581,2.644,trim)
  box(-.037,.002,2.845,2.929,1.765,1.855,0xdfdfd8)
  box(-.088,.001,2.798,3.057,4.622,4.89,0xc9c9c9)
  box(-.092,-.085,2.796,2.968,4.695,4.82,trim)
  box(.085,W,.872,H-.056,B-.118,B,body)
  box(W-.109,W,.873,H-.056,.014,B-.096,body)
  // 窓の奥行、見切り、引手。実景で読めなかった中央の白文字や戸の注意書きは作らない。
  for(const [l,r]of [[.011,.776],[2.481,4.721],[6.406,W-.04]])box(l,r,.877,H-.054,0,.111,body)
  for(const [l,r]of openings){
    box(l,r,2.878,H-.056,.001,.11,body)
    const mid=(l+r)/2
    for(const [a,b]of [[l,mid],[mid,r]])face(p,a,b,.88,2.904,.094,0x38363f,14)
    for(const u of [l+.026,mid,r-.026])box(u-.026,u+.026,.872,2.889,.003,.096,trim)
    for(const h of [.895,2.862])box(l,r,h-.027,h+.026,.001,.104,trim)
    for(const u of [mid-.067,mid+.067]){
      box(u-.012,u+.012,1.61,1.944,-.033,-.004,steel)
      for(const h of [1.641,1.913])box(u-.012,u+.012,h-.012,h+.012,-.011,.101,steel)
    }
    box(l-.054,r+.054,3.21,3.254,-.078,.012,edge)
    for(const u of [l+.03,mid,r-.03]){
      box(u-.017,u+.017,2.903,3.225,-.055,-.011,trim)
      strut(p(u,3.227,-.034),p(u,2.916,-.413),.012,steel,12)
    }
    const hood=(x,y,v)=>p(x,y+.135*v,v)
    block(hood,l-.091,r+.091,2.926,2.978,-.457,-.005,0x50525b,12)
    block(hood,l-.091,r+.091,2.919,2.947,-.467,-.448,edge,12)
    for(let j=0;j<5;j++){
      const y=.88*(j+1)/6,t=-1.929+j*.242
      box(l+.061,r-.061,y-.041,y,t,t+.25,0x3d3c42)
    }
    for(const u of [l+.061,r-.061]){
      const bottom=p(u,.048,-1.937),top=p(u,.772,-.706)
      strut(bottom,top,.052,trim,12)
      for(const [h,t] of [[.145,-1.88],[.586,-1.081],[.88,-.721],[.88,-.045]])strut(p(u,h-.082,t),p(u,h+.824,t),.023,edge,12)
      for(const h of [.492,.827]){
        strut(p(u,.145+h,-1.896),p(u,.88+h,-.721),.018,edge,12)
        strut(p(u,.88+h,-.721),p(u,.88+h,-.024),.018,edge,12)
      }
    }
  }
  box(.016,W-.01,.792,.882,-.734,.01,0xb0aeb0)
  box(.014,W-.013,.708,.8,-.741,.004,edge)
  // 階段間の黒い網。個々の目のピッチは概算し、遠方・斜視で線を減衰。
  for(const u of [.057,2.52,4.665,W-.036])box(u-.025,u+.025,.715,1.76,-.741,-.695,trim)
  for(const [l,r] of [[.036,.833],[2.42,4.781],[6.342,W-.026]]){
    box(l,r,1.693,1.731,-.742,-.7,edge)
    face(p,l,r,.886,1.691,-.718,trim,15)
  }
}
export const plazaMaterial=`
    if(U.x>11.5&&U.x<15.5){
      float incidence=1.-abs(dot(view,n));
      float low75=mix(1.,.295,e11Night);
      vec2 spot=P.xz-vec2(333.101,106.993);
      float u=dot(spot,vec2(.968416,.249341));
      float t=dot(spot,vec2(-.249341,.968416));
      float lit=.56+.28*max(0.,dot(n,sun))+.11*incidence;
      if(U.x>14.5){
        vec2 uv=vec2(u,P.y)*vec2(10.,9.);
        vec2 d=vec2(uv.x+uv.y,uv.x-uv.y);
        float band=min(.5,max(fwidth(d.x),fwidth(d.y)));
        float line=min(abs(fract(d.x)-.5),abs(fract(d.y)-.5));
        if(line>.037*(1.-smoothstep(.13,.26,band))||band>=.26)discard;
      }
      if(U.x>12.5&&U.x<13.5){
        float slat=sin(t*60.16);
        lit*=1.+.074*slat*(1.-smoothstep(.012,.073,fwidth(t)));
      }
      vec3 darkE=base*(lit+.027*dot(sampleGrit-.5,vec3(1.)))*low75;
      if(U.x>13.5&&U.x<14.5){
        vec3 reflected=vec3(.154,.153,.185)+vec3(.10,.14,.185)*smoothstep(-.18,.04,e11Ray.y)+.099*incidence;
        darkE=reflected*low75;
      }
      result=mix(darkE,result,.18);
    }else `
