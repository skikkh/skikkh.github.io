// ゲート付属棟。横方向 u と、正面から室内へ向けた v を使う。
export function plan(X,Z,degrees){
  const angle=degrees*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle)
  return {
    pos:(u,v)=>[X+u*c-v*s,Z+u*s+v*c],
    uv:(a,b)=>[(a-X)*c+(b-Z)*s,(b-Z)*c-(a-X)*s]
  }
}
const wall=0x58575a,metal=0xbbb4a8,dark=0x232329,white=0xe4e4e2
export function elevation(kit,{pos}){
  function front(l,r,z,y0,y1,col=wall,d=.115,kind='外壁'){
    kit.strip(pos(l,z),pos(r,z),y0,y1,d,col,kind,y0===null)
  }
  function side(u,z0,z1,y0,y1,col,d,kind='普通'){
    kit.strip(pos(u,z0),pos(u,z1),y0,y1,d,col,kind,y0===null)
  }
  function aside(l,r,z){
    front(l,r,z+.06,null,2.59)
    front(l,r,z-.007,0,.081,0x4c494a,.02,'普通')
  }
  function above(l,r,z,h){
    front(l,r,z-.134,2.59,h,0x656369,.54)
    front(l,r,z-.407,2.576,2.604,0x39373a,.016,'鋼板')
    front(l,r,z-.394,h-.012,h+.04,0x4b4646,.09,'鋼板')
  }
  function windowrow(l,r,z,n,y0,y1,toward=-1){
    const t=z+toward*.048,w=(r-l)/n
    front(l,r,t,y0+.031,y1-.031,0x364048,.032,'窓')
    for(let i=0;i<=n;i++){
      const x=l+i*w
      front(x-.026,x+.026,t,y0,y1,metal,.076,'鋼板')
    }
    for(const y of [y0,y1])front(l-.02,r+.02,t,y-.029,y+.029,metal,.08,'鋼板')
  }
  function board(u,z,y=1.73){
    const a=z-.027
    front(u-.289,u+.289,a,y-1.32,y+.574,dark,.046,'普通')
    front(u-.182,u+.182,a-.027,y-.18,y+.18,white,.012,'普通')
    // 縦長の板の白地に男女の図記号。小さい説明や未確認の上部ロゴは置かない。
    const p=(x,h,d)=>{const [a,b]=pos(x,d);return [a,h,b]}
    const ink=(x0,x1,h0,h1)=>front(u+x0,u+x1,a-.036,y+h0,y+h1,dark,.008,'普通')
    for(const x of [-.074,.074]){
      kit.pipe(p(u+x,y+.112,a-.033),p(u+x,y+.112,a-.041),.024,dark,'普通',14)
      ink(x-.029,x+.029,-.045,.077)
      for(const s of [-1,1]){
        ink(x+s*.017-.011,x+s*.017+.011,-.135,-.039)
        ink(x+s*.042-.008,x+s*.042+.008,-.022,.063)
      }
    }
    kit.surface([p(u+.074,y+.066,a-.042),p(u+.014,y-.061,a-.042),p(u+.134,y-.061,a-.042)],[0,1,2],dark)
  }
  function lobby(l,r,z,depth,openings,dividers){
    const back=z+depth,h=2.306,edge=0xc1c0c0
    front(l,r,z+.06,h,2.59)
    front(l-.052,r+.052,z-.064,2.52,2.584,0x363438,.19,'普通')
    for(const x of [l,r])side(x,z+.12,back,null,h,white,.105)
    front(l-.05,r+.05,back,null,h,0xcac9c4,.119,'普通')
    for(const [x,w,d] of dividers)side(x,z,z+d,null,h,0xd0d0d1,w)
    let prev=l
    for(const [a,b] of openings){
      if(a-prev>.012)front(prev,a,z+.061,null,h,0xb5b4b4,.118,'普通')
      for(const x of [a,b])side(x,z-.024,z+.139,null,h,edge,.048,'鋼板')
      front(a,b,z+.047,h-.033,h+.011,edge,.158,'鋼板')
      prev=b
    }
    if(r-prev>.012)front(prev,r,z+.061,null,h,0xb5b4b4,.118,'普通')
    const loop=[pos(l,z-.07),pos(r,z-.07),pos(r,back),pos(l,back)]
    kit.slab(loop,h,h+.092,0xd1d0cc,'普通')
    kit.slab(loop,-.04,.008,0x767372,'床')
  }
  return {front,side,aside,above,windowrow,board,lobby}
}
export function finish(out){
  const change=(key,code)=>{
    const mat=out.group.getObjectByName(key)?.material
    if(mat)mat.fragmentShader=mat.fragmentShader.replace('base*=.89+tile*.237;',code)
  }
  change('外壁',`
    vec2 facade=vec2(P.x*n.z-P.z*n.x,P.y);
    float q=texture2D(grain,facade*.717).g;
    float speck=texture2D(grain,facade*2.671).b;
    float joint=abs(fract(P.y/.46+.45)-.5)*.46;
    float wear=(1.-smoothstep(.0009,.0035+fwidth(P.y),joint))*(1.-smoothstep(2.,14.,dist));
    float fine=texture2D(grain,facade*6.37).g;
    base*=clamp(1.052+1.13*(q-.5)+1.42*(speck-.5)+.93*(fine-.5),.52,1.68)+.186*wear;
    base*=.86+.14*smoothstep(0.,.156,abs(P.y));
    base*=.79+.21*smoothstep(.0,.545,abs(P.y-2.58));
    gloss=.083;`)
  change('窓',`
    vec3 refl=reflect(-view,n);
    float horizon=smoothstep(-.12,.21,refl.y);
    vec3 low=mix(vec3(.48,.45,.42),vec3(.21,.202,.196),smoothstep(-.375,-.05,refl.y));
    vec3 mirror=mix(low,atmosphere(refl),horizon);
    base=mix(base,mirror,.24+horizon*.311+pow(1.-abs(dot(n,view)),3.)*.15);
    gloss=.52;`)
  change('床',`
    base*=.82+.3*sampleGrit.b;
    gloss=.088;`)
  return out
}
