// P18 前庭の木組み。点群 06OC95991B/C・95992B の柱心と会期映像を照合。
import * as T from './lib/three.module.min.js'
import {batch} from './scenery.js'
import {emiratesCourtRows as rows,courtRails} from './emirates-court-data.js'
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
  bool thin18=row18<.085&&(face18||!side18)&&(P.y>2.45&&P.y<2.71||P.y>.59&&P.y<.85);
  if(thin18)w18=vec3(q18.y,side18?P.y:q18.x,floor(q18.x*.7)*1.9);
  else if(P.y>2.72&&P.y<2.86)w18=vec3(q18.x,side18?P.y:q18.y,floor(q18.y*.9)+7.);
  else w18=vec3(P.y,face18?q18.y:q18.x,floor(q18.x*.7)+floor(q18.y*.9)*3.1);
  float ring18=w18.y*62.+2.6*sin(w18.x*1.3+w18.z*2.1)*(.6+.8*sin(w18.y*11.+w18.z))+.9*sin(w18.x*4.1+w18.z);
  float woodDetail18=1.-smoothstep(.5,2.4,fwidth(ring18));
  float line18=.5+.5*sin(ring18);
  result*=1.+(.045-.115*line18*line18*line18)*woodDetail18;
  // 日陰の柱が青緑に沈まないよう、明るさを保って木の色へ戻す（会期4K 10秒。日陰168,139,111、日向183,147,110）。
  float timberLight18=dot(result,vec3(.3333))/max(.02,dot(base,vec3(.3333)));
  result=mix(result,base*(timberLight18*.95+.26*(1.-power)),.8);
  result+=base*vec3(.34,.22,.11)*night;
  if(any(isnan(result))`)
 const wood=batch(root,timber)
 const color=0xdcba9a
 // 会期4K 10秒。柱は梁の上へ抜け、列方向の梁の上に、列をまたぐ梁が載って外側へ約0.45m出る。
 for(const row of rows)for(const p of row)wood.bar(local(p,.02),local(p,2.93),.22,color,.22)
 for(const row of rows)wood.bar(local(row[0],2.58),local(row[row.length-1],2.58),.12,color,.235)
 for(let i=0;i<rows[0].length;i++){
  const a=local(rows[0][i],2.79),b=local(rows[2][i],2.79),out=b.clone().sub(a).setY(0).normalize().multiplyScalar(.45)
  wood.bar(a.sub(out),b.add(out),.22,color,.12)
 }
 // 横木は丈約0.24m。広場側は全区間、ほかの列は映像に写る区間だけ。
 const rail=(j,i)=>wood.bar(local(rows[j][i],.72),local(rows[j][i+1],.72),.1,color,.24)
 for(let i=0;i<rows[2].length-1;i++)rail(2,i)
 for(const [j,i]of courtRails)rail(j,i)
 const mesh=wood.add()
 mesh.name='P18 前庭の木組み'
 wood.close()
 paving(root,light)
 emiratesFabric(root,light,rows)
 emiratesSign(root,light)
 emiratesPlates(root,light)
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
