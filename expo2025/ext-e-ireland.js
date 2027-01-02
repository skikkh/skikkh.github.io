// アイルランド館（13-1）の縦の木の格子、奥の板、格子を留める黒い水平の帯。
// 木: アイルランド産の米松（ダグラスファー）の無塗装の材。色は撮った人、カメラ、時刻の違う9つの資料を、同じ画面の白い物（館名の字、白いシャツ、敷石）で色の偏りを外して読み比べた。
//   動画 LfvFTMGtXtI（夏の昼、晴れ）0〜8秒、動画 OsbPQAwY0g0（2025年7月29日、日陰）0〜14秒、動画 2urKlR7BbYA（5月下旬の朝9時、晴れ）20〜40秒、動画 lhGfq82y92s（春の晴れ、日陰と日なた）4222〜4270秒、動画 vpPcCDuBP5g（10月6日10時、雲多め、リングの上から）76秒、wood.jp の4月の昼の写真、協会の360度実写 Hikari-24・25（秋の夕方）。
//   低い所は 赤1.6:緑1:青0.7 の赤みのある茶、高い所は 1.2:1:0.9 の灰色がかった茶（どれも光の量の比）。
// 帯の高さ: Hikari-25 で、同じ棟の格子の下端 0.24m と上端 9.34m の間を等分して読んだ（床から 2.90、5.55、8.20m）。
import * as T from './lib/three.module.min.js'
import {shells} from './ext-e-shells.js'
const read='if(mapped)base=texture2D(tex,U).rgb;'
const night='result=mix(sunWood,amber,power)'
// 日陰の格子は、日の当たる前庭の砂利と、隣り合う材どうしの照り返しで明るく赤みを帯びる（動画 OsbPQAwY0g0 は全面が日陰で、白いシャツを基準に 赤1.6:緑1:青0.7、シャツの約3割の明るさ）。
// 会場共通の光にはこの照り返しが無いので、この館の格子にだけ足す。太陽の強さと高さに比例し、夜と曇りには自然に消える。
const lit='vec3 result=base*(light*occ+key*direct);'
const bounced='vec3 result=base*(light*occ+key*direct+slatGlow*key*max(sun.y,0.)*vec3(.42,.28,.20)*(1.-.6*sat(direct)));'
const skin=read+`
    if(mapped&&P.x>244.&&P.x<269.&&P.z>-142.5&&P.z<-107.&&abs(n.y)<.3&&P.y>.1){
      float lumI=dot(base,vec3(.3,.5,.2)),slatI=SLAT_AT,darkI=duration();
      vec2 dirI=normalize(vec2(-n.z,n.x)+vec2(1e-6));
      float alongI=dot(P.xz-vec2(256.,-125.),dirI),wideI=max(fwidth(alongI),fwidth(P.y));
      if(lumI<.62){
        // 材ごとの色の差、縦の木目、節。遠くでは平均の色へ戻す。
        float lotI=texture2D(grain,P.xz*.73+.17).r-.5;
        float fineI=(texture2D(grain,vec2(alongI*5.1+lotI*3.,P.y*.17+lotI)).r-.5)*(1.-smoothstep(.004,.03,wideI));
        float slowI=texture2D(grain,vec2(alongI*1.7+.4,P.y*.047+lotI)).r-.5;
        float cellI=P.y/.62+lotI*9.,idI=floor(cellI);
        vec2 hereI=fract(sin(vec2(idI*12.7+floor(alongI*9.)*3.1,idI*4.3+floor(alongI*9.)*7.7))*4375.5);
        vec2 knotI=vec2((fract(alongI*9.)-.25-.5*hereI.y)/9./.013,(fract(cellI)-.3-.4*hereI.x)*.62/.019);
        float spotI=step(.45,hereI.x)*(1.-smoothstep(.45,1.15,length(knotI)))*(1.-smoothstep(.006,.022,wideI));
        vec3 woodI=mix(vec3(.80,.648,.545),vec3(.835,.722,.651),smoothstep(3.6,9.,P.y+2.*slowI));
        woodI*=1.+.30*fineI+.20*slowI+.16*lotI;
        woodI*=1.-.52*spotI;
        SLAT_SIDE
        // 奥は黒い板。3本の動画では緑みは無く、ほぼ無彩色。縦の継ぎ目が薄く見える。
        float seamI=(1.-smoothstep(.004,.005+wideI,abs(fract(alongI/.455+.5)-.5)*.455))*min(1.,.008/max(wideI,.001));
        vec3 boardI=vec3(.175,.170,.166)*(1.+.12*slowI)*(1.-.35*seamI);
        FAR_SLATS
        base=mix(mix(boardI,woodI,slatI),base,darkI);
        slatGlow=slatI*mix(1.,.6,smoothstep(1.,9.,P.y));
      }
    }
    if(mapped&&P.x>244.&&P.x<269.&&P.z>-142.5&&P.z<-107.&&n.y>.5&&P.y>3.2&&!(base.r>.86&&base.g>.86)){
      // 屋上。板張りの円、芝、笠木の配置は元の真上の画像と一致し、色と板は wood.jp の昼の写真（リングの上から）で確かめた。
      vec2 bigI=P.xz-vec2(253.2,-115.6),smallI=P.xz-vec2(262.4,-122.6);
      bool lowI=P.y<4.1,highI=P.y>7.4&&P.y<8.1;
      float widthI=max(fwidth(P.x),fwidth(P.z)),stainI=texture2D(grain,P.xz*.11).r-.5,speckI=texture2D(grain,P.xz*1.9).r-.5;
      if(highI&&length(bigI)<6.14||lowI&&length(smallI)<4.62&&dot(base,vec3(.333))>.42){
        vec2 deckI=highI?vec2(bigI.x,bigI.y-.04*bigI.x):vec2(smallI.y,smallI.x-.07*smallI.y);
        float rowI=floor(deckI.y/.2),toneI=fract(sin(rowI*12.99+floor(deckI.x/4.+fract(rowI*.37))*78.2)*4375.5);
        float slitI=(1.-smoothstep(.003,.004+widthI,abs(fract(deckI.y/.2+.5)-.5)*.2))*min(1.,.008/max(widthI,.001));
        base=vec3(.735,.735,.72)*(.93+.12*toneI+.10*stainI)*(1.+.10*(texture2D(grain,vec2(deckI.x*.3,deckI.y*7.)).r-.5))*(1.-.62*slitI);
      }else if(base.g>base.b+.012&&base.g>base.r+.005){
        base=mix(vec3(.27,.325,.195),vec3(.385,.40,.255),clamp(.5+1.7*stainI,0.,1.))*(1.+.42*speckI*(1.-smoothstep(.02,.15,widthI)));
      }else if(P.y>11.)base=vec3(.565,.59,.595)*(1.+.08*stainI);
      else if(dot(base,vec3(.333))>.2)base=vec3(.40,.425,.44);
    }`
// 遠景。元の軽い形は格子の大半が省かれ、黒い壁だけに見えていた。幅 0.058m、見込 0.22m、間隔 0.166m（近景の材から測った）の材が、見る角度で壁を隠す割合を描く。
const farSlats=`
        {
          vec2 lookI=normalize(cameraPosition.xz-P.xz),faceI=normalize(n.xz+vec2(1e-6));
          float slopeI=abs(dot(lookI,dirI))/max(.05,abs(dot(lookI,faceI)));
          float coverI=clamp((.058+.20*slopeI)/.166,0.,1.);
          float lineI=1.-smoothstep(coverI*.5-.02,coverI*.5+.02+wideI*6.,abs(fract(alongI/.166)-.5));
          float ruleI=1.-smoothstep(.05,.06+wideI,min(min(abs(P.y-2.9),abs(P.y-5.55)),abs(P.y-8.2)));
          coverI=mix(lineI,coverI,smoothstep(.02,.07,wideI));
          // 材の側面は隣の材の陰になる。正面の幅だけ明るい。
          float frontI=mix(1.-smoothstep(.16,.20+wideI*6.,abs(fract(alongI/.166)-.5)),.35/max(coverI,.35),smoothstep(.02,.07,wideI));
          woodI*=mix(1.,mix(.60,1.,frontI),step(slatI,.5));
          // 近い形と同じ明るさ、同じ色に見えるようにそろえる（同じ画角で撮って測った）。
          woodI*=mix(vec3(.81,.845,.885),vec3(.97,1.,1.04),smoothstep(3.6,9.,P.y));
          slatI=max(slatI,coverI);boardI*=1.-.5*ruleI;
          slatI*=1.-.45*ruleI*(1.-coverI);
        }`
export function irelandSkin(meshes,light,scene,shell){
 const done=new Map()
 for(const m of meshes){
  const old=m.material
  if(m.userData.group!==13||!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read))continue
  const near=m.userData.label==='3-13-0',far=!/^3-/.test(m.userData.label||'')
  if(!near&&!far)continue
  let mat=old
  if(far){
   mat=done.get(old)
   if(!mat){mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,13);mat.vertexShader=old.vertexShader;mat.fragmentShader=old.fragmentShader;mat.side=old.side;done.set(old,mat)}
   m.material=mat
  }
  if(mat.fragmentShader.includes('slatI'))continue
  // 近景は、元の画像の明るさでなく材の形で格子と奥の板を分ける。元の画像は材の側面が暗く、板と間違えて緑がかった灰色に混ざっていた。
  const shaped=near&&slatAxis(m.geometry)&&mat.vertexShader.includes('void main(){')
  let code=mat.fragmentShader.replace(read,()=>skin.replace('FAR_SLATS',()=>far?farSlats:'').replace('SLAT_AT',()=>shaped?'step(.5,length(slatV))':'smoothstep(.31,.39,base.r)').replace('SLAT_SIDE',()=>shaped?'woodI*=mix(.80,1.,step(.6,abs(dot(normalize(n.xz+vec2(1e-6)),normalize(slatV+vec2(1e-6))))));':''))
  if(code.split(lit).length===2)code='float slatGlow=0.;\n'+code.replace(lit,()=>bounced)
  else{code='float slatGlow=0.;\n'+code;console.error('E13 光の行が見つからない')}
  if(shaped){
   mat.vertexShader=mat.vertexShader.replace('void main(){',()=>'attribute vec2 slatA;varying vec2 slatV;\nvoid main(){slatV=slatA;')
   code='varying vec2 slatV;\n'+code
  }
  // 外形だけの近景（shells）は検品019の夜の行を持たない。
  const lamps=near&&m.geometry.attributes.color&&!shell
  if(lamps){
   if(code.split(night).length!==2){console.error('E13 夜の木の行が見つからない');continue}
   // 昼は新しい木の色をそのまま照らす。夜の照り返しは検品019のまま。
   code=code.replace(night,'result=mix(result,amber,power)')
  }
  mat.fragmentShader=code;mat.needsUpdate=true
  if(lamps)rails(m,meshes,light)
 }
}
// 格子の材の頂点に、材の奥行きの向きを持たせる。材でない頂点は0。
function slatAxis(g){
 const {index,attributes:{position:p}}=g
 if(!index||!p.array)return false
 const I=index.array,ids=new Map(),up=[],box=[],at=new Int32Array(p.count).fill(-1)
 const find=x=>{while(up[x]!==x)x=up[x]=up[up[x]];return x}
 const id=i=>{if(at[i]<0){const k=Math.round(p.getX(i)*200)*1e6+Math.round(p.getZ(i)*200);let q=ids.get(k);if(q===undefined){q=up.length;ids.set(k,q);up.push(q);box.push([p.getX(i),p.getZ(i)])}at[i]=q}return at[i]}
 for(let j=0;j<I.length;j+=3){if(I[j]===I[j+1])continue;const a=id(I[j]),b=id(I[j+1]),c=id(I[j+2]);up[find(b)]=find(a);up[find(c)]=find(a)}
 const S=new Map()
 for(let i=0;i<p.count;i++){if(at[i]<0)continue;const r=find(at[i]);let s=S.get(r);if(!s)S.set(r,s={q:new Set(),y0:99,y1:-99});s.q.add(at[i]);const y=p.getY(i);s.y0=Math.min(s.y0,y);s.y1=Math.max(s.y1,y)}
 let n=0
 for(const s of S.values()){
  let far=0
  for(const a of s.q)for(const b of s.q){const x=box[b][0]-box[a][0],z=box[b][1]-box[a][1],l=Math.hypot(x,z);if(l>far){far=l;s.a=[x/l,z/l]}if(far>.35)break}
  s.ok=s.y1-s.y0>1&&far>.12&&far<.35
  if(s.ok){
   // 対角でなく、いちばん長い辺の向き。
   let best=0;const Q=[...s.q].map(k=>box[k])
   for(const u of Q)for(const v of Q){const x=v[0]-u[0],z=v[1]-u[1],l=Math.hypot(x,z);if(l>best&&l<far*.985){best=l;s.a=[x/l,z/l]}}
   n++
  }
 }
 const o=new Float32Array(p.count*2)
 for(let i=0;i<p.count;i++)if(at[i]>=0){const s=S.get(find(at[i]));if(s.ok){o[2*i]=s.a[0];o[2*i+1]=s.a[1]}}
 if(n<200){console.error('E13 格子の材を見つけられない',n);return false}
 g.setAttribute('slatA',new T.BufferAttribute(o,2))
 return true
}
const levels=[2.9,5.55,8.2]
function rails(src,meshes,light){
 const {index,attributes:{position:p,color}}=src.geometry
 if(!index||!color||!p.array)return
 const I=index.array,ids=new Map(),up=[],pts=[]
 const find=x=>{while(up[x]!==x)x=up[x]=up[up[x]];return x}
 const at=i=>{const x=p.getX(i),z=p.getZ(i),k=Math.round(x*200)*1e6+Math.round(z*200);let q=ids.get(k);if(q===undefined){q=up.length;ids.set(k,q);up.push(q);pts.push([x,z])}return q}
 const tris=[]
 for(let j=0;j<I.length;j+=3){
  if(color.getX(I[j])>.8||I[j]===I[j+1])continue
  const a=at(I[j]),b=at(I[j+1]),c=at(I[j+2]);up[find(b)]=find(a);up[find(c)]=find(a);tris.push([a,I[j],I[j+1],I[j+2]])
 }
 const slats=new Map()
 pts.forEach((q,i)=>{const r=find(i);let s=slats.get(r);if(!s)slats.set(r,s={q:[],y0:99,y1:-99});s.q.push(q)})
 for(const [a,...v]of tris){const s=slats.get(find(a));for(const i of v){const y=p.getY(i);s.y0=Math.min(s.y0,y);s.y1=Math.max(s.y1,y)}}
 const L=[...slats.values()].filter(s=>s.y1-s.y0>1)
 for(const s of L){s.x=s.q.reduce((t,q)=>t+q[0],0)/s.q.length;s.z=s.q.reduce((t,q)=>t+q[1],0)/s.q.length}
 const pos=[],nor=[]
 const quad=(a,b,c,d,n)=>{pos.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++)nor.push(...n)}
 const bar=(a,b,y,h,t)=>{
  const l=Math.hypot(b.x-a.x,b.z-a.z),n=[-(b.z-a.z)/l*t,(b.x-a.x)/l*t]
  const A=[a.x+n[0],a.z+n[1]],B=[b.x+n[0],b.z+n[1]],C=[b.x-n[0],b.z-n[1]],D=[a.x-n[0],a.z-n[1]],v=(q,y)=>[q[0],y,q[1]],u=[n[0]/t,0,n[1]/t]
  quad(v(A,y-h),v(B,y-h),v(B,y+h),v(A,y+h),u);quad(v(C,y-h),v(D,y-h),v(D,y+h),v(C,y+h),u.map(e=>-e))
  quad(v(D,y+h),v(A,y+h),v(B,y+h),v(C,y+h),[0,1,0]);quad(v(A,y-h),v(D,y-h),v(C,y-h),v(B,y-h),[0,-1,0])
 }
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){
  const a=L[i],b=L[j]
  if(Math.abs(a.y1-b.y1)>.05)continue
  const d=Math.hypot(a.x-b.x,a.z-b.z)
  if(d>.34||d<.05)continue
  // 間に別の材がある組は除く。
  if(L.some(c=>c!==a&&c!==b&&Math.abs(c.y1-a.y1)<.05&&Math.hypot(c.x-a.x,c.z-a.z)<d-.02&&Math.hypot(c.x-b.x,c.z-b.z)<d-.02))continue
  for(const y of levels)if(Math.max(a.y0,b.y0)<y-.1&&a.y1>y+.4)bar(a,b,y,.05,.055)
  bar(a,b,a.y1-.27,.02,.02)
 }
 if(!pos.length){console.error('E13 格子の帯を作れない');return}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
 g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(pos.length).fill(.075),3))
 const mat=light.material(0,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Mesh(g,mat);m.name='アイルランド館 格子を留める黒い帯';m.userData.group=13;src.add(m)
}
shells.push(['13',(meshes,light)=>irelandSkin(meshes,light,null,true)])
// 遠景で、奥の壁の上端より上へ抜ける格子（空が透ける所）。1本おきに太めに立てる。[X, Z, 向き, 棟]
const crown=[[264.67,-128.34,-57,0],[264.91,-128.11,-46,0],[265.19,-127.91,-48,0],[265.45,-127.7,-53,0],[265.65,-127.43,-39,0],[265.9,-127.19,-42,0],[266.11,-126.92,-39,0],[266.3,-126.64,-35,0],[266.52,-126.39,-35,0],[266.66,-126.07,-33,0],[266.84,-125.78,-24,0],[266.98,-125.46,-24,0],[267.12,-125.15,-24,0],[267.21,-124.85,-15,0],[267.31,-124.51,-15,0],[267.4,-124.18,-16,0],[267.44,-123.85,-6,0],[267.48,-123.51,-6,0],[267.51,-123.17,-6,0],[267.51,-122.84,2,0],[267.5,-122.49,2,0],[267.48,-122.16,2,0],[267.45,-121.83,9,0],[267.39,-121.5,9,0],[267.32,-121.15,14,0],[267.19,-120.84,15,0],[267.08,-120.52,20,0],[266.99,-120.2,18,0],[266.8,-119.91,27,0],[266.64,-119.6,29,0],[266.48,-119.31,24,0],[266.27,-119.04,35,0],[266.06,-118.77,35,0],[265.9,-118.48,35,0],[265.63,-118.27,48,0],[265.4,-118.01,46,0],[265.16,-117.76,48,0],[264.87,-117.6,58,0],[264.6,-117.39,51,0],[264.32,-117.2,56,0],[264.01,-117.04,63,0],[263.71,-116.9,61,0],[263.43,-116.72,61,0],[263.11,-116.59,72,0],[262.79,-116.49,69,0],[262.47,-116.37,69,0],[262.17,-116.24,74,0],[261.84,-116.16,72,0],[261.5,-116.09,74,0],[261.19,-116.01,77,0],[260.85,-115.95,-106,0],[264.49,-128.39,-55,0],[264.24,-128.62,-57,0],[263.95,-128.79,-55,0],[263.67,-128.95,-59,0],[263.34,-129.08,-59,0],[263.05,-129.26,-61,0],[262.76,-129.39,-61,0],[262.45,-129.54,-61,0],[262.16,-129.71,-59,0],[246.36,-115.48,-10,1],[246.38,-115.15,-12,1],[246.51,-114.84,-14,1],[246.58,-114.51,-16,1],[246.65,-114.19,-18,1],[246.76,-113.86,-18,1],[246.89,-113.55,-21,1],[246.98,-113.22,-27,1],[247.13,-112.91,-22,1],[247.28,-112.62,-24,1],[247.44,-112.31,-29,1],[247.65,-112.05,-34,1],[247.79,-111.73,-34,1],[248.04,-111.49,-38,1],[248.25,-111.23,-38,1],[248.43,-110.95,-38,1],[248.69,-110.74,-48,1],[248.94,-110.49,-51,1],[249.22,-110.29,-46,1],[249.48,-110.09,-57,1],[249.76,-109.9,-57,1],[250.06,-109.73,-59,1],[250.35,-109.55,-69,1],[250.67,-109.43,-66,1],[250.97,-109.28,111,1],[251.3,-109.2,-76,1],[251.63,-109.1,106,1],[251.97,-109.04,-76,1],[252.29,-108.98,98,1],[252.62,-108.92,-85,1],[252.95,-108.95,90,1],[253.28,-108.96,86,1],[253.63,-108.93,-91,1],[253.97,-108.99,-91,1],[254.31,-108.98,74,1],[254.64,-109.04,77,1],[254.96,-109.15,81,1],[255.28,-109.27,70,1],[255.6,-109.36,-115,1],[255.91,-109.53,70,1],[256.24,-109.62,59,1],[256.51,-109.83,54,1],[256.8,-110.0,63,1],[257.08,-110.19,50,1],[257.34,-110.4,46,1],[257.6,-110.62,46,1],[257.85,-110.84,47,1],[258.08,-111.1,47,1],[258.3,-111.34,42,1],[258.54,-111.6,37,1],[258.7,-111.9,37,1],[258.91,-112.16,35,1],[259.11,-112.43,31,1],[259.26,-112.74,33,1],[259.44,-113.03,26,1],[259.58,-113.32,22,1],[259.72,-113.63,22,1],[259.85,-113.95,24,1],[259.98,-114.24,20,1],[260.1,-114.57,20,1],[260.24,-114.88,18,1],[260.31,-115.2,18,1],[260.42,-115.52,16,1],[260.54,-115.84,18,1],[260.62,-116.16,13,1],[260.64,-116.5,8,1],[260.76,-116.83,10,1],[260.76,-117.17,4,1],[260.81,-117.49,6,1],[260.84,-117.84,6,1],[260.85,-118.16,1,1],[260.87,-118.51,5,1],[260.89,-118.84,1,1],[260.9,-119.17,1,1],[260.89,-119.51,1,1],[260.92,-119.85,-4,1],[260.85,-120.17,-6,1],[260.85,-120.52,-6,1],[260.82,-120.85,-6,1],[260.77,-121.18,-11,1],[260.69,-121.51,-8,1],[260.65,-121.85,-15,1],[260.58,-122.17,-16,1],[260.47,-122.49,-13,1],[260.41,-122.83,-13,1],[260.32,-123.14,-19,1],[260.15,-123.45,-19,1],[260.09,-123.79,-21,1],[248.04,-125.01,27,1],[247.86,-124.72,31,1],[247.72,-124.41,31,1],[247.52,-124.15,26,1],[247.37,-123.84,31,1],[247.24,-123.53,24,1],[247.1,-123.22,23,1],[246.98,-122.91,23,1],[246.86,-122.58,23,1],[246.71,-122.29,14,1],[246.61,-121.96,14,1],[246.54,-121.64,16,1],[246.43,-121.32,10,1],[246.4,-120.99,10,1],[246.31,-120.65,16,1],[246.27,-120.33,5,1],[246.22,-119.99,10,1],[246.16,-119.66,7,1],[246.1,-119.34,7,1],[246.1,-118.98,4,1],[246.06,-118.66,2,1],[246.06,-118.32,0,1],[246.08,-117.99,-2,1],[246.06,-117.65,0,1],[246.04,-117.32,-4,1],[246.1,-116.99,-6,1],[246.13,-116.64,-10,1],[246.17,-116.31,-10,1],[246.21,-115.97,-12,1],[246.33,-115.65,-10,1]]
export function irelandCrown(meshes,light,scene){
 const pos=[]
 for(const [x,z,deg,k]of crown){
  const a=deg*Math.PI/180,u=[Math.cos(a)*.11,Math.sin(a)*.11],v=[-Math.sin(a)*.045,Math.cos(a)*.045],y0=k?8.1:4.05,y1=k?9.34:5.3
  const c=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([p,q])=>[x+u[0]*p+v[0]*q,z+u[1]*p+v[1]*q])
  for(let i=0;i<4;i++){
   const [a,b]=[c[i],c[(i+1)%4]]
   pos.push(a[0],y0,a[1],a[0],y1,a[1],b[0],y1,b[1],a[0],y0,a[1],b[0],y1,b[1],b[0],y0,b[1])
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 g.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:pos.length/3},()=>[.665,.575,.52]).flat(),3))
 const mat=light.material(0,null,[1,1,1],true);mat.side=T.DoubleSide
 const m=new T.Mesh(g,mat);m.name='アイルランド館 屋上へ抜ける格子（離れて見る形）';m.userData.group=13;meshes.push(m);scene.add(m)
}
