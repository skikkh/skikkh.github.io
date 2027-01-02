// 区域Cの塗りの式を1本ずつにまとめる。棟や部品ごとに式を作ると、その数だけ起動時の準備が延びるため。
// 写真の面を塗り直す式は coat、部品の素材の式は part、車路と床の式は road。
// 写真面は使う式を選び、何を塗るかは材質ごとの変数（zoneCoat の桁、zonePart の番号、zoneRoad の値）で決める。
// 式を足すときは、下の並びに名前を1つ加えて register で渡す。並びは塗る順番。
const READ='if(mapped)base=texture2D(tex,U).rgb;'
const PRINT='if(mapped)base=printBase.rgb;',readAt=s=>s?.includes('vec4 printBase=wipePhoto(')?PRINT:READ
export const COATS=['eaves30','eaves36','serbiaNear','serbiaFar','uzbek','kantha','domeShell','domeRest','indonesia','indonesiaFar','drapeWide','petal','petalDeck','gas','belgium','drapeCloth','lotusCloth','brickWall',
 'folds29','folds30','folds34','folds35','folds36','restFlat','saudiWest','techDeck','domeShed','farFront','farRest']
const texts=new Map(),bit=name=>{const i=COATS.indexOf(name);if(i<0)throw Error('塗りの式の名前 '+name);return 2**i}
// 式の中の ZONE(名前) は、その塗りが選ばれているかの判定に置き換わる。
export function register(name,code,gate=[name]){
 bit(gate[0]);if(texts.has(name))throw Error('塗りの式が重なる '+name)
 texts.set(name,{gate:gate.reduce((s,n)=>s+bit(n),0),code:code.replace(/ZONE\((\w+)\)/g,(_,n)=>`((zoneCoat&${bit(n)})!=0)`)})
}
const LAST='gl_FragColor=vec4(clamp(haze(result,P),0.,16.),1.);',belgian='skin=max(skin,smoothstep(.10,.17,shade40)'
// 全棟の塗りを同じプログラムに入れると、Metalで最初の1枚が数分待ちになる。
// この部材に指定された塗りだけを元の登録順で組む。再指定でも他の処理は残す。
const startCoat='/*coat-begin*/',endCoat='/*coat-end*/'
function join(base,mask){
 const rows=[]
 for(const name of COATS)for(const [key,t]of texts)if((mask&t.gate)&&(key===name||key.startsWith(name+':')))rows.push(`if((zoneCoat&${t.gate})!=0){${t.code}\n}`)
 for(const name of COATS)if(!texts.has(name)&&name!=='serbiaNear'&&name!=='serbiaFar')throw Error('塗りの式が無い '+name)
 const body=startCoat+'\nvec3 zoneRaw=base;\n'+rows.join('\n')+'\n'+endCoat
 const from=base.indexOf(startCoat),to=base.indexOf(endCoat)
 if(from>=0){
  if(to<from)throw Error('塗りの終端')
  return base.slice(0,from)+body+base.slice(to+endCoat.length)
 }
 const read=readAt(base)
 if(base.split(read).length!==2)throw Error('写真を読む行が見つからない')
 let s='uniform int zoneCoat;\nbool belgOn=false;\n'+base.replace(read,()=>read+'\n'+body+'\n')
 // ベルギー館の白い板は汚れの無い塗装。雨だれと苔の式を通さない。
 const worn='if((kind==0||kind==2||kind==5)&&dist<162.)base=weathered(';if(s.includes(worn))s=s.replace(worn,()=>'if(!belgOn&&(kind==0||kind==2||kind==5)&&dist<162.)base=weathered(')
 if(s.includes(belgian))s=s.replace(belgian,()=>'if(belgOn)skin=0.;else '+belgian)
 // 透ける花びらの布だけ、向こうの光と透け具合を足す。
 if(!s.includes(LAST))throw Error('塗りの式の終わりが見つからない')
 s=s.replace(LAST,()=>`if((zoneCoat&${bit('lotusCloth')})!=0)result+=base*vec3(.500,.500,.545)*(1.-after*.96)*(1.-dusk*.5)*(1.-direct)*.36;\n  ${LAST}\n  if((zoneCoat&${bit('lotusCloth')})!=0)gl_FragColor.a=mix(.92,.66,smoothstep(1.5,7.,P.y));`)
 return s
}
export const coated=(mat,name)=>((mat?.uniforms?.zoneCoat?.value||0)&bit(name))!==0
export const coatable=mat=>!!mat?.uniforms?.zoneCoat||!!mat?.fragmentShader?.includes(readAt(mat?.fragmentShader))
export function coat(mat,...names){
 const old=mat.uniforms.zoneCoat?.value||0
 // 変数の入れ物は写しを作る。元の材質と分け合ったままだと、元の側まで塗り替わる。中の値は共有のまま。
 mat.uniforms={...mat.uniforms,zoneCoat:{value:names.reduce((s,n)=>s|bit(n),old)}}
 if(!old||old!==mat.uniforms.zoneCoat.value)mat.fragmentShader=join(mat.fragmentShader,mat.uniforms.zoneCoat.value)
 mat.needsUpdate=true
 return mat
}
// 部品の素材。番号0は元の「普通」と同じ。
const TILE='base*=.89+tile*.237;',GLOW='result=rgbLight(result,inter*rgbLight(reflected,fixtures));'
export const PARTS=['普通','角波','灰板','横板','木板','割り肌','塗り壁','シャッター','ダクト','ガラス','舞台','白い板','屋根の膜','溝','庭の壁','葉の絵','積み板','塗り板','積層','草','図柄','織物','小石','素地','足元灯','灯り','表示','色ガラス','花こう岩','まだら石','前の屋根','重ね紙','宴の折板','宴の板']
const parts=new Map(),mixed=new Map()
export function registerPart(name,code){if(!PARTS.includes(name)||parts.has(name))throw Error('部品の式の名前 '+name);parts.set(name,code)}
function mixParts(base){
 let s=mixed.get(base);if(s)return s
 for(const k of [TILE,LAST])if(base.split(k).length!==2)throw Error('部品の材質を確認')
 const n=k=>PARTS.indexOf(k)
 s='uniform int zonePart;\n'+base.replace(TILE,()=>PARTS.filter(k=>parts.has(k)).map(k=>`if(zonePart==${n(k)}){${parts.get(k)}\n}else `).join('')+TILE)
  .replace(LAST,()=>`if(zonePart==${n('足元灯')})result+=max(night,after*.8)*vec3(1.35,1.08,.74);if(zonePart==${n('表示')})result=result*.3+base*vec3(.62,.60,.60);\n  ${LAST}\n  if(zonePart==${n('色ガラス')})gl_FragColor.a=.38;`)
 if(s.includes(GLOW))s=s.replace(GLOW,()=>`${GLOW}if(zonePart==${n('灯り')})result=vec3(1.,.826,.59)*2.4+result*2.2;`)
 mixed.set(base,s);return s
}
export function part(mat,name){
 const i=PARTS.indexOf(name);if(i<0||!parts.has(name)&&!['足元灯','灯り','表示','色ガラス'].includes(name))throw Error('部品の式が無い '+name)
 mat.uniforms={...mat.uniforms,zonePart:{value:i}};mat.fragmentShader=mixParts(mat.fragmentShader);mat.needsUpdate=true
 return mat
}
// 車路と床。x=粒の濃淡、y=広い染み、z=1なら骨材を一粒ずつ描く床、w=夜に沈める割合。
const ROUGH='base*=.784+.167*aggregate.g+.246*grit+.091*coarse;',SHINE='gloss=.026+.018*coarse;',paved=new Map()
export function road(mat,x,y,z=0,w=0){
 let s=paved.get(mat.fragmentShader)
 if(!s){
  for(const k of [ROUGH,SHINE])if(mat.fragmentShader.split(k).length!==2)throw Error('車路の材質を確認')
  s='uniform vec4 zoneRoad;\n'+mat.fragmentShader.replace(ROUGH,()=>`if(zoneRoad.z<.5){
    float roadFar=smoothstep(2.,11.,length(cameraPosition-P));
    vec2 turned=mat2(.829,.559,-.559,.829)*P.xz;
    float roadStain=.6*texture2D(grain,turned*.0231).g+.4*texture2D(grain,turned.yx*.0587).r-.47;
    base*=1.+(1.-roadFar)*(.05*(grit-.548)+(.20*(noise2(P.xz*83.)-.5)+.12*(noise2(turned*37.)-.5))*(1.-smoothstep(.006,.03,fwidth(P.x)+fwidth(P.z))))+zoneRoad.y*roadStain;
   }else{
    // 車路用の粒は約0.9mごとに同じ模様が並んで見える。1.4cmの骨材を一粒ずつ濃淡をつけて描き、離れたら平均の濃さにする。
    vec2 fineAt=vec2(P.x*.83+P.z*.56,P.z*.83-P.x*.56),stoneAt=fineAt/(.014*max(1.,zoneRoad.z)),stoneId=floor(stoneAt);
    float stoneTone=fract(sin(dot(stoneId,vec2(127.1,311.7)))*43758.5453)-.5,stoneSee=1.-smoothstep(.004,.012,max(fwidth(fineAt.x),fwidth(fineAt.y))/max(1.,zoneRoad.z));
    // z が2以上なら砂利。粒の大きさは1.4cm×z、一粒ずつ角を丸め、隙間を暗くする。
    if(zoneRoad.z>1.5){vec2 pebble=abs(fract(stoneAt+.35*sin(stoneAt.yx*2.1))-.5);base*=1.+stoneSee*(.45*stoneTone+.12-.62*smoothstep(.22,.5,length(pebble)));}
    base*=1.+.22*stoneTone*stoneSee+.12*(textureLod(grass,fineAt*.043,2.).g-.42)+.07*(textureLod(grass,P.xz*.171,2.).g-.42);
   }`).replace(SHINE,()=>SHINE+'base*=1.-zoneRoad.w*max(after,night);')
  paved.set(mat.fragmentShader,s)
 }
 mat.uniforms={...mat.uniforms,zoneRoad:{value:[x,y,z,w]}};mat.fragmentShader=s;mat.needsUpdate=true
 return mat
}
