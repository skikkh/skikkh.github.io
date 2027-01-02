// ポルトガル館の外装。写真を伸ばした面を、綱、白い壁、格子の屋根、見切り、切り文字の素材で描く。
// 根拠: 協会の360度実写 33-3、33-4、32-3（広場側）、520-0、520-1、518-4（リング側）、大阪市の2025年の空中写真（屋根の割り付け）。
// 色は、撮影の時刻が違う 33-3 と 520-1 で、同じ画面の舗装との比（壁0.89・0.90・0.87、0.89・0.90・0.88）がそろうことを確かめ、共通の舗装の色から起こした。影や夕日の色は入れない。
// 壁の継ぎ目は元の画像の筋の位置。桟の高さ18cmと綱の撚りの細かさは推定。
const at=/* glsl */`
vec2 at60(vec3 p){vec2 q=p.xz-vec2(221.682404,157.840469);return vec2(dot(q,vec2(.666623,.745395)),dot(q,vec2(-.745395,.666623)));}
float line60(float x,float half_,float w){return (1.-smoothstep(half_-.5*w,half_+.5*w+1e-4,abs(x)))*min(1.,2.*half_/max(w,1e-4)+.35);}
float seam60(float x,float w){
  float a=min(min(abs(x+15.1),abs(x+10.2)),min(abs(x+3.7),min(abs(x-6.4),abs(x-11.2))));
  return line60(a,.012,w);
}
// 桟の間から空が見える割合。桟の下端の面から、見上げる向きに桟の高さぶん進めて、桟をまたいだら塞がる。
float gap60(float x,float slope,float s,float half_,float w){
  float run=abs(slope)*.18,open=max(0.,1.-(2.*half_+run)/s);
  float c=fract((x+(slope>0.?0.:slope*.18)-half_)/s)*s;
  float hit=smoothstep(-.5*w,.5*w,c)*(1.-smoothstep(-.5*w,.5*w,c-(s-2.*half_-run)));
  return mix(hit,open,smoothstep(.25*s,.8*s,w))*step(.001,open);
}
// 屋根の淡い板の範囲。空中写真を館の向きに起こして読んだ。
float v60(float d){return d-4.5;}
float in60(vec2 k,vec4 r){return step(r.x,k.x)*step(k.x,r.y)*step(r.z,k.y)*step(k.y,r.w);}
float pale60(vec2 k){return max(max(in60(k,vec4(-13.4,1.,4.5,21.7)),in60(k,vec4(2.,13.4,4.5,16.6))),max(in60(k,vec4(-18.,18.,.3,4.)),max(in60(k,vec4(-18.,-14.2,18.4,28.)),in60(k,vec4(-12.8,-2.,21.7,26.2)))));}
vec3 skin60(vec3 P,vec3 n,vec2 U,float dist){
  vec2 k=at60(P);float u=k.x,d=k.y,f=d+.075*u,w=clamp(dist*.0014,.002,.4);
  // 切り文字。正面と、リング側の2か所。
  if(P.y>8.75&&P.y<11.72&&(u>16.5&&u<22.7&&f>32.92&&f<33.08||d>1.7&&d<8.&&u-.1643*d>20.80&&u-.1643*d<21.05))return vec3(.93,.945,.955);
  if(U.x>10.){
    float turn=P.y*13.+atan(n.z,n.x)*.6366;
    float fade=1.-smoothstep(.16,.5,13.*w);
    float rib=mix(.90,.66+.40*abs(sin(3.14159*turn)),fade);
    return vec3(.580,.60,.581)*(.86+.26*U.y)*rib;
  }
  // 正面の右の窓のガラス。映り込みと奥の灯りは portugal-front.js の式が足す。
  if(u>4.9&&u<10.22&&abs(f-31.355)<.05&&P.y>.32&&P.y<3.17)return vec3(.055,.07,.08);
  if(P.y>11.5){
    if(n.y>.7){
      // 屋根の上。淡い板の範囲は3m間隔の桟、ほかは約1m間隔の細い格子。
      float grid=max(line60((fract(u/3.+.5)-.5)*3.,.05,w),line60((fract((v60(d))/3.+.5)-.5)*3.,.05,w));
      float bar=max(line60((fract(u+.5)-.5),.04,w),line60((fract(d/3.+.5)-.5)*3.,.06,w));
      float wide=max(line60(u+7.6,.28,w),line60(u-1.5,.35,w));
      vec3 mesh60=mix(vec3(.53,.54,.545),vec3(.60,.61,.615),bar);
      vec3 pane=mix(vec3(.645,.648,.648),vec3(.565,.57,.57),max(grid*.8,wide*.7));
      // 西の端の、設備の並ぶ一段低い溝。
      if(in60(k,vec4(-17.6,-14.5,4.2,18.2))>.5)return vec3(.47,.465,.445)*(.85+.22*step(.42,fract(d/2.3)));
      return mix(mesh60,pane,pale60(k));
    }
    if(n.y>-.7&&P.y>11.9)return vec3(.633,.635,.595)*(1.-.30*line60((fract((u+d)/.10)-.5)*.10,.018,w)*(1.-smoothstep(.04,.1,w)));
    if(n.y<-.7)return vec3(.115,.125,.135);
  }
  if(P.y<.12&&n.y>.7)return vec3(.353,.370,.384);
  if(n.y>.7)return vec3(.443,.435,.407)*(1.-.38*line60((fract(u/.145)-.5)*.145,.004,w));
  if(n.y<-.7)return vec3(.633,.625,.586);
  // 柱は綱の内側の角材で、空を背にして暗く見える。
  if(P.y>7.6)return vec3(.348,.35,.334);
  bool front=f>30.8&&u<16.5;
  vec3 wall=vec3(.554,.59,.595)*(1.+.012*sin(P.y*3.1+u*1.7)*sin(u*.63-d*.41));
  wall*=1.-.24*(front?seam60(u,w):line60((fract((abs(n.x)>abs(n.z)?d:u)/6.5)-.5)*6.5,.012,w));
  return wall*(1.-.16*exp(-9.*max(0.,P.y)));
}
// コロンビア館。乳白の半透明の板でできた箱の積み重ね。33-3、32-3。段の高さ0.95mは夜の式と同じ。
vec3 skin61(vec3 P,vec3 n,float dist){
  vec2 q=P.xz-vec2(178.717804,153.810165);
  float u=dot(q,vec2(.667382,.744715)),d=dot(q,vec2(-.744715,.667382)),w=clamp(dist*.0014,.002,.3);
  if(P.y<.12&&n.y>.7)return vec3(.353,.370,.384);
  if(n.y>.7)return vec3(.72,.745,.755);
  if(d<-.2||abs(u)>10.4)return vec3(.781,.765,.714)*(1.-.18*line60((fract((abs(n.x*.667382+n.z*.744715)>.7?d:u)/3.)-.5)*3.,.010,w))*(1.-.14*exp(-7.*max(0.,P.y)));
  if(P.y>8.86&&abs(d-1.193)<.06)return vec3(.70,.715,.73);
  float gate=min(abs(u+1.823),abs(u-5.463));
  if(gate<1.74&&P.y>.09&&P.y<3.6&&d<.06){
    float h=P.y-.077,frame=max(line60(h-2.80,.03,w),max(line60(abs(gate)-.03,.05,w),line60(gate-1.70,.05,w)));
    return mix(vec3(.07,.085,.095),vec3(.580,.57,.535),frame);
  }
  // 板の中ほどは奥の光を通して明るく、縁の折り返しは重なって濃い。
  float row=(P.y-.243)/.95,edge=abs(fract(row+.5)-.5)*.95;
  float id=fract(sin(floor(row)*17.13+floor(u*1.02+31.)*41.7)*4375.85);
  float glow=smoothstep(.02,.40,edge);
  vec3 milk=vec3(.85,.85,.845)*(.93+.09*glow+.045*id);
  milk*=1.-.30*line60(edge,.011,w);
  // 内側の胴縁が縦の薄い帯に透ける。
  milk*=1.-.05*smoothstep(.30,.45,abs(fract(u*2.04+d*2.04)-.5));
  return milk*(1.-.10*exp(-6.*max(0.,P.y)));
}
vec3 roof60(vec3 result,vec3 P,vec3 n,float power){
  if(P.y<11.5||n.y>-.7)return result;
  vec2 k=at60(P),v=at60(P+(P-cameraPosition))-k;
  float rise=max(P.y-cameraPosition.y,.05),dist=length(P-cameraPosition),w=clamp(dist*.0014,.003,.3)/max(.12,rise/dist);
  bool white=pale60(k)>.5;
  float s=white?1.95:1.5,open=gap60(k.x,v.x/rise,s,.04,w)*gap60(k.y,v.y/rise,white?1.95:2.25,.05,w);
  vec3 sky=(white?vec3(.80,.85,.90):vec3(.62,.72,.84))*mix(1.,.035,power);
  return mix(result,sky,open*.92);
}
`
const base='if(building==12.)base=ceramics(P,n,base,sampleGrit);',end='  if(any(isnan(result))||any(isinf(result)))'
export function ropeHouse(mat){
  if(!mat?.defines?.FACADES||mat.fragmentShader.includes('skin60'))return
  let s=mat.fragmentShader
  if(s.split(base).length!==2||s.split(end).length!==2||s.split('void main(){').length!==2)throw Error('P20 外装の差し込み位置がありません')
  s=s.replace('void main(){',()=>at+'void main(){').replace(base,()=>base+'\n    if(mapped&&building==60.)base=skin60(P,n,U,dist);\n    if(mapped&&building==61.)base=skin61(P,n,dist);')
  mat.fragmentShader=s.replace(end,()=>'  if(mapped&&building==60.)result=roof60(result,P,n,power);\n'+end)
}
// 綱の側面だけに印（uvのxが10より大きい）を付ける。形と面番号は変えない。
export function markRopes(mesh){
  const {index:{array:I},attributes:{position:p,uv,venue}}=mesh.geometry
  let count=0
  for(let i=0;i<I.length;i+=3){
    const a=I[i],b=I[i+1],c=I[i+2]
    if(a===b||venue.getX(a)!==60)continue
    const xs=[p.getX(a),p.getX(b),p.getX(c)],ys=[p.getY(a),p.getY(b),p.getY(c)],zs=[p.getZ(a),p.getZ(b),p.getZ(c)]
    const size=q=>Math.max(...q)-Math.min(...q)
    if(size(ys)<.5||Math.hypot(size(xs),size(zs))>.085)continue
    const seed=Math.sin(Math.round(xs[0]*7)*12.9898+Math.round(zs[0]*7)*78.233)*43758.5453,v=seed-Math.floor(seed)
    for(const j of [a,b,c])uv.setXY(j,10.5,v)
    count++
  }
  uv.needsUpdate=true
  return count
}
// 屋根の下、前列の奥に下がる綱。下端はテラスの手すりの上で波打つ。乱数は並びから決め、毎回同じ。
export function* innerRopes(step=.42){
  for(let row=0,d=22.6;d<30.6;d+=1.5,row++)for(let u=-17.2+(row%2)*step/2,i=0;u<21.8;u+=step,i++){
    const r=Math.sin((i+1)*12.9898+(row+1)*78.233)*43758.5453,h=r-Math.floor(r)
    if(h<.12||d+.075*u>30.7||(u-7.4)**2+(d-28.8)**2<3.4)continue
    yield [u+(h-.5)*.2,d+(h*7%1-.5)*.3,7.25+.55*Math.sin(u*.33+row*.7)+.5*h+(30-d)*.03,h]
  }
}
