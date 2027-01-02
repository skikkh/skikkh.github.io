// 海側の通路（団体休憩所 西の北端と「太陽のつぼみ」のあいだ）。受変電設備の箱、空調付きの盤、目隠しの布の柵と扉、案内板の裏側、柱の警報器。
// 形と位置は協会の360度実写 287-0・2・3、288-3 の高精細版から。立ち位置は休憩所の柱と「太陽のつぼみ」の幕の角で解いた（誤差0.2m前後）。
// 札と銘板の字は書かず、無地の面だけを置く。位置は文字の担当へ渡した。
import {workbench} from './facility-kit.js'
const shell=0xc9cbcb,shade=0xb7babb,seam=0x6f7476,concrete=0xb9b7b1,glass=0x39434a,frame=0xeef0f0,white=0xefefec,steel=0x9da2a5,black=0x202225,cloth=0x55595d
const A=[-819.41,-431.08],u=[-.5538,.8327],v=[.8327,.5538]
// s=正面の左端から、t=奥へ。
const at=(s,t)=>[A[0]+u[0]*s+v[0]*t,A[1]+u[1]*s+v[1]*t]
function cabinets(k){
  const bar=(s,e,t,a,b,w,c)=>k.strip(at(s,t),at(e,t),a,b,w,c)
  const plate=(s,e,a,b,c,out=.004)=>bar(s,e,.16-out/2-.001,a,b,out,c)
  bar(0,2.8,1.35,-.02,.3,2.7,concrete)
  bar(.2,2.46,1.38,.3,.42,2.36,shade)
  bar(.16,2.5,1.38,.42,2.52,2.44,shell)
  // 屋根の折り返しと、3本の継ぎ目の帯、吊り輪。
  bar(.05,2.62,1.36,2.52,2.7,2.68,shell)
  for(const s of [.12,1.27,2.55])bar(s-.07,s+.07,1.36,2.66,2.745,2.74,shell)
  for(const s of [.95,2.2])for(const t of [.2,2.5]){const [x,z]=at(s,t);k.pipe([x-.035,2.7,z],[x-.035,2.78,z],.008,steel,'普通',5);k.pipe([x+.035,2.7,z],[x+.035,2.78,z],.008,steel,'普通',5);k.pipe([x-.035,2.78,z],[x+.035,2.78,z],.008,steel,'普通',5)}
  {const [x,z]=at(.2,.1);k.pipe([x,2.7,z],[x,3.35,z],.006,black,'普通',5)}
  for(const s of [1.25,1.89])plate(s-.005,s+.005,.42,2.51,seam)
  for(const t of [.02+1.0,1.9])k.strip(at(.155,t-.005),at(.155,t+.005),.42,2.51,.012,seam)
  for(let i=0;i<34;i++){const s=.26+i*.063;if(Math.abs(s-1.25)<.04)continue;bar(s,s+.022,.17,.335,.405,.012,0x5b5f61)}
  const window=(s,e,a,b)=>{plate(s,e,a,b,frame,.014);bar(s+.035,e-.035,.144,a+.035,b-.035,.006,glass)}
  window(.475,.955,1.575,1.925);window(1.40,1.75,1.905,2.36);window(2.03,2.36,1.905,2.36)
  bar(.56,.71,.1385,1.60,1.72,.004,0xc3c8c6)
  bar(1.44,1.55,.1385,2.13,2.22,.004,0x97a2a5);bar(1.44,1.55,.1385,1.95,2.04,.004,0x97a2a5)
  // 札の地の色だけ。黄みの板、緑の縁の白い紙、白い紙。
  plate(.478,.953,2.0,2.30,white,.006)
  plate(1.29,1.80,1.535,1.90,white);plate(1.34,1.75,1.585,1.85,white,.007)
  plate(.59,.835,1.17,1.476,white);plate(.545,.89,2.425,2.49,white);plate(2.05,2.34,2.425,2.485,white)
  for(const s of [.26,1.79,2.0]){bar(s,s+.06,.135,1.455,1.495,.05,steel);bar(s+.022,s+.045,.115,1.35,1.475,.018,steel)}
  k.collide(at(0,1.35),at(2.8,1.35),2.7)
  // 空調付きの盤。左右に羽板の箱、足は低い鋼材、右の箱は脚付き。
  bar(3.55,5.25,1.62,-.02,.15,1.35,concrete)
  bar(4.16,4.68,1.35,.15,.27,.68,shade);bar(4.14,4.70,1.35,.27,1.91,.78,shell);bar(4.12,4.72,1.35,1.89,1.93,.83,shell)
  bar(4.30,4.54,.955,1.60,1.76,.006,white);bar(4.40,4.46,.93,1.33,1.40,.05,white);bar(4.18,4.20,.94,1.06,1.18,.03,steel)
  const louver=(s,e,t,w,a,b)=>{
    bar(s,e,t,a,b,w,shell)
    const n=Math.round((b-a-.12)/.055)
    for(let i=0;i<n;i++){const y=a+.07+i*.055;bar(s+.05,e-.05,t-w/2-.006,y,y+.012,.014,0x8d9293);k.strip(at(s-.006,t-w/2+.05),at(s-.006,t+w/2-.05),y,y+.012,.014,0x8d9293)}
  }
  louver(3.74,4.13,1.35,.55,1.10,1.84);louver(3.58,4.08,1.35,.72,.50,1.08)
  louver(4.72,5.16,1.6,1.1,.58,1.10)
  for(const [s,t]of [[3.63,1.05],[3.63,1.65],[4.02,1.05],[4.02,1.65],[4.77,1.12],[5.1,1.12],[4.77,2.08],[5.1,2.08]])bar(s,s+.05,t,.15,.6,.05,steel)
  k.collide(at(3.55,1.62),at(5.25,1.62),1.35)
}
// 既設の黒い網柵 AW1 の北の角から、柵に沿った距離 s。w は通路側が正。
const C=[-821.73,-421.67],f=[.5559,-.8312],h=[-.8312,-.5559]
const on=(s,w)=>[C[0]+f[0]*s+h[0]*w,C[1]+f[1]*s+h[1]*w]
function screen(k,s0,s1,y0,y1,seed){
  // たるみと斜めのしわのある布。網の内側（円形の広場の側）に結んである。
  const n=Math.max(4,Math.round((s1-s0)/.22)),m=5,P=[],F=[]
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
    const a=i/n,b=j/m,edge=Math.sin(Math.PI*a)*Math.sin(Math.PI*b),d=.045*edge*(1+.7*Math.sin(7.3*a+5.1*b+seed)+.5*Math.sin(15*a-9*b+2*seed))
    const sag=j===m?.018*Math.sin(Math.PI*a*3+seed)**2:0,[x,z]=on(s0+(s1-s0)*a,-.035-d);P.push([x,y0+(y1-y0)*b-sag,z])
  }
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;F.push(a,b,a+1,a+1,b,b+1)}
  k.surface([...P,...P.map(p=>[p[0]-h[0]*.004,p[1],p[2]-h[1]*.004])],[...F,...F.map((_,i)=>F[i-i%3+[0,2,1][i%3]]+P.length)],cloth)
}
function fence(k){
  const bays=[[.05,1.0,0],[2.25,3.65,0],[3.73,5.92,1],[6.12,8.41,1],[8.47,10.65,1],[10.71,12.80,1],[12.86,14.39,1],[14.45,17.17,0],[17.23,19.57,0],[19.63,22.02,0],[22.08,24.5,0]]
  bays.forEach(([a,b,low],i)=>{screen(k,a,b,1.10,1.95,i*1.7);if(low)screen(k,a,b,.07,1.0,i*2.3+1)
    k.strip(on(a-.05,0),on(b+.05,0),1.02,1.07,.045,black)})
  for(const s of [8.44,10.68,12.83,14.42,17.2,19.6,22.05])k.strip(on(s-.03,0),on(s+.03,0),0,2.02,.06,black)
  for(const s of [1.05,2.2,3.69,5.96,6.08])k.strip(on(s-.05,0),on(s+.05,0),0,2.05,.10,black)
  // 扉。太い枠、中の桟、引手、白い紙、足元の黒い踏み板と黄色い縁。
  for(const [a,b,y0,y1]of [[1.12,2.13,.05,.13],[1.12,2.13,.98,1.08],[1.12,2.13,1.90,2.0],[1.12,1.22,.05,2.0],[2.03,2.13,.05,2.0]])k.strip(on(a,.02),on(b,.02),y0,y1,.055,black)
  screen(k,1.22,2.03,1.10,1.90,4);k.strip(on(1.47,.05),on(1.77,.05),1.48,1.70,.006,white)
  k.strip(on(1.13,.075),on(1.25,.075),1.05,1.075,.03,steel)
  const [a,b,c,d]=[on(1.0,.04),on(2.2,.04),on(2.2,.62),on(1.0,.62)]
  k.surface([[a[0],.055,a[1]],[b[0],.055,b[1]],[c[0],.012,c[1]],[d[0],.012,d[1]]],[0,1,2,0,2,3,0,2,1,0,3,2],0x2b2d30)
  k.strip(on(1.02,.06),on(2.18,.06),.05,.066,.05,0xd9a32c)
}
// 案内板の裏側と台。B=板の手前の下の角、p=板の幅の向き、q=表の向き。
function board(k){
  const B=[-822.98,-437.09],p=[-.832,-.555],q=[.554,-.832],on=(a,b)=>[B[0]+p[0]*a+q[0]*b,B[1]+p[1]*a+q[1]*b]
  k.strip(on(-.12,-.02),on(.83,-.02),-.02,.15,.95,concrete)
  k.strip(on(0,.12),on(.72,.12),.15,2.23,.18,white);k.strip(on(-.02,.10),on(.74,.10),2.23,2.262,.27,white)
  for(const a of [.02,.70])k.strip(on(a-.02,.01),on(a+.02,.01),.15,2.23,.06,white)
  for(const y of [.16,1.20])k.strip(on(.04,.01),on(.68,.01),y,y+.04,.05,white)
  for(const a of [.02,.70]){const [x,z]=on(a,-.02),[X,Z]=on(a,-.40);k.pipe([X,.16,Z],[x,1.34,z],.026,white,'普通',4);k.strip(on(a,-.42),on(a,0),.15,.185,.045,white)}
  k.collide(on(-.12,-.02),on(.83,-.02),.95)
}
function alarm(k){
  // 休憩所の海側の北端の柱（芯 -822.85,-438.88）の中継箱と、赤いボタンの警報器。
  const X=-822.85,Z=-438.88,n=[.13,.99],r=[.99,-.13],on=(a,b)=>[X+r[0]*a+n[0]*b,Z+r[1]*a+n[1]*b]
  k.strip(on(-.22,.17),on(.10,.17),1.48,1.75,.13,0xd6cfae);k.strip(on(.12,.16),on(.27,.16),1.22,1.49,.10,white)
  {const [x,z]=on(.20,.21),[a,b]=on(.20,.25);k.pipe([x,1.43,z],[a,1.43,b],.032,0xd0272c,'普通',12)}
  k.strip(on(.165,.213),on(.235,.213),1.27,1.38,.012,black)
  for(const y of [1.42,1.17])k.pipe([X,y,Z],[X,y+.05,Z],.17,steel,'普通',16)
  for(const [a,y0,y1]of [[-.17,.05,1.48],[.20,.85,1.22]]){const [x,z]=on(a,.14);k.pipe([x,y0,z],[x,y1,z],.018,0xe2ded0,'普通',8)}
}
export const seaPassage={build(scene,light,ground){
  const k=workbench(scene,light,'海側の通路の設備と目隠しの柵',-818,-431,17,ground)
  cabinets(k);fence(k);board(k);alarm(k)
  const made=k.end()
  // 塗装した鋼板と布。共通の仕上げにある石のような斑は、近くの実写には見えないので弱める。
  for(const m of made.group.children)if(m.name==='普通')m.material.fragmentShader=m.material.fragmentShader.replace('base*=.89+tile*.237;','base*=.985+tile*.03;').replace('base=weathered(base,n,P,dist,sampleGrit);','base*=1.;')
  return made
}}
// 床。休憩所の3棟の屋根の下と、その北の通路は、同じ灰色の細かい骨材（277-0・281-2・283-3・284-3・287・288）。植え込みの縁から通路側の側溝まで。
export const seaFloor=`
    if(!mapped&&abs(P.y)<.06&&P.x< -600.&&P.x> -880.&&P.z> -720.&&P.z< -350.){
      vec2 rest=P.xz-vec2(-794.091,-473.793);
      rest=vec2(dot(rest,vec2(.554176,-.832399)),dot(rest,vec2(.832399,.554176)));
      float seaIn=rest.x> -61.4?-5.45:2.75,seaOut=rest.x> -58.6?5.88:8.1;
      float seaWide=max(fwidth(rest.y),.004);
      float seaLay=smoothstep(-seaWide,seaWide,min(min(rest.y-seaIn,seaOut-rest.y),min(rest.x+112.,246.-rest.x)))*(1.-max(green,leafCover))*(1.-footpath);
      if(seaLay>0.){
        float seaFine=1.-smoothstep(.004,.03,seaWide);
        vec3 seaTone=walkFine*vec3(1.05,1.07,1.08)*(1.+.17*gritDelta.r+.34*noise2(P.xz*173.)*seaFine+.20*noise2(P.xz*71.)*seaFine);
        base=mix(base,seaTone,seaLay);
        chowa=max(chowa,seaLay);
        workStone=mix(workStone,.60,seaLay);
        workPale*=1.-seaLay;
      }
    }
`
