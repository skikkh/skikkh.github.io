// コモンズ-A館（19-5）の外壁と庇。協会の360度実写 178-1（東の妻）、179-0・180-4（正面）。
// 元は写し込んだ緑がかった灰色の画像と、正面の無地。割石を積んだ柄の外壁材、足元の白い基礎と黒い水切り、波板の庇に直す。
// 扉、旗、館名、鉄骨、ミャクミャクの壁画には触れない（壁画は3Dに無いまま。統合.md の残件）。
import * as T from './lib/three.module.min.js'
import {slateGLSL,waveSheet} from './ext-common-slate.js'
import {shells} from './ext-e-shells.js'
// 正面の西端が原点。uは東へ、vは外（南）へ。奥行48.9m、高さ7.47m。
const O=[99.79714,-105.06486],C=.995993,S=.0894308,W=75.31,D=48.91
const at=(u,y,v)=>[O[0]+u*C-v*S,y,O[1]+u*S+v*C]
const read='if(mapped)base=texture2D(tex,U).rgb;'
const foot=`
      if(P.y<.062)wallA=vec3(.60,.595,.60);else if(P.y<.105)wallA=vec3(.085,.085,.092);`
const local=`vec2 qA=P.xz-vec2(${O[0]},${O[1]});float uA0=dot(qA,vec2(${C},${S})),vA0=dot(qA,vec2(-${S},${C}));`
// 画像で描かれた扉。[壁, 左, 右, 上端]。壁 0=北 1=西。北の壁の幅3.5m以上の5か所は、扉ではなく空調機と風道が写り込んだ跡だった
// （空中写真の空調機と位置が一致）。壁の柄へ戻し、機械は ext-e-yard-units.js で立体にした。
const kept=[[0,48.1,49.5,3.05],[0,51.6,52.8,2.5],[0,73.1,74.4,2.55],[1,-43.8,-42,3.05],[1,-4.15,-2.3,3.05],[1,-2.35,-.55,3.05]]
const mapped=read+`
    if(mapped&&abs(n.y)<.2&&P.y<7.6){
      ${local}
      float eastA=abs(uA0-${W}),westA=abs(uA0)*.09,northA=abs(vA0+${D}),frontA=abs(vA0);
      bool onA=vA0>-${D}-.03&&vA0<.03&&uA0>-.06&&uA0<${W}+.03&&min(min(eastA,westA),min(northA,frontA))<.03;
      float lumA=dot(base,vec3(.3,.5,.2)),dyeA=max(base.r,max(base.g,base.b))-min(base.r,min(base.g,base.b));
      float doorA=0.;vec4 dA=vec4(0.);
      ${kept.map(([w,a,b,h])=>`if(${w?'westA':'northA'}<.03&&${w?'vA0':'uA0'}>${a.toFixed(2)}&&${w?'vA0':'uA0'}<${b.toFixed(2)}&&P.y<${h.toFixed(2)}){doorA=1.;dA=vec4(${w?'vA0':'uA0'}-(${a.toFixed(2)}),P.y,${(b-a).toFixed(2)},${h.toFixed(2)});}`).join('')}
      if(onA&&(dyeA<.11||min(min(westA,eastA),northA)<.03)){
        vec3 wallA=slateWall(vec2(min(northA,frontA)<min(eastA,westA)?uA0:vA0,P.y));${foot}
        // 遠景では東の妻の両開き扉が画像だけなので、近景の扉と同じ位置と色で残す。
        if(eastA<.03&&P.y<3.01&&(vA0<-.711&&vA0>-2.336||vA0<-2.512&&vA0>-4.156||vA0<-42.1&&vA0>-43.75))wallA=vec3(.435,.443,.475)*(1.-.35*step(min(abs(vA0+42.925),min(abs(vA0+1.524),abs(vA0+3.334))),.012));
        // 西と北の扉。近い形と離れた形の両方で、写真でなく枠の溝と下の換気口を描く（換気口は西だけ。写真面で位置を読んだ）。
        if(doorA>.5){
          float edgeA=min(min(dA.x,dA.z-dA.x),dA.w-dA.y);wallA=vec3(.435,.443,.475)*(1.-.45*step(edgeA,.03));
          if(westA<.03&&dA.x>1.15&&dA.x<1.47&&dA.y>.40&&dA.y<.70)wallA=vec3(.12,.125,.135)*(1.+.9*step(.5,fract(dA.y/.05)));
        }
        wallA*=1.-.42*max(night,after);
        float onW=smoothstep(.02,.08,lumA)*(1.-smoothstep(.50,.60,lumA));
        if(min(min(westA,eastA),northA)<.03)onW=1.; // 暗い写真で0に近づき、写真が混ざっていた
        base=mix(base,wallA,onW);slateOn=onW*(1.-doorA);
      }
    }`
const plain=`if(kind==10||kind==11){
    ${local}
    if(abs(vA0)<.02&&abs(n.y)<.2&&uA0>-.05&&uA0<${W}+.05&&distance(base,vec3(72.,74.,80.)/255.)<.012){
      vec3 wallA=slateWall(vec2(uA0,P.y));${foot}
      base=wallA*(1.-.42*max(night,after));slateOn=1.;
    }`
const head='void main(){',top=s=>(s.includes(slateGLSL)?'':slateGLSL)+'float slateOn=0.;\n'+head // 区域Gの張り替えが先に割石の道具を入れていることがある
// 直射の光は強く暖色に寄り、無彩色の石が赤茶の煉瓦に見える（検査T、朝8時半）。昼の直射だけ色を戻す。夕方の赤みは残す。
const sunny='  key*=vec3(1.279,1.221,1.139);'
// T04（日なたの光を会場全体で白へ直す件）が入った後は、光がもう白いので補正をかけない。
const calm=s=>{if(s.includes('key*=mix(vec3(1.138,1.221,1.469)'))return s;if(s.split(sunny).length!==2)console.error('E06 直射の色の行が見つからない');return s.replace(sunny,sunny+'\n  key*=mix(vec3(1.),vec3(.80,1.,1.26),slateOn*(1.-dusk));')}
export function slateMaterial(mat){
 const s=mat.fragmentShader
 if(s.includes('slateOn')||!s.includes('if(kind==10||kind==11){'))return mat
 mat.fragmentShader=calm(s.replace('if(kind==10||kind==11){',plain).replace(head,()=>top(s)))
 return mat
}
export function commonsASlate(meshes,light){
 const done=new Map()
 const visit=m=>{
  const old=m.material
  if(!old?.uniforms?.mapped?.value||old.uniforms.kind?.value!==0||!old.fragmentShader?.includes(read)||old.fragmentShader.includes('slateOn'))return
  let mat=done.get(old)
  if(!mat){
   mat=light.material(0,old.uniforms.tex.value,undefined,old.vertexColors||false,!!old.defines?.FACADES,19)
   mat.fragmentShader=calm(old.fragmentShader.replace(read,mapped).replace(head,()=>top(old.fragmentShader)))
   done.set(old,mat)
  }
  m.material=mat
 }
 for(const m of meshes)if(m.userData.group===19)m.traverse(visit)
}
// 庇の平らな板の下に、外へ流れる波板を張る。先端は板より7cm出て、波の形が見える（178-1、179-0）。
export function commonsACanopy(scene,light){
 const mat=light.material(9,null,[.15,.145,.155]);mat.side=T.DoubleSide
 const front=waveSheet(T,at,76.8,.36,1.62,3.118)
 const east=waveSheet(T,(l,y,d)=>at(W+d,y,-.37-l),11,.36,1.62,3.118)
 for(const [g,n]of [[front,'正面'],[east,'東の妻']]){
  const m=new T.Mesh(g,mat);m.name='コモンズ-A館 波板の庇 '+n;scene.add(m)
 }
}
shells.push(['19',commonsASlate])
