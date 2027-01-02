// いのち動的平衡館（88-10、館の番号80）と隣の低い棟の壁。吹き付けモルタルの丘、膜の屋根の継ぎ目。
// 根拠: 協会の360度実写 222・230・231（向きの違う3地点）。丘の色は、床の敷石と同じ画面の比から決めた。
import {applySkin} from './ext-g-skins.js'
const key='texture2D(tex,U).rgb',plain=`abs(${key}.r-${key}.b)<.06&&${key}.r>.36`
// 屋根の本体も、後から張る膜の頂部と同じ色と継ぎ目にする。丘は赤と青が同じ、膜は赤みがある、硝子と青い膜は青いので、写真は見分けにだけ使う
const run='dot(P.xz-vec2(-76.932,122.901),vec2(.882,-.4714))',sw=`max(fwidth(${run}),.0015)`,se=`(abs(fract(${run}/2.45)-.5)*2.45)`,ge=`(abs(fract(${run}/1.5)-.5))`
const cloth=`vec3(.93,.862,.872)*(1.+.03*(texture2D(grain,P.xz*.19).g-.5))*(1.-(.10*(1.-smoothstep(.012,.012+1.6*${sw},${se}))+.035*(1.-smoothstep(.055,.055+1.6*${sw},${se})))*(1.-smoothstep(.05,.5,${sw})))`
const line=`(1.-smoothstep(.013,.013+${sw},${ge}))*(1.-smoothstep(.15,.9,${sw}))`
const blue=`(${key}.b>.66?vec3(.2,.44,.80)*(1.-.10*${line}):vec3(.21,.43,.515)*(1.-.45*${line}))`
export function equilibriumNear(meshes){
 // 隣の低い棟（館の番号が無い面）。番号80だけに絞っていたため、ここの写真が残っていた
 applySkin(meshes,'3-88-0',{scale:.125,where:'building==0.&&P.x<-91.9&&P.x>-104.4&&P.z>113.&&P.z<121.3',areas:[
  [[1008,315,1024,335],'rib',[[.47,.485,.50],.2],.12],[[1008,478,1024,498],'rib',[[.47,.485,.50],.2],.12],
  [[398,976,414,1024],'seam',[[.56,.56,.55],.9]]]})
 applySkin(meshes,'3-88-0',{scale:.125,venues:[80],areas:[
  [`P.y>1.2&&${key}.r-${key}.b>.018&&${key}.r>.5`,'raw',[cloth]],[`${key}.b-${key}.r>.13`,'raw',[blue],.2],
  [plain,'mortar',[[.70,.707,.705]],.02],
  [`n.y>.22&&P.y<3.2&&${key}.g-${key}.b<.12&&abs(${key}.r-${key}.g)<.06&&${key}.r>.3`,'mortar',[[.70,.707,.705]],.02]]})
 // 汚れの式は面の向きごとに緑が乗り、丘が継ぎはぎに見えるので、丘だけ外す
 const dirt='(kind==0||kind==2||kind==5)&&dist<162.'
 for(const m of meshes)if(m.userData.label==='3-88-0')for(const t of [m.material].flat())if(t?.fragmentShader?.includes(dirt)&&!t.userData.cleanHill){
  t.userData.cleanHill=true;t.fragmentShader=t.fragmentShader.replace(dirt,dirt+'&&!(building==80.&&n.y>.15&&P.y<4.)');t.needsUpdate=true}
}
// 膜の屋根は後から組み立てられるので、現れたときに一度だけ張る
export function equilibriumRoof(hi){
 if(!hi||hi.sewn)return
 // 膜の部品は外壁（3-88-0）の子として付く。並びの直下だけを探していたため、これまで一度も張られていなかった
 let m=null;for(const r of hi)if(r.userData.label==='3-88-0'&&(m=r.getObjectByName('第18便095 いのち動的平衡館 膜の頂部と軒の返し')))break
 const t=m?.material,from='if(mapped)base=texture2D(tex,U).rgb;'
 if(!t?.fragmentShader)return
 hi.sewn=true
 if(t.fragmentShader.split(from).length!==2){console.warn('動的平衡館の膜の材質の式が合いません');return}
 t.fragmentShader=t.fragmentShader.replace(from,()=>from+`
  // 同じ部品に入っている入口の斜路。足元の舗装（ext-g-equilibrium-foot.js）と同じ打ち放しの色
  if(mapped&&P.y<1.2)base=vec3(.53,.52,.505)*(1.+.10*(texture2D(grain,P.xz*.23).g-.5)+.08*(texture2D(grain,P.xz*1.7).g-.5));
  // 青い膜と硝子も、にじんだ写真を使わず一定の色と桟にする（値は離れて見る形 ext-u-far-f.js と同じ、写真面の中央値）
  vec3 was=base;float tone=dot(was,vec3(.3,.5,.2)),cool=was.b-was.r;
  if(mapped&&P.y>=1.2&&cool>.16){
   float gu=dot(P.xz-vec2(-76.932,122.901),vec2(.882,-.4714))/1.5,gw=max(fwidth(gu),.0006),line=(1.-smoothstep(.013,.013+1.5*gw,abs(fract(gu)-.5)))*(1.-smoothstep(.1,.6,gw));
   base=was.b>.66?vec3(.2,.44,.80)*(1.-.10*line):vec3(.21,.43,.515)*(1.-.45*line);
  }
  if(mapped&&P.y>=1.2&&cool<=.16&&tone>.36){
   vec2 q=P.xz-vec2(-76.932,122.901);float s=dot(q,vec2(.882,-.4714))/2.45,w=max(fwidth(s),.0006),e=abs(fract(s)-.5)*2.45;
   float seam=1.-smoothstep(.012,.012+1.6*w*2.45,e),band=1.-smoothstep(.055,.055+1.6*w*2.45,e);
   base=vec3(.93,.862,.872)*(1.+.03*(texture2D(grain,P.xz*.19).g-.5));
   base*=1.-(.10*seam+.035*band)*(1.-smoothstep(.05,.5,w*2.45));
  }`).replace('(kind==0||kind==2||kind==5)&&dist<162.','(kind==0||kind==2||kind==5)&&dist<162.&&P.y>1.2') // 斜路に緑の汚れを乗せない
 t.needsUpdate=true
}
// 遠景の丘
export function equilibriumFar(lo){
 applySkin(lo,'2-sky-0',{where:'P.x>-105.&&P.x<-55.&&P.z>106.&&P.z<148.',plane:'P.xz',areas:[[`abs(${key}.r-${key}.b)<.04&&${key}.r>.62&&${key}.r<.80`,'mortar',[[.70,.707,.705]],.02]]})
}
