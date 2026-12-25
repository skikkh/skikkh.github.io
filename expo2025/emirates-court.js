// P18 前庭の木組み。点群 06OC95991B/C・95992B の柱心と会期映像を照合。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {emiratesCourtRows as rows,courtRails,courtScreens,emiratesTubs as tubs} from './emirates-court-data.js'
import {emiratesSign} from './emirates-sign.js'
import {emiratesPlates} from './emirates-plates.js'
import {emiratesFabric} from './emirates-fabric.js'

export function emiratesCourt(root,light){
 root.updateMatrix()
 const inverse=root.matrix.clone().invert()
 const local=(p,y)=>new T.Vector3(p[0],y,p[1]).applyMatrix4(inverse)
 const timber=light.material(5,null,[1,.96,.88])
 // 夜の実写で周囲の明かりを受ける木面。器具の位置や照度は未確認。
 timber.fragmentShader=timber.fragmentShader.replace('if(any(isnan(result))',`
  // 会期4K 10秒の材は、長さ方向に流れる緩い板目。柱・列方向の梁と横木・列をまたぐ梁で向きを分け、遠方では平均色へ戻す。
  vec2 q18=P.xz-vec2(269.231127,88.590045);
  q18=vec2(-.900891*q18.x-.4340454*q18.y,.4340454*q18.x-.900891*q18.y);
  float row18=abs(mod(q18.x+12.53+1.395,2.79)-1.395);
  vec3 n18=normalize(cross(dFdx(P),dFdy(P)));
  bool side18=abs(n18.y)<.7,face18=abs(dot(n18.xz,vec2(-.900891,-.4340454)))>.7;
  vec3 w18;
  // 梁と横木は柱より薄いので、列の芯からの距離で見分ける。
  float post18=abs(mod(q18.y+16.73+1.014,2.028)-1.014);
  bool thin18=row18<.085&&(face18||!side18)&&(P.y>2.99&&P.y<3.30||P.y>.46&&P.y<.75);
  if(thin18)w18=vec3(q18.y,side18?P.y:q18.x,floor(q18.x*.7)*1.9);
  else if(P.y>3.10&&P.y<3.37&&(post18>.112||row18>.112))w18=vec3(q18.x,side18?P.y:q18.y,floor(q18.y*.9)+7.);
  else w18=vec3(P.y,face18?q18.y:q18.x,floor(q18.x*.7)+floor(q18.y*.9)*3.1);
  float ring18=w18.y*62.+2.6*sin(w18.x*1.3+w18.z*2.1)*(.6+.8*sin(w18.y*11.+w18.z))+.9*sin(w18.x*4.1+w18.z);
  float woodDetail18=1.-smoothstep(.5,2.4,fwidth(ring18));
  float line18=.5+.5*sin(ring18);
  result*=1.+(.045-.115*line18*line18*line18)*woodDetail18;
  // 日陰の柱が青緑に沈まないよう、明るさを保って木の色へ戻す（会期4K 10秒。日陰168,139,111、日向183,147,110）。
  float timberLight18=dot(result,vec3(.3333))/max(.02,dot(base,vec3(.3333)));
  result=mix(result,base*(timberLight18*.95+.26*(1.-power)),.8);
  result+=base*vec3(.34,.22,.11)*night;
  // 夜景の首4。広場側の隣の列に付く小さな灯が、館寄りの柱の上半分を明るく照らす。
  float wash18=step(.7,dot(toolNormal.xz,vec2(.900891,.4340454)))*step(P.y,2.78)*exp(-pow((P.y-2.30)*.95,2.));
  result+=base*vec3(1.75,1.28,.66)*night*wash18*(q18.x>-13.6?1.:q18.x>-16.6?.42:0.);
  if(any(isnan(result))`)
 const wood=batch(root,timber)
 const color=0xdcba9a
 // 高さは会期4K 10秒の撮影姿勢を柱脚10点（残差4画素以内）で解いて読み、夜景の首4の縮尺でも確かめた。
 // 柱頂3.50m、列方向の梁は3.00〜3.29m、列をまたぐ桁は3.13〜3.36m、横木は0.47〜0.74m。
 const along=(row,d)=>{const a=local(row[0],0),b=local(row[row.length-1],0);return b.sub(a).setY(0).normalize().multiplyScalar(d)}
 for(const row of rows)for(const p of row)wood.bar(local(p,.02),local(p,3.50),.22,color,.22)
 for(const row of rows){const d=along(row,.37);wood.bar(local(row[0],3.145).sub(d),local(row[5],3.145).add(d),.12,color,.28)}
 // 桁は柱の片側に添い、外へ約0.25m出る。柱間の中央にも短い桁が一本ずつ載る。
 for(let i=0;i<rows[0].length;i++){
  const a=local(rows[0][i],3.245),b=local(rows[2][i],3.245);a.x+=.26;b.x-=.26;a.z+=.165;b.z+=.165
  wood.bar(a,b,.21,color,.11)
  if(i===5)continue
  const c=local(rows[0][i],3.225).lerp(local(rows[0][i+1],3.225),.5),d=local(rows[2][i],3.225).lerp(local(rows[2][i+1],3.225),.5)
  c.x+=.14;d.x-=.14;wood.bar(c,d,.21,color,.11)
 }
 // 柱の館側に添う受け材。梁の下へ約0.3m下がる。
 for(const row of rows)for(const p of row){const q=local(p,2.86);wood(q.x+.134,q.y,q.z,.048,.32,.12,color)}
 // 横木は丈約0.27m。広場側は全区間、ほかの列は映像に写る区間だけ。柱との際に小さな楔が載る。
 const rail=(j,i)=>{
  wood.bar(local(rows[j][i],.605),local(rows[j][i+1],.605),.1,color,.27)
  const a=local(rows[j][i],.77),b=local(rows[j][i+1],.77)
  wood(a.x,a.y,a.z+.135,.085,.06,.05,color);wood(b.x,b.y,b.z-.135,.085,.06,.05,color)
 }
 for(let i=0;i<rows[2].length-1;i++)rail(2,i)
 for(const [j,i]of courtRails)rail(j,i)
 const mesh=wood.add()
 mesh.name='P18 前庭の木組み'
 wood.close()
 fittings(root,light,local)
 seats(root,light)
 paving(root,light)
 emiratesFabric(root,light,rows)
 emiratesSign(root,light)
 emiratesPlates(root,light)
}

// 柱に付く黒い筒形の灯（床から約2.7m、館側へ0.3m）と、縦長の表示器。
// 灯は10秒と首4で写る柱から全18本に同じ並びとみなす。表示器の内容は判読できないので暗い画面だけ。
function fittings(root,light,local){
 const black=light.material(0,null,[1,1,1])
 black.fragmentShader=black.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','').replace('if(any(isnan(result))',`
  if(toolNormal.y<-.8&&P.y>2.4&&P.y<2.7)result=mix(result,vec3(2.6,2.05,1.35),night);
  if(any(isnan(result))`)
 const tube=batch(root,black,new T.CylinderGeometry(.5,.5,1,10))
 for(const row of rows)for(const p of row){
  const q=local(p,2.68);tube.bar(new T.Vector3(q.x+.30,2.60,q.z),new T.Vector3(q.x+.30,2.76,q.z),.088,0x2b2a28)
  tube.bar(new T.Vector3(q.x+.10,2.70,q.z),new T.Vector3(q.x+.27,2.70,q.z),.026,0x2b2a28)
 }
 const lamps=tube.add();lamps.name='P18 前庭の柱の灯';tube.close()
 const face=light.material(0,null,[1,1,1])
 face.fragmentShader=face.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','').replace('float gloss=.025;','float gloss=.09;')
 const board=batch(root,face)
 for(const [r,k] of courtScreens){const q=local(rows[r][k],1.5);board(q.x+.065,1.5,q.z-.138,.35,.58,.045,0x232324);board(q.x+.065,1.5,q.z-.163,.305,.535,.006,0x2f3c52)}
 const screens=board.add();screens.name='P18 前庭の縦長の表示器';board.close()
}

// 木の桶を2つつないだ円い腰掛け。白い砂利の上面に、濃い緑の丸い座が3枚載る。
function seats(root,light){
 const p=[],uv=[],c=[]
 const tri=(a,b,d,ua,ub,ud,k)=>{p.push(...a,...b,...d);uv.push(...ua,...ub,...ud);c.push(...k,...k,...k)}
 const drum=(u,v,r,y0,y1,side,top,n,mark)=>{
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,q=(t,y)=>[u+r*Math.cos(t),y,v+r*Math.sin(t)],s=t=>mark?t*r/.072+1:0
   tri(q(b,y0),q(a,y0),q(a,y1),[s(b),0],[s(a),0],[s(a),1],side);tri(q(b,y0),q(a,y1),q(b,y1),[s(b),0],[s(a),1],[s(b),1],side)
   tri([u,y1,v],q(b,y1),q(a,y1),[0,0],[0,0],[0,0],top)
  }
 }
 tubs.forEach(([a,b],i)=>{
  for(const [u,v,r] of [a,b])drum(u,v,r,.01,.36,[.66,.47,.32],[.70,.69,.65],24,true)
  const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=[b[0]-a[0],b[1]-a[1]],n=Math.hypot(...d),k=i%2?1:-1,e=[-d[1]/n*k,d[0]/n*k],R=a[2]
  for(const [x,z,r] of [[a[0]-e[0]*R*.36,a[1]-e[1]*R*.36,R*.52],[m[0]+e[0]*R*.52,m[1]+e[1]*R*.52,R*.40],[b[0]-e[0]*R*.12,b[1]-e[1]*R*.12,R*.50]])drum(x,z,r,.36,.425,[.085,.115,.095],[.105,.14,.115],18,false)
 })
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 const m=light.material(0,null,[1,1,1],true);m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','').replace('vec3 base=tint*col;',`vec3 base=tint*col;
  if(U.x>.5){
   float stave18=fract(U.x),wide18=max(.001,fwidth(U.x)),close18=1.-smoothstep(.25,.9,wide18);
   float each18=fract(sin(floor(U.x)*37.71)*43758.5453);
   base*=mix(1.,(.86+.26*each18)*(1.-.45*smoothstep(.42,.5,abs(stave18-.5))),close18);
   base*=1.-.38*(1.-smoothstep(.010,.018,abs(P.y-.30)))*close18-.38*(1.-smoothstep(.010,.018,abs(P.y-.075)))*close18;
  }`).replace('if(any(isnan(result))',`
  float seatLight18=dot(result,vec3(.3333))/max(.02,dot(base,vec3(.3333)));
  result=mix(result,base*(seatLight18+.16*(1.-power)),.7);
  result+=base*vec3(.20,.14,.08)*night;
  if(any(isnan(result))`)
 const mesh=new T.Mesh(g,m);mesh.name='P18 館前の円い腰掛け';root.add(mesh)
}

// 前庭の石張り。設計者の公開写真（前庭0200、館側を向いた俯瞰）を柱心と館名板で地面へ戻し、張り分けの境目を読む。
// 基準は柱心8点と、測量済みの種の床（banks.js）の角3点で、残差は28cm以内。素焼きは0.2m角、葉の片入りは0.2×0.133m、淡い石板は0.2×0.4m。境目に段や縁石は無い。
// 館名板より大屋根側の縁と、写真の外の範囲は推定。葉の片や種の一粒ずつの位置は実測ではない。
function paving(root,light){
 const [u0,u1,v0,v1]=[-21.3,-8.62,-28.4,-4.7],y=.022
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([u0,y,v0,u0,y,v1,u1,y,v1,u1,y,v1,u1,y,v0,u0,y,v0],3))
 g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(12),2));g.computeVertexNormals()
 const m=light.material(0,null,[1,1,1]);m.side=T.DoubleSide
 m.fragmentShader=m.fragmentShader.replace('if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(base,n,P,dist,sampleGrit);','')
 m.fragmentShader=m.fragmentShader.replace('void main(){',`
 vec2 dot18(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
 float joint18(float a,float w){float f=max(.0001,fwidth(a));return (1.-smoothstep(w,w+1.3*f,abs(fract(a+.5)-.5)))*(1.-smoothstep(.12,.5,f));}
 float area18(vec2 q,vec4 r){return step(r.x,q.x)*step(q.x,r.y)*step(r.z,q.y)*step(q.y,r.w);}
 vec3 court18(vec2 q){
  // q=(館から大屋根へ向かう奥行き, 正面に沿う位置)。範囲は (奥行き2つ, 位置2つ)。
  float slab=max(area18(q,vec4(-11.2,-8.6,-28.5,-24.1)),area18(q,vec4(-15.85,-13.45,-23.2,-18.4)));
  slab=max(slab,max(area18(q,vec4(-15.85,-14.55,-18.4,-4.6)),area18(q,vec4(-21.4,-19.1,-28.5,-26.4))));
  slab=max(slab,max(area18(q,vec4(-19.5,-17.45,-13.2,-9.6)),area18(q,vec4(-21.4,-19.1,-12.35,-4.6))));
  float clay=max(area18(q,vec4(-11.35,-8.6,-24.1,-18.4)),area18(q,vec4(-13.45,-11.35,-21.9,-18.4)));
  clay=max(clay,max(area18(q,vec4(-17.45,-15.85,-14.1,-9.75)),area18(q,vec4(-21.4,-19.5,-18.95,-12.35))));
  // 柱脚は柱幅の二倍弱の角の枠。中は苗床と同じ、砕いた種。
  float row=abs(mod(q.x+12.53+1.395,2.79)-1.395),post=abs(mod(q.y+16.73+1.014,2.028)-1.014);
  bool foot=max(row,post)<.205&&q.x<-12.&&q.x>-19.&&q.y>-17.1&&q.y< -6.2;
  float pixel=max(fwidth(q.x),fwidth(q.y));
  vec3 c;
  if(foot){
   vec2 a=q*46.,h=dot18(floor(a)),k=dot18(floor(q*7.));
   float grain=length(fract(a)-.5-.3*(h-.5));
   vec3 one=mix(vec3(.27,.145,.12),vec3(.55,.345,.285),h.x)*(1.-.45*smoothstep(.25,.6,grain));
   c=mix(vec3(.355,.21,.178),one,1.-smoothstep(.006,.03,pixel))*(.93+.14*k.x);
  }else if(slab>.5){
   vec2 w=vec2(.4,.2),h=dot18(floor(q/w));
   c=vec3(.785,.775,.745)*(.97+.06*h.x);
   c*=1.-.24*max(joint18(q.x/w.x,.007),joint18(q.y/w.y,.014));
  }else if(clay>.5){
   vec2 h=dot18(floor(q/.2)+3.);
   c=h.x<.5?vec3(.70,.565,.495):h.x<.8?vec3(.62,.475,.415):vec3(.77,.685,.62);
   c*=.955+.09*h.y+.03*(dot18(floor(q*90.)).x-.5)*(1.-smoothstep(.004,.02,pixel));
   c=mix(vec3(.69,.56,.49),c,1.-.75*smoothstep(.06,.4,pixel));
   c*=1.-.2*max(joint18(q.x/.2,.012),joint18(q.y/.2,.012));
  }else{
   vec2 a=q/vec2(.133,.2),cell=floor(a),f=(fract(a)-.5)*vec2(.665,1.);float near=1.-smoothstep(.006,.05,pixel);
   vec2 h=dot18(cell);
   vec3 tile=vec3(.815,.80,.765)*(.95+.09*h.x);
   // 型の跡。縁から同じ幅で内へ寄る二重の四角い筋。
   float inset=min(.3325-abs(f.x),.5-abs(f.y)),soft=.008+pixel*5.;
   tile*=1.+.055*near*(smoothstep(.065-soft,.065+soft,inset)-smoothstep(.115-soft,.115+soft,inset)+smoothstep(.185-soft,.185+soft,inset)-smoothstep(.235-soft,.235+soft,inset));
   for(int i=0;i<6;i++){
    vec2 k=dot18(cell+float(i)*7.31+.5),d=f-(k-.5)*vec2(.62,.95);
    float kind=fract(k.x*13.7+k.y*5.1),ang=6.28*fract(k.x*7.),size=.052+.045*fract(k.y*9.3);
    // 葉の片は四角に近く、向き・傾き・縦横比が片ごとに違う。
    vec2 e=vec2(d.x*cos(ang)+d.y*sin(ang),-d.x*sin(ang)+d.y*cos(ang));
    e.x+=.45*(fract(k.y*4.7)-.5)*e.y;e*=vec2(1.,.72+.95*fract(k.x*3.3+k.y));
    float edge=max(max(abs(e.x),abs(e.y)),.56*(abs(e.x)+abs(e.y)))-size;
    vec3 stone=kind<.66?mix(vec3(.60,.50,.35),vec3(.50,.40,.27),k.y):kind<.86?vec3(.40,.33,.25):vec3(.20,.175,.17);
    stone*=1.+.10*sin(e.x*120.)*(1.-smoothstep(.001,.004,pixel));
    tile=mix(tile,stone,(1.-smoothstep(-.004,.006+pixel*5.,edge))*near*.94);
   }
   c=mix(vec3(.715,.69,.645),tile,near);
   c*=1.-.13*max(joint18(a.x,.016),joint18(a.y,.012));
  }
  // 広場側の列の内側を通る細い排水の溝。
  c*=1.-.42*(1.-smoothstep(.006,.006+pixel,abs(q.x+17.4)));
  return c;
 }
 void main(){`)
 m.fragmentShader=m.fragmentShader.replace('vec3 base=tint*col;',`
  if(dist>150.)discard;
  // 館名板の下と東の隅は、共通の植栽側（banks.js）が種を敷いているので空けておく。
  vec2 b18=mat2(.90996,-.41469,.41469,.90996)*(P.xz-vec2(276.2,117.2)),e18=mat2(.90996,-.41469,.41469,.90996)*(P.xz-vec2(283.12,99.18));
  if(b18.x>-2.7&&b18.x<2.43&&b18.y>-3.8&&b18.y<3.74||e18.x>-2.25&&e18.x<2.53&&e18.y>-1.96&&e18.y<1.92)discard;
  vec2 court=P.xz-vec2(269.231127,88.590045);
  vec3 base=court18(vec2(-.900891*court.x-.4340454*court.y,.4340454*court.x-.900891*court.y));`)
 m.fragmentShader=m.fragmentShader.replace('if(any(isnan(result))',`
  // 日陰でも石の色を保つ。日陰の石板は151,145,140、日向の角タイルは200,190,180。
  float stoneLight18=dot(result,vec3(.3333))/max(.02,dot(base,vec3(.3333)));
  result=mix(result,base*(stoneLight18*.96+.27*(1.-power)),.85);
  if(any(isnan(result))`)
 const floor=new T.Mesh(g,m);floor.name='P18 前庭の石張り';root.add(floor)
}
