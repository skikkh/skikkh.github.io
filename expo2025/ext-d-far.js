// 離れて見る時のトルコ館と、モナコ館の円い棟の磨いた金属。
// トルコ館の軽い形は赤い縦材が大きな三角のとげに崩れていた。近景と同じ管の下端の表（turkiye-tips.js）から細い縦材を並べ直す。485-0、486-0、756-2。
// モナコ館の円い棟は空と周りを映す磨いた金属板（484-0、756-2）。
import * as T from './lib/three.module.min.js'
import {ends} from './turkiye-tips.js'
const X=13.76433969,Z=-295.21321106,C=-.99398867,S=.10948301,TOP=7.91
export function turkeyFar(meshes,light){
 const o=meshes.find(m=>m.userData.label==='2-sky-3'),g=o?.geometry,p=g?.attributes.position,I=g?.index?.array
 if(!I||p.count!==1891||o.getObjectByName('トルコ館・遠景の縦材'))return
 let n=0
 for(let t=0;t<I.length;t+=3){
  // 黒い箱（|u|<6.9、w<.09）の外へ出る面だけを畳む
  let hit=false,all=true
  for(let k=0;k<3;k++){
   const x=p.getX(I[t+k])-X,z=p.getZ(I[t+k])-Z,u=x*C-z*S,w=x*S+z*C
   if(Math.abs(u)>8.6||w>3.2||w< -36.3)all=false
   if(Math.abs(u)>6.95||w>.12)hit=true
  }
  if(all&&hit){I[t+1]=I[t+2]=I[t];n++}
 }
 if(!n)return
 g.index.needsUpdate=true
 const red=light.material(9,null,[.58,.087,.100]),white=light.material(9,null,[.70,.68,.65])
 const group=new T.Group();group.position.set(X,0,Z);group.rotation.y=Math.atan2(S,C);group.name='トルコ館・遠景の縦材'
 const M=new T.Matrix4(),Q=new T.Quaternion(),at=new T.Vector3(),size=new T.Vector3(),box=new T.BoxGeometry(1,1,1)
 const put=(mat,list)=>{const q=new T.InstancedMesh(box,mat,list.length);list.forEach(([x,y,z,a,b,c],i)=>q.setMatrixAt(i,M.compose(at.set(x,y,z),Q.identity(),size.set(a,b,c))));q.computeBoundingSphere();group.add(q)}
 const pins=[],tips=[]
 for(const [x,y,z]of ends){const a=y*.001;pins.push([x*.001,(TOP+a)/2,z*.001,.062,TOP-a,.062]);tips.push([x*.001,a+.055,z*.001,.066,.11,.066])}
 // 縦材を留める横桟と、足元まで下りる柱
 for(const y of [3.38,7.33]){for(const x of [-8.30,8.30]){const last=Math.min(...ends.filter(e=>Math.abs(e[0]*.001-x)<.4).map(e=>e[2]*.001)),end=y>5?last-.05:Math.max(last-.05,-15.7);pins.push([x,y,(2.9+end)/2,.13,.17,2.9-end])};pins.push([0,y,2.84,16.6,.17,.13])}
 for(const x of [-8.2,-3.6,3.6,8.2])pins.push([x,3.7,2.72,.16,7.4,.16])
 for(const x of [-8.2,8.2])for(let z=-3;z>-16;z-=6)pins.push([x,3.7,z,.16,7.4,.16])
 put(red,pins);put(white,tips)
 o.add(group)
}
// 細かい筋目のある金属なので、映り込みはぼやける。空を9方向から取って平均する（484番の朝と、ヘットギャラリーの昼の写真）
export const satin=`vec3 satinD=vec3(0.),upD=normalize(cross(ray,vec3(ray.z,0.,-ray.x)+vec3(1e-4,0.,0.))),sideD9=cross(upD,ray);
      for(int i=0;i<9;i++){float a=float(i)*2.39996,w=.24*sqrt((float(i)+.5)/9.);vec3 t=normalize(ray+upD*cos(a)*w+sideD9*sin(a)*w);satinD+=atmosphere(vec3(t.x,max(t.y,.02),t.z))/9.;}`
const drums=[[32.8491,-266.9098,4.6,6.35,0.,20.],[23.51,-239.85,3.6,5.2,0.,20.],[32.4638,-256.651,3.2,4.45,3.72,20.]]
// 磨いた金属の夜。壁を照らす灯りは無く、上は暗い空、下は灯りの当たった床と人の高さの明かりがぼけて映る（HETGALLERY モナコ館 3・5・7・22・24枚目）。
export const nightMetal=`float azN=atan(ray.z,ray.x),lumpN=texture2D(grain,vec2(azN*.35,.21)).g;
     vec3 nightN=mix(vec3(.215,.165,.118)*(.45+1.1*lumpN),vec3(.011,.013,.020),smoothstep(-.02,.30,ray.y))*(.75+.5*texture2D(grain,vec2(azN*1.7,P.y*.04)).g);`
export function silverDrums(meshes,far=false){
 for(const o of meshes){
  const m=o.material,end='if(any(isnan(result))'
  if(!m?.fragmentShader?.includes(end)||m.fragmentShader.includes('silverDrum'))continue
  m.fragmentShader=m.fragmentShader.replace(end,`
   // silverDrum
   float openM=0.;
   // 赤い玉の奥の円い壁。下は銀色の金属、上は淡い金属の縦枠の入った窓（484番、753番、754番）
   if(abs(n.y)<.25){vec2 q=P.xz-vec2(32.8491,-266.9098);float r=length(q);
    float open0=${far||String(o.userData?.label||'').startsWith('2-')?'1.':'0.'},at1=degrees(atan(q.y,q.x));
    if((r>4.2&&r<4.62||open0>.5&&r>5.&&r<6.35&&at1>-61.&&at1<102.)&&P.y>5.7&&P.y<12.95&&dot(n.xz,q)>.75*r){
     vec3 cn=normalize(vec3(q.x,0.,q.y)/r+vec3(0.,.012*sin(P.y*1.5+atan(q.y,q.x)*7.),0.)),ray=reflect(-view,cn);
     float ang=degrees(atan(q.y,q.x)),fw=max(fwidth(P.y),.002),post=abs(fract((ang-64.5)/22.5+.5)-.5)*22.5*.0785;
     ${satin}
     vec3 env=satinD*.86;
     // 内側へ入った壁なので、張り出しと床の淡い面が映り込みの半分を占める
     vec3 near=vec3(.60,.615,.63)*(.86+.18*texture2D(grain,vec2(ang*.021,P.y*.05)).g);
     vec3 metal=mix(env,near,.55)*(.88+.20*texture2D(grain,vec2(ang*.0011,P.y*.17)).g)*(1.-.22*(1.-smoothstep(.003,.003+fw,abs(fract((ang-64.5)/22.5+.5)-.5)*22.5*.0785)));
     // 窓の奥。視線を室内へ延ばし、白い花びら形の天井飾り、向こう側の窓と縦枠、腰の高さの什器、床の順に描く（HETGALLERY 1b・4・10・22枚目、協会の実写484・753番）
     vec3 dR=normalize(P-cameraPosition);float hR=max(dot(dR.xz,dR.xz),1e-5),tR=max(0.,-2.*dot(q,dR.xz)/hR);vec3 pR=P+dR*tR;vec2 cR=pR.xz-vec2(32.8491,-266.9098);
     float aR=degrees(atan(cR.y,cR.x)),wR=max(fwidth(pR.y),.004),roomR=texture2D(grain,vec2(aR*.013,pR.y*.10)).g;
     float farPost=1.-smoothstep(.05,.05+wR,abs(fract((aR-64.5)/22.5+.5)-.5)*22.5*.0733);
     vec3 day=mix(mix(vec3(.17,.20,.15)*(.7+.6*roomR),vec3(.40,.47,.51),smoothstep(10.35,10.75,pR.y+.5*roomR)),vec3(.36,.38,.38),farPost),warm=vec3(1.05,.80,.55)*(.40+.18*roomR);
     float lowR=1.-smoothstep(9.75-wR,9.75+wR,pR.y+.35*step(.55,fract(aR*.043)));day=mix(day,vec3(.055,.062,.066)*(.8+.6*roomR),lowR);warm*=1.-.55*lowR;
     if(dR.y<-1e-4){float t=(9.02-P.y)/dR.y;if(t>0.&&t<tR){day=vec3(.13,.13,.125);warm=vec3(.46,.34,.23);}}
     if(dR.y>1e-4){float t=(12.45-P.y)/dR.y;if(t>0.&&t<tR){
      vec2 g=(P+dR*t).xz-vec2(32.8491,-266.9098);float l=length(g),ring=floor(l/.62),cnt=max(5.,floor(6.283*(ring+.5)*.62/.66)),pa=fract(atan(g.y,g.x)/6.2831853*cnt+ring*.37)-.5;
      vec2 e=vec2(fract(l/.62)-.5,pa);float petal=1.-smoothstep(.30,.50,length(e*vec2(1.,.95))),in3=step(l,3.2);
      day=mix(vec3(.13,.145,.15),vec3(.40,.43,.44),petal*in3+.45*(1.-in3));warm=mix(vec3(.40,.27,.15),vec3(1.50,1.24,.90),petal*in3+.35*(1.-in3));}}
     vec3 glass=mix(day*vec3(.66,.76,.77),env,.10+.62*pow(1.-max(dot(cn,view),0.),4.));
     float frame=max(1.-smoothstep(.035,.035+fw,post),max(1.-smoothstep(9.03,9.03+fw,P.y),smoothstep(12.62,12.62+fw,P.y)));
     vec3 look=P.y<8.96?metal:mix(glass,vec3(.70,.70,.68)*(.55+.45*sat(dot(cn,sun)+.4)),frame);
     // 離れて見る形には玉のすだれが無いので、凹みの面に玉を描く
     if(open0>.5){vec2 g=vec2(at1/3.4,P.y/.36),id=floor(g),jit=fract(sin(vec2(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3))))*43758.5453);
      vec2 dq=(fract(g)-.5-(jit-.5)*.35)*vec2(.356,.36);float ab=length(fwidth(g*vec2(.356,.36)))*.7+.001,rb=.055+.075*jit.x;
      float ball=mix(1.-smoothstep(rb-ab,rb+ab,length(dq)),.24,smoothstep(.12,.40,ab));look=mix(look,vec3(.52,.018,.03)*(.55+.55*sat(dot(cn,sun)+.3)),ball);}
     vec3 lit=P.y>9.03&&P.y<12.62?mix(warm*.80+result*.22,result,frame):result;
     result=mix(look*mix(1.,.30,after),lit,power);openM=1.;
    }
    // 離れて見る形の1階。白い縦枠のガラスの奥に、明るい室内が見える
    if(open0>.5&&r>4.6&&r<6.35&&at1>-61.&&at1<102.&&P.y>.05&&P.y<=5.0&&dot(n.xz,q)>.75*r){
     float fw=max(fwidth(P.y),.002),post=abs(fract(at1/18.+.5)-.5)*18.*.1,room=texture2D(grain,vec2(floor(at1/18.)*.41+at1*.009,P.y*.10)).g;
     float frame=max(1.-smoothstep(.05,.05+fw,post),max(1.-smoothstep(.05,.05+fw,abs(P.y-2.75)),smoothstep(4.85,4.85+fw,P.y)));
     vec3 look=mix(mix(vec3(.47,.465,.445),vec3(.63,.62,.595),smoothstep(.30,.70,room))*(1.-.30*smoothstep(.55,.05,P.y)),vec3(.70,.71,.71)*(.6+.4*sat(dot(n,sun)+.4)),frame);
     result=mix(look*mix(1.,.30,after),result,power);openM=1.;
    }}
   if(abs(n.y)<.25&&P.x>17.&&P.x<41.&&P.z<-233.&&P.z>-275.){
    ${drums.map(([x,z,a,b,l,h],i)=>`{vec2 q=P.xz-vec2(${x.toFixed(4)},${z.toFixed(4)});float r=length(q);
     if(openM<.5&&r>${a.toFixed(2)}&&r<${b.toFixed(2)}&&P.y>=${l.toFixed(2)}&&P.y<${h.toFixed(1)}&&dot(n.xz,q)>.75*r){
      vec3 cn=normalize(vec3(q.x,0.,q.y)/r+vec3(0.,.010*sin(P.y*1.7+atan(q.y,q.x)*9.),0.));
      vec3 ray=reflect(-view,cn);
      ${satin}
      vec3 env=satinD*.86;
      // 低い所には床、大屋根リングの木組み、植え込みが映る
      float az=atan(ray.z,ray.x),lump=texture2D(grain,vec2(az*.35,.21)).g;
      float green=smoothstep(.46,.56,lump+.05*sin(az*5.)),line=.17+.10*lump+.05*green;
      vec3 wood=vec3(.44,.355,.28)*.94,leaf=vec3(.15,.19,.10)*(.7+.9*texture2D(grain,vec2(az*3.1,ray.y*2.3)).g);
      vec3 low=mix(mix(wood,leaf,green*.55),vec3(.47,.445,.41),.50)*mix(1.,.80,smoothstep(.10,.0,ray.y));
      low=mix(low,vec3(.255,.25,.24)*(.80+.40*lump),smoothstep(.02,-.22,ray.y)); // 高い所から見ると、床と植え込みが暗くぼけて映る
      float dimM=smoothstep(.04,-.08,ray.y)*smoothstep(.15,-.25,ray.z); // monacoDim
      vec3 deepM=mix(vec3(.325,.218,.166),vec3(.260,.228,.162),smoothstep(-.03,-.32,ray.y))*(.72+.55*lump);
      low=mix(low,deepM,dimM);
      env=mix(env,low,1.-smoothstep(line-.17,line+.17,ray.y));
      ${i===1?'':`{float at0=degrees(atan(q.y,q.x));if(${i===0?'(at0<-142.||at0>-61.)&&(P.y<5.95||P.y>12.85)':'true'})env=mix(env,vec3(.63,.645,.66)*(.9+.16*texture2D(grain,vec2(at0*.013,P.y*.09)).g),.62);}`} // 庇の細い帯は、床の照り返しで明るい
      float seam=abs(fract(atan(q.y,q.x)*r/1.22+.5)-.5)*1.22,aa=fwidth(atan(q.y,q.x)*r)+.0005;
      if(aa>.6)aa=.6;
      env*=1.-.34*(1.-smoothstep(.004,.004+aa,seam))*min(1.,.010/aa);
      env*=.97+.05*texture2D(grain,vec2(atan(q.y,q.x)*1.3,P.y*.06)).g;
      ${nightMetal}
      result=mix(mix(env,vec3(.60,.64,.68),.15*(1.-.85*dimM))*mix(1.,.30,after),nightN,power);
     }}`).join('')}
   }
   ${end}`)
  m.needsUpdate=true
 }
}
