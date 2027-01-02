import * as T from './lib/three.module.min.js'
// 関西パビリオン（1-5）の、写し込んだ画像の白い壁。協会の360度実写 RL-out20・21（688-0・4、689-1）では無彩色の白。
// 元の画像は黄緑がかり、切り替えた西の壁と色が合わない。切り絵、扉、隣の館には掛けない。
// 屋根の膜は画像の濃淡を使わず、近くと離れた形で同じ白にする（749番、施工記録、空中写真とも壁と同じ白）。
const read='if(mapped)base=texture2D(tex,U).rgb;'
const tone=read+`
    // 膜の屋根の奥の、低い三角の屋根2つ。元の立体の真上の写真と2025年の空中写真とも、白ではなく青みの灰色。
    // 北西は細い継ぎ目の並ぶ金属板、北東は設備の載る平らな屋根。
    bool annexK=false;
    if(mapped&&n.y>.5&&P.x>279.&&P.x<323.&&P.z> -249.&&P.z< -226.){
      float westK=-241.5-.2162*(P.x-303.8),eastK=-241.5+1.057*(P.x-303.8),wideK=max(fwidth(P.x),fwidth(P.z));
      if(P.x<304.&&P.z<westK&&P.y>9.5&&P.y<10.7){
        annexK=true;
        float ribK=abs(fract(dot(P.xz,vec2(.958,.285))/.45)-.5)*.45;
        base=vec3(.59,.615,.665)*(1.-.08*(1.-smoothstep(.010,.014+wideK,ribK))*min(1.,.02/max(wideK,.001)));
      }else if(P.x>=304.&&P.z<eastK-.05&&P.y>5.2&&P.y<8.5){
        annexK=true;
        // 縁に沿う白い帯と、機械の南の白い線。
        vec2 nK=P.xz-vec2(305.9,-240.7),sK=P.xz-vec2(311.2,-235.2);
        float nL=dot(nK,vec2(.965,.262)),nW=abs(dot(nK,vec2(-.262,.965))),sL=dot(sK,vec2(.972,.236)),sW=abs(dot(sK,vec2(-.236,.972)));
        float bandK=max((1.-smoothstep(.34,.36+wideK,nW))*step(0.,nL)*step(nL,7.2),(1.-smoothstep(.16,.18+wideK,sW))*step(0.,sL)*step(sL,7.2));
        base=P.y>5.98?vec3(.78,.78,.82):mix(vec3(.62,.655,.71),vec3(.73,.745,.79),bandK);
      }
    }
    if(!annexK&&mapped&&P.y<(n.y>.5?11.9:9.5)&&(abs(n.y)<.3||n.y>.5&&P.y>4.8&&P.z> -243.)&&P.x>274.&&P.x<(n.y>.5?324.:318.)&&P.z> -252.&&P.z< -188.&&(n.y>.5||P.x+.274*(P.z+188.)<311.5)){
      float milk=dot(base,vec3(.3,.5,.2)),dye=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
      base=mix(base,n.y>.5?vec3(.785,.785,.87):milk*vec3(1.,.995,1.06),smoothstep(.38,.60,milk)*(1.-smoothstep(.16,.26,dye)));
      kansaiShade=1.;
    }`
// 白い膜の照り返しと透け。晴れの昼の施工記録（TSP太陽）でも、曇りの360度実写（688・689）、雨の写真でも、壁は一様な白灰で、
// 日なたと日陰の境は目立たない。膜の裏で散った光を日陰にも同じ色で足し、影は薄く残す。夜は変えない。
const lift=['  vec3 result=base*(',`  float kansaiDay=kansaiShade*(1.-dusk)*(1.-after)*(1.-rain*.74);
  vec3 kansaiSheet=key*vec3(1.08,1.25,1.56);
  // 膜の屋根は日を正面から受けて、壁より黄色く出る。空中写真の白（無彩色）に合わせ、日差しの分だけ青を足す。
  kansaiSheet.b*=1.+.10*smoothstep(.5,.8,n.y);
  light+=kansaiDay*(1.-direct)*(vec3(.27,.262,.258)+.80*kansaiSheet);
  key=mix(key,kansaiSheet,kansaiShade*(1.-dusk)*(1.-after));
  // 雨と日暮れは、リングの格子を抜けた日差しが壁に斑に残らないよう弱める。
  key*=1.-kansaiShade*max(.6*dusk,.9*rain);
  vec3 result=base*(`]
const end='if(any(isnan(result))',wash='fixtures=facadeLight(P,n,view,base,sampleGrit);'
const paper='base=mix(vec3(.709,.676,.639),'
// 日なたの黄色みを打ち消す倍率。T04（日なたの光を会場全体で白へ直す件）が入った後は、直った分を差し引き、できあがりの色を同じに保つ。
const raise=s=>s.includes('key*=mix(vec3(1.138,1.221,1.469)')?lift[1].replace('key*vec3(1.08,1.25,1.56)','key*vec3(1.214,1.25,1.209)'):lift[1]
const glow=(s,when)=>s.replace(lift[0],()=>(when?`  kansaiShade=${when};\n`:'')+raise(s)).replace('void main(){','float kansaiShade=0.;\nvoid main(){')
const dress=s=>s.replace(read,tone).replace(lift[0],()=>raise(s)).replace('void main(){','float kansaiShade=0.;\nvoid main(){')
// 右の低い棟（多目的エリア）の間口。施工記録の写真では、黒い開口ではなく、縦の継ぎ目のある白い幕で閉じている。
// u は本体の角から右へ、幅11.84m。幕は8枚、上端に折り返しの縁、右寄りに出入りの合わせ目。
const sheet=`1.;
  {
    base=vec3(.700,.697,.738);
    float cu=.36278505*(P.x-291.176758)+.93187285*(P.z+200.407196);
    if(P.y<2.72&&abs(n.y)<.5){
      float px=max(.002,fwidth(cu)),py=max(.002,fwidth(P.y));
      float bay=cu/1.316,at=fract(bay),id=floor(bay);
      float seam=min(at,1.-at)*1.316;
      float line=(1.-smoothstep(.010,.016+px,seam))*min(1.,.022/px);
      float slack=sin(cu*7.3+id*2.1+1.4*noise2(vec2(cu*1.7+id*9.,P.y*.9)));
      float crease=noise2(vec2(cu*5.5+id*17.,P.y*1.15+cu*.8))-.5;
      float fine=noise2(vec2(cu*19.+id*5.,P.y*3.1-cu*2.))-.5;
      base*=.975+.014*slack+.055*crease+.025*fine*(1.-smoothstep(.02,.08,px));
      base*=1.-.24*line;
      float gap=abs(cu-9.10);
      base*=1.-.62*(1.-smoothstep(.012,.022+px,gap))*min(1.,.03/px);
      base*=1.-.16*(1.-smoothstep(.05,.07+px,abs(gap-.12)))*min(1.,.05/px);
      // 上端の折り返しと、その下の影。
      base*=1.-.30*smoothstep(2.40,2.52,P.y)*(1.-smoothstep(2.52,2.53+py,P.y));
      base*=1.-.25*(1.-smoothstep(.0,.05+py,P.y));
    }
  }`
export function kansaiWhite(meshes,light){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read)||old.fragmentShader.includes('float milk'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,1)
   // 先に取り付いた部品の頂点の式と変数（案内所の字の画像 waLetters など）も引き継ぐ。
   mat.vertexShader=old.vertexShader;for(const k in old.uniforms)mat.uniforms[k]=old.uniforms[k]
   mat.fragmentShader=dress(old.fragmentShader)
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===1)m.traverse(visit)
 // 近景だけの面。正面の壁は `kansai-bands.js` が描く専用の材質、右に続く低い壁は `kansai-sides.js` の面。
 const front=m=>{
  const mat=m.material
  if(!mat?.fragmentShader||mat.fragmentShader.includes('kansaiShade'))return
  if(m.isInstancedMesh&&mat.fragmentShader.includes(paper)){
   mat.fragmentShader=glow(mat.fragmentShader
    .replace(paper,'base=mix(vec3(.700,.697,.738),').replace('if(abs(kd)<.003&&',`if(abs(kd)<.003&&P.y<9.5)kansaiShade=1.;
        // 継ぎ目の下と足元を照らす、暖かい線状の灯り（688-0、689-1、雨と夜の写真）。
        if(abs(kd)<.003&&ku>-14.7&&ku<7.2&&(ku<-5.6||ku>-1.85))kansaiLamp=step(P.y,2.93)*exp(-5.5*(2.93-P.y))+.7*step(.36,P.y)*exp(-6.*(P.y-.36));
        // 戸口の薄い庇も白い。
        if(kd>.01&&kd<1.1&&P.y>2.7&&P.y<3.03&&ku>-6.3&&ku<-1.1){base=vec3(.700,.697,.738);kansaiShade=kansaiEave=1.;}
        if(abs(kd)<.003&&`))
   mat.fragmentShader=mat.fragmentShader.replace('void main(){','float kansaiLamp=0.,kansaiEave=0.;\nvoid main(){').replace(end,'result+=base*vec3(1.,.93,.80)*.62*kansaiEave*max(night,after);\n  result+=base*vec3(1.,.70,.40)*kansaiLamp*.34*(1.-after)*(1.-.7*direct);\n  '+end)
  }else if(m.name==='第13便 008 幕の横縁と下端'){
   // 縁、継ぎ目、足元の段は壁と同じ白。黒ずんだ帯は実写に無い。
   const c=m.instanceColor?.array;if(c)for(let i=0;i<c.length;i+=3){const k=i/3===c.length/3-1?.80:i/3%3===0?.90:1;c[i]=.700*k;c[i+1]=.697*k;c[i+2]=.738*k}
   if(m.instanceColor)m.instanceColor.needsUpdate=true
   mat.fragmentShader=glow(mat.fragmentShader,'1.').replace(end,'result+=base*vec3(1.,.93,.80)*.80*max(night,after);\n  '+end)
  }else if(m.name==='E01 脇の二面と上端'){
   // 幕は間口の前に掛かる。奥まった面を壁の前へ1cm出す。
   const p=m.geometry.attributes.position
   for(let i=0;i<p.count;i++){const d=-.93187285*(p.getX(i)-291.176758)+.36278505*(p.getZ(i)+200.407196);if(d<-.05){p.setX(i,p.getX(i)-.93187285*(.012-d));p.setZ(i,p.getZ(i)+.36278505*(.012-d))}}
   p.needsUpdate=true
   mat.fragmentShader=glow(mat.fragmentShader,sheet).replace(wash,'fixtures=base*vec3(.66,.60,.49)*(.35+.65*smoothstep(0.,3.4,P.y));')
  }// 戸の枠は茶色ではなく、白に近い薄い色（688-0の高精細、施工記録の写真）。
  else if(m.isInstancedMesh&&m.parent?.name==='外装008'&&m.instanceColor?.array&&mat.uniforms?.kind?.value===10){
   const c=m.instanceColor.array;for(let i=0;i<c.length;i+=3){c[i]=.70;c[i+1]=.685;c[i+2]=.665}
   m.instanceColor.needsUpdate=true
   mat.fragmentShader=glow(mat.fragmentShader,'.55')
  }
  else return
  mat.needsUpdate=true
 }
 for(const m of meshes)if(m.userData.group===1)m.traverse(front)
}
// 西の壁（ext-kansai-side.js）にも同じ照り返しを足す。
export function kansaiLift(mat){
 mat.fragmentShader=mat.fragmentShader.replace(lift[0],()=>raise(mat.fragmentShader)).replace('void main(){','const float kansaiShade=1.;\nvoid main(){')
 return mat
}

// 離れて見るときの正面。元はぼやけた写真だった。近景と同じ切り絵の版（model/kansai-lines.dat）を縮めた物を、白い壁に載せる。
// 横529×縦122、1画素約4cm。1バイト＝濃さ2ビット＋続く数6ビット。
const far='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'
function facade(){
 const w=529,h=122,a=new Uint8Array(4*w*h).fill(255),raw=atob(far)
 const paint=(k,c)=>{for(let i=0;i<3;i++)a[4*k+i]=c[i]}
 const white=[179,178,188],ink=[4,4,5]
 let n=0
 for(let i=0;i<raw.length;i++){const v=raw.charCodeAt(i),t=(v&3)/3;for(let j=(v>>2)+1;j;j--,n++){const x=n%w,y=(n/w)|0;paint((h-1-y)*w+x,white.map((q,c)=>q+(ink[c]-q)*t))}}
 // 4枚の硝子戸と枠（688-0・4）。u は -5.70〜-2.05m、高さ2.62m。
 const px=u=>Math.round((u+14.83)*24),py=y=>Math.round(y*24)
 const fill=(l,r,b,t,c)=>{for(let y=py(b);y<py(t);y++)for(let x=px(l);x<px(r);x++)paint(y*w+x,c)}
 fill(-5.70,-2.05,0,2.62,[150,150,156])
 for(let k=0;k<4;k++){const l=-5.70+k*.9125;fill(l+.13,l+.79,.18,2.44,[24,26,30])}
 fill(-14.83,-5.70,0,.14,[128,128,134]);fill(-2.05,7.22,0,.14,[128,128,134])
 const t=new T.DataTexture(a,w,h)
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true
 return t
}
const FX=285.241226,FZ=-205.538575,FC=.6857384,FS=.7278481
export function kansaiFront(meshes,light,scene){
 const u=(x,z)=>(x-FX)*FC+(z-FZ)*FS,d=(x,z)=>-(x-FX)*FS+(z-FZ)*FC
 let left=null,right=null,venue=94;const undo=[]
 for(const m of meshes){
  const g=m.geometry,p=g?.attributes?.position,I=g?.index?.array
  if(!I||m.isInstancedMesh||m.userData.group!==1||!m.material.uniforms?.mapped?.value)continue
  let cut=false
  for(let i=0;i<I.length;i+=3){
   if(I[i]===I[i+1]||I[i]===I[i+2])continue
   const q=[0,1,2].map(k=>{const v=I[i+k],x=p.getX(v),z=p.getZ(v);return [u(x,z),p.getY(v),d(x,z)]})
   if(!q.every(([a,,c])=>a>-15.1&&a<7.7&&c>-.35&&c<3))continue
   // 壁の面と、その前へ出た戸口の箱だけを外す。
   for(const [a,y,c]of q)if(Math.abs(c)<.35){if(!left||a<left[0]-.05||a<left[0]+.05&&y>left[1])left=[a,y,c];if(!right||a>right[0]+.05||a>right[0]-.05&&y>right[1])right=[a,y,c]}
   venue=g.attributes.venue?.getX(I[i])??venue
   undo.push([g,i,I[i+1],I[i+2]]);I[i+1]=I[i+2]=I[i];cut=true
  }
  if(cut)g.index.needsUpdate=true
 }
 if(!left||!right){for(const [g,i,a,b]of undo){g.index.array[i+1]=a;g.index.array[i+2]=b;g.index.needsUpdate=true}console.error('E03 関西パビリオンの正面の端が見つからない');return}
 const at=(a,y,c)=>[FX+a*FC-c*FS,y,FZ+a*FS+c*FC],P=[],U=[],J=[]
 const quad=(q,uv)=>{const n=P.length/3;q.forEach((v,i)=>{P.push(...at(...v));U.push(...(uv?uv[i]:[.5,.99]))});J.push(n,n+1,n+2,n,n+2,n+3)}
 const s=(a,y)=>[(a+14.83)/22.042,Math.min(.996,y/5.083)]
 const c=left[2]+.01,l=left[0],r=right[0],yl=left[1],yr=right[1]
 // 上端の傾きに沿って、版のある5mまでと、その上の無地に分ける。
 const lo=Math.min(4.99,yl,yr)
 quad([[l,0,c],[r,0,c],[r,lo,c],[l,lo,c]],[s(l,0),s(r,0),s(r,lo),s(l,lo)])
 quad([[l,lo,c],[r,lo,c],[r,yr,c],[l,yl,c]])
 // 戸口の白い庇。
 const A=-6.6,B=-1.75,D=c+1.05,y=2.92,t=3.0
 quad([[A,y,D],[B,y,D],[B,t,D],[A,t,D]]);quad([[A,t,D],[B,t,D],[B,t,c],[A,t,c]]);quad([[A,y,c],[B,y,c],[B,y,D],[A,y,D]])
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 g.setAttribute('venue',new T.Uint8BufferAttribute(new Uint8Array(P.length/3).fill(venue),1));g.setIndex(J);g.computeVertexNormals()
 const m=new T.Mesh(g,kansaiLift(light.material(0,facade(),undefined,false,true,1)))
 m.name='関西パビリオン 離れて見る正面';m.userData.group=1
 meshes.push(m);if(scene)scene.add(m)
}
