// トイレ1の折板屋根。建築映像 jWc5at58XcM（ARCHI CAPTURE、曇りの昼）の空撮80秒を、庇8枚の位置で平面図に重ねて測った。
// 山の間隔は3つの面とも約0.20m。山の向きは面ごとに違い、外壁から中庭の縁まで1枚で続く。
const pitch=.2,low=2.892,high=2.972
// 平面図の座標。向きは図の右を0度とした時計回り。
export const zones=[
  {turn:88,line:[[442,433],[582,416],[577,376],[610,347],[572,283],[521,266],[439,329],[433,394]]},
  {turn:107,line:[[433,394],[439,329],[387,256],[346,252],[330,234],[322,191],[278,231],[283,321],[319,318],[305,349]]},
  {turn:43,line:[[248,257],[278,231],[322,191],[318,169],[350,144],[339,116],[397,87],[420,87],[414,60],[333,56],[310,93],[268,45],[208,107],[205,143],[168,154]]}
]
export function deckRoof(kit,xy){
  // 1山の断面。[始まり, 高さ]。
  const cut=[[0,low],[.062,low],[.090,high],[.172,high],[.200,low]]
  const top=[[],[]],under=[[],[]]
  const quad=([p,f],a,b,c,d,back)=>{const i=p.length;p.push(a,b,c,d);back?f.push(i,i+2,i+1,i,i+3,i+2):f.push(i,i+1,i+2,i,i+2,i+3)}
  for(const {turn,line}of zones){
    const t=turn*Math.PI/180,c=Math.cos(t),s=Math.sin(t),P=line.map(xy),[X,Z]=P[0]
    // v は山に沿う向き、u は山を横切る向き。
    const to=([x,z])=>[-(x-X)*s+(z-Z)*c,(x-X)*c+(z-Z)*s],from=(u,v,y)=>[X-u*s+v*c,y,Z+u*c+v*s]
    const L=P.map(to),u0=Math.min(...L.map(q=>q[0])),u1=Math.max(...L.map(q=>q[0]))
    const hits=u=>{const r=[];for(let i=0;i<L.length;i++){const [a,b]=L[i],[p,q]=L[(i+1)%L.length];if((a<=u)!==(p<=u))r.push(b+(q-b)*(u-a)/(p-a))}return r.sort((a,b)=>a-b)}
    // 角をまたぐ所は、角の位置で切ってから張る。
    const stops=new Set(L.map(q=>q[0]))
    for(let k=Math.floor(u0/pitch);k*pitch<u1;k++)for(const [a]of cut)stops.add(k*pitch+a)
    const list=[...stops].filter(u=>u>=u0-1e-6&&u<=u1+1e-6).sort((a,b)=>a-b)
    const height=u=>{const w=u-Math.floor(u/pitch+1e-7)*pitch;for(let i=1;i<cut.length;i++)if(w<=cut[i][0]+1e-6)return cut[i-1][1]+(cut[i][1]-cut[i-1][1])*(w-cut[i-1][0])/(cut[i][0]-cut[i-1][0]);return low}
    for(let i=1;i<list.length;i++){
      const a=list[i-1],b=list[i];if(b-a<1e-6)continue
      const e=Math.min(1e-4,(b-a)/4),A=hits(a+e),B=hits(b-e),m=Math.min(A.length,B.length),y=height(a+e),Y=height(b-e)
      // 角のすぐ内側で求めた交点を、区切りの位置まで延ばす。
      const k=e/(b-a-2*e);for(let j=0;j<m;j++){const p=A[j],q=B[j];A[j]=p-(q-p)*k;B[j]=q+(q-p)*k}
      for(let j=0;j+1<m;j+=2){
        const q=[from(a,A[j],y),from(a,A[j+1],y),from(b,B[j+1],Y),from(b,B[j],Y)]
        // 上の面は上向き、裏の面は6mm下に下向き。
        quad(top,...q,true);quad(under,...q.map(([x,h,z])=>[x,h-.006,z]),false)
      }
    }
  }
  kit.surface(top[0],top[1],0xbabcbc,'鋼板');kit.surface(under[0],under[1],0x8f918e,'普通')
}
// 屋根の縁を受ける溝形の鋼材。壁から約0.4m中庭側を、壁に沿って走る（TOTO 2580と映像55秒）。
export function eaveBeams(kit,xy){
  const run=[[574,331],[438,346],[330,306],[321,200],[219,139]].map(xy)
  for(let i=1;i<run.length;i++){
    const a=run[i-1],b=run[i],c=0xb2b4b3
    kit.strip(a,b,2.742,2.886,.012,c);kit.strip(a,b,2.742,2.752,.066,c);kit.strip(a,b,2.876,2.886,.066,c)
  }
}
// 中庭の通路。こてで押さえた、つるりとした灰色のコンクリート。
export function courtFloor(kit,xy){
  const line=[[333,56],[310,93],[289,74],[233,134],[205,143],[278,231],[310,207],[319,318],[435,358],[574,342],[577,376],[612,348],[581,293],[541,279],[503,300],[452,273],[366,270],[374,166],[339,168],[336,131],[363,129],[354,95],[383,81],[412,58]]
  kit.slab(line.map(xy),.001,.007,0xa3a19e)
}
