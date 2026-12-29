// X08 校舎の柱列の北。06OC95980C/D、Mori-84/85/86。uは柱列に沿って東、vは校舎側。
// 地表高と被覆は10cm×15cm集計からの補間。株数・葉形・陰影は描画近似。
const c=Math.cos(.25),s=Math.sin(.25),rim=[[-0.5,-0.2],[-0.28,-0.48],[0.13,-0.74],[0.63,-0.99],[1.18,-1.23],[1.82,-1.48],[2.67,-1.76],[3.36,-1.94],[4.71,-2.02],[5.45,-1.94],[6.8,-1.71],[7.5,-1.51],[8.66,-1.28],[9.68,-1.08],[9.76,0.39],[8.35,0.43],[6.86,0.46],[4.18,0.38],[1.36,0.36],[0.56,0.395],[-0.39,0.44],[-1.06,0.42],[-0.93,0.21],[-0.68,0.034]]
const bed='CxgAAAsMFwAAAwwYAAAQDRcAAAENGAAQDQ0ZAAADDhYAAAEOFwAAAQ4YAAABDhkAEAcPFQAABg8WAAURDxcAAAEPGAAAAQ8ZABALEBUAEAwQFgAQFhAXAAABEBgAAAEQGQAQDxEVABATERYAEBsRFwAAAREYAAABERkAAAESFAAABBIVARAXEhYCEyASFwEYEBIYAAABEhkDJRQSGgAAAxMUACAIExUFJRsTFgcqLBMXCDEiExgIMiATGQg/GxMaAF8HFBQAOwwUFQo9IBQWDmAzFBcPUDUUGA9FMxQZDVIfFBoAXwsVFAZZDxUVDmAjFRYZVTcVFxtESBUYGkU3FRkSTSMVGgdYEBYUCEgSFhUPQSYWFhtTOhYXHVFNFhgcdjsWGRQ8JxYaCUcUFxQJGhUXFQ8VKRcWG2I9FxcdflEXGBx/QBcZF4QsFxoMZRkXGwAABhgTABUEGBQKGRgYFRCLLBgWGoE/GBcdjVMYGB2DRRgZGoIxGBoPgh4YGwBsCxkTACMGGRQLGBoZFQ6NLhkWE4NCGRcbgFYZGB1+ShkZG3w2GRoSdyMZGweBEBoTACMJGhQNFh0aFRATMBoWFHhEGhcbalgaGB1GTxoZHHk8GhoVdygaGwqNFRsTAH0KGxQNeh4bFRJgMhsWFCVGGxcWKlobGBwlVBsZHH9BGxoYgy0bGw2OGhscAAAHHBMAfQwcFA1wHxwVE2ozHBYVLUccFxQ8WxwYHENZHBkdiEYcGhqQMhwbEIsfHBwAfQwdEwBwDR0UDXAhHRUTajUdFhU7SR0XEz1dHRgcUl4dGR1RSx0aHFI3HRsSayQdHAh1ER4TAF8OHhQNaCIeFRJrNh4WFQ5KHhcUWl4eGBxaYx4ZHWBQHhobcT0eGxJ6KR4cCXUWHh0AAAMfEwI/Dx8UDEQjHxUQQDcfFhQ8Sx8XF1dfHxgcYWgfGR1vVR8aHHBCHxsXdS4fHA15Gx8dAG4IIBMCMQ8gFAxEIyAVD0E3IBYVO0sgFxtTXyAYHWxtIBkdb1ogGh18RyAbG3EzIBwPcyAgHQBuDSETAkYPIRQMUSMhFQ9QNyEWFzlLIRccYV8hGB1gcyEZHn1fIRoefUwhGxxnOCEcE3ElIR0IGxIiEwI/DyIUDE4jIhUQTzciFhppSiIXH21eIhgfbXEiGSF6ZCIaIXpRIhsgbD4iHBd1KiIdC4EXIh4AAAQjEwBBCyMUDHkfIxURgTMjFhxwRiMXIXpaIxghem4jGSJ8aSMaInlWIxsha0MjHBpyLyMdDn4cIx4AggkkEwAuCCQUCoIbJBURey8kFhx/QyQXIohWJBgiiGokGSKIbiQaInlbJBshQkgkHBxcNCQdEUshJB4AQQ4lEwAABCUUBEIYJRUPbislFhx/PyUXIohSJRgjh2YlGSJ5dCUaImtgJRsiH00lHB8iOiUdFSgnJR4JKRQmFAItFCYVDnonJhYcfzsmFyKITyYYJIZiJhkifnYmGiI7ZiYbIiBTJhwhIEAmHRgpLCYeDCYZJh8AAAYnFAJ7ECcVDn4kJxYcjjcnFyKISycYJYVOJxkjh1knGiJqZycbIjlYJxwhIEUnHRs1MiceD0EfJx8ARgsoFAB9DCgVDn4gKBYali0oFyCZMygYJYU9KBkkh0soGiKIWigbIi5eKBwiLUsoHR5BNygeE0wkKB8IYBEpFAAABykVC0sYKRYRaRkpFxafISkYH4suKRklhT4pGiOHUCkbIjJiKRwiH1ApHSAwPSkeFkkqKR8KZBYpIAAAAyoVAF8FKhYAXwYqFwxTEioYGEcjKhkiHzUqGiMeSCobIh9bKhwiH1YqHSE1QioeGVUvKh8OYBwqIACFCSsVAAAMKxYAAAErFwBfCSsYEz8cKxkeMC4rGiIvQCsbIhNSKxwiH1srHSFNSCseHGE1Kx8RbCErIACMDiwVAAABLBYAAAEsFwAACCwYDVcULBkaVCYsGiE+OCwbIT5KLBwiJF0sHSFeTSweHW86LB8UeCcsIAl4FC0WAAABLRcAAAEtGABuCy0ZFFoeLRoeUDAtGx5QQi0cIUxULR0hTVMtHh5uQC0fF3UtLSAMgBktIQAABi4WAAABLhcAAAEuGABuAy4ZD2QWLhobYiguGx1ROi4cHiNMLh0hTVguHiFNRS4fG3EyLiAPdR8uIQAjDC8XAAABLxgAAAIvGQB9DS8aFmcgLxsdYDIvHB4jRC8dISBWLx4hR0svHx0zOC8gEx8kLyEIGxEwFwAAATAYAAABMBkAfQUwGhB3GDAbHGEqMBweUDwwHSGJTjAeIohQMB8gfz0wIBcqKjAhCigXMCIAAAMxGAAAATEZAAAEMRoKcw8xGxdnIjEcHlEzMR0hmEQxHiKXVTEfIZhCMSAaci8xIQ5+HDEiAIwIMhgAAAEyGQAAATIaAG4GMhsPbhcyHBxhKTIdIZg6Mh4il0syHyGYRzIgHH80MiEQiyAyIgCbDTMZAAABMxoAAAMzGwBQDTMcFTsfMx0emzAzHiGYQTMfIZhMMyAcfzgzIROIJTMiCJMRNBkAAAE0GgAAATQbAE8DNBwOQhU0HRqfJjQeHps4NB8ebko0IBxwPTQhFYQpNCIKkRY0IwAAAjUaAAABNRsAAAE1HABBCzUdFCkdNR4dWi81Hx1uQTUgHHVBNSEYdC41Ig1/GjUjAIwHNhoAAAE2GwAAATYcACMDNh0OfRU2HhojJzYfHkg5NiAdfEY2IRpyMjYiEHwfNiMAggs3GwAAATccAAABNx0AjAw3HhRsHjcfIGkwNyAeI0I3IRwWNzciEiYjNyMHSRA4GwAAATgcAAABOB0AfQM4Hg6GFTgfG5MoOCAhazo4IR1ROzgiFSwoOCMJVhQ5HAAAATkdAAACOR4AqA05HxWVHzkgIYkxOSEebkA5IhdILDkjDFMZOSQAAAU6HAAAATodAAABOh4AqAQ6Hw+dFjogG48oOiEgcDo6IhpFMTojD18dOiQAcQo7HQAAATseAAACOx8Ang47IBZ2IDshIWMyOyIcQDU7IxFOIjskAD4OPB0AAAE8HgAAATwfAG4FPCAPbhc8IRxNKTwiGxc4PCMTHyY8JAgbEj0eAAABPR8AAAM9IAtUET0hFislPSITLiQ9Iw8yIT0kCW8XPSUAAAM+HgAACj4fAG4DPiAMMhQ+IQooFT4iCDkRPiMApQ0+JAAACT4lAAAFPx8AAAk/IAAABQ=='
// 441-1、447-0、448-1、449-1と06OC95980D。東の階段脇まで。個々の小枝と草姿は描画近似。
const east=[[9.68,-1.08],[10.29,-1.094],[10.79,-0.92],[11.09,-0.6],[11.49,-0.31],[11.72,0.025],[12.04,0.52],[12.16,1.04],[12.39,1.51],[12.6,2.04],[12.63,2.56],[12.72,3.29],[12.94,3.97],[13.32,4.88],[13.38,5.46],[13.28,6.17],[13.06,6.94],[12.89,7.85],[12.79,8.71],[12.82,9.88],[12.71,10.52],[12.43,10.94],[12.01,11.13],[11.27,11.18],[10.81,10.99],[10.49,10.49],[10.52,9.6],[10.58,8.32],[10.56,6.71],[10.49,4.7],[10.54,3.48],[10.69,2.92],[10.59,1.31],[10.4,0.6],[9.76,0.39]]
const sideBed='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'
const oldRoots=[[-44.881,8.632,.136],[-43.281,8.622,.158],[-40.179,8.903,.109],[-41.776,9.413,.084],[-36.872,9.983,.176]]
oldRoots.push([-34.66,12.069,.17],[-33.658,12.363,.226],[-34.452,13.268,.188],[-33.449,13.862,.178])
const tx=-38.3174,tz=9.9797

export function alignSchool(trees){
 const t=trees[4956]
 if(t?.[0]===-34.452&&t[1]===13.268){
  // 約5.1mまでの反射帯。側方に広がる葉を含めて一つの樹冠として扱う。
  t.splice(2,12,4.86,.079,.020,.139,1.454,1.463,1.312,1.199,1.066,1.268,1.439,1.491)
 }
 const q=trees[4945]
 if(q?.[0]===-36.872&&q[1]===9.983){
  // 上端は屋根と分離した反射の上側。枝の中心を柱から園路側に寄せる。
  q[0]=tx;q[1]=tz;q[2]=4.94;q[3]=.365;q[4]=-.81;q[5]=.145
  q.splice(6,8,1.856,2.018,1.81,2.38,2.196,2.399,2.008,1.735)
 }
}
export function schoolBlocked(x,z){
 if(x< -46.2||x> -32.4||z<7.1||z>23.1)return false
 const a=x+44.925,b=z-8.695,u=c*a+s*b,v=c*b-s*a
 // 既存の黄色い入口標（103群）。縁から歩行半径を確保。
 if(Math.max(Math.abs(u)-.367,0)**2+Math.max(Math.abs(v)-.051,0)**2<.22**2)return true
 return within(u,v,rim)||within(u,v,east)
}
function within(u,v,rim){
 let inside=false
 for(let i=0,j=rim.length-1;i<rim.length;j=i++){
  const [x1,z1]=rim[i],[x2,z2]=rim[j]
  if((z1>v)!==(z2>v)&&u<x1+(x2-x1)*(v-z1)/(z2-z1))inside=!inside
 }
 return inside
}
function shade(x,z){
 let k=0
 for(const [a,b,d]of oldRoots){
  const r=(a-x)**2+(b-z)**2
  if(r<.82)k=Math.max(k,Math.round(255*Math.exp(-r/(.047+.78*d*d))))
 }
 return k
}
function supplement(base,patch,fn,ground,low){
 const prev=fn(base,ground),out=[]
 for(let j=0;j<prev.length;j+=9){
  const x=prev[j],z=prev[j+2]
  const a=x+44.925,b=z-8.695,u=c*a+s*b,v=c*b-s*a
  if(u> -1.09&&u<9.79&&v> -2.32&&v<.74)continue
  if(u>=9.68&&u<13.4&&v> -1.1&&v<11.2&&within(u,v,east))continue
  for(let i=0;i<9;i++)out.push(prev[j+i])
 }
 for(let j=0;j<patch.length;j+=5){
  const x=patch[j]*.2,z=patch[j+1]*.2,h=patch[j+3]*.01
  if(h<.038)continue
  const u=c*(x+44.925)+s*(z-8.695),v=c*(z-8.695)-s*(x+44.925)
  // 木製表示の前の低い地被。短い葉は下草層に限る。
  if(u>11.74&&v>8.57&&v<10.93&&h<.16&&!low)continue
  let seed=(patch[j]*16381+patch[j+1]*10133)>>>0
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const margin=Math.min(patch[j+4]*.01-.03,Math.hypot(x-tx,z-tz)-.12,Math.hypot(x+34.452,z-13.268)-.128)
  if(margin<.066||rand()>(low?.86:h<.37?.58:.55))continue
  const bush=!low&&h>.39&&margin>.17&&rand()<(u>9.68?.28:u>3.88&&u<5.68?.18:.77)
  const width=Math.min(margin*.90,low?.123+.12*rand():bush?.29+.227*rand():.171+.237*rand())
  const height=Math.min(h*(.76+.24*rand()),width*(low?1.55:bush?3.89:2.71))
  const turn=rand()*Math.PI*2
  const dx=low?Math.sin(turn)*.02:0,dz=low?Math.cos(turn)*.02:0
  out.push(x+dx,ground(x+dx,z+dz)-.009,z+dz,width,height+.009,turn,(u>9.68?1.14:1.02)+.283*rand(),(u>9.68?1.08:.89)+.25*rand(),low?2:+bush)
 }
 return new Float32Array(out)
}
export function schoolBed(cells,key){
 const q=Uint8Array.from(atob(bed)+atob(sideBed),x=>x.charCodeAt(0))
 const sets=new Map()
 for(let i=0;i<q.length;i+=5){
  const a=q[i]-240,b=q[i+1]+20
  const t=cells.get(key(Math.floor(a/40),Math.floor(b/40)))
  if(!t?.interior||t.shadowOnly)continue
  let info=sets.get(t)
  if(!info){
   // 用地外の乱数列を変えない。元の植生生成関数は修正前の高さ・根の陰影で評価する。
   const base={x:t.x,z:t.z,interior:t.interior.slice(),data:t.data.slice(),contact:t.contact.slice()}
   for(let k=0;k<1600;k++){
    const x=t.x+k%40*.2,z=t.z+Math.floor(k/40)*.2
    if(x< -46||x> -32.4||z<7.7||z>14.9)continue
    if((x-tx)**2+(z-tz)**2<.81)base.contact[k]=0
    base.contact[k]=Math.max(base.contact[k],shade(x,z))
   }
   info={base,patch:[]};sets.set(t,info)
   const patch=info.patch
   t.school=(fn,ground,low)=>supplement(base,patch,fn,ground,low)
  }
  const k=a-5*t.x+40*(b-5*t.z)
  const height=q[i+2],top=q[i+3],clear=q[i+4]
  t.data.set([clear?255:0,top,height,clear],4*k)
  t.interior[k]=clear>=15?1:0
  info.patch.push(a,b,height,top,clear)
 }
}

// 440-4と441-2で確認できる石帯。点群で草・園路を外した区間だけを立体化。
// 通路側の法線に沿う2層の見え方を近似。個々の石の個数、割れ目、埋設深さは未確定。
// Mori-77/84 の倒木前。06OC95884C の明度変化と15cmの段差が連続する区間のみ。
// 線は2列の境、+X・+Z側が園路。石の割り付け・色・欠け方は実写に基づく近似。
function moriInsideStones(p,rgb,ix){
 const line=[[-40.29,-2.60],[-40.34,-2.40],[-40.46,-2.20],[-40.58,-2],[-40.7,-1.8],
  [-40.81,-1.6],[-40.94,-1.4],[-41.06,-1.2],[-41.15,-1],[-41.23,-.8],
  [-41.29,-.6],[-41.36,-.4],[-41.46,-.2],[-41.55,0],[-41.65,.2],[-41.72,.4],[-41.78,.6]]
 let state=95884
 const next=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const arc=[0]
 for(let i=1;i<line.length;i++)arc[i]=arc[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])
 for(let row=0;row<2;row++){
  const end=arc[arc.length-1]-(row?.03:0)
  for(let start=row?.063:0,k=1;start<end;){
   const w=end-start<.31?end-start:.157+.108*next(),s=start+w*.5
   start+=w
   while(k<arc.length-1&&arc[k]<s)k++
   const [x,z]=line[k-1],[x1,z1]=line[k],l=arc[k]-arc[k-1]
   const tx=(x1-x)/l,tz=(z1-z)/l,a=s-arc[k-1]
   const b=(row?-.082:.074)+.027*(next()-.5)
   const root=p.length/3,spin=next()*.83,thick=.076+.024*next()
   const top=(row?.126:.058)+.049*next(),color=.43+.24*next()
   const tilt=(next()-.5)*.048
   // 平らな底は園路下に埋める。肩と頂の輪の大きさを分け、通路へ低く傾ける。
   for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const phi=spin+i*(2*Math.PI/7)+.14*next()
    const r=(j===0?.82:j===1?1:.58+.21*next())*(.9+.17*next())
    const u=.555*w*r*Math.cos(phi),v=thick*r*Math.sin(phi)
    const y=j===0?-.018:top*(j===1?.48+.13*next():.92+.08*next())+tilt*u/w-.16*v
    p.push(x+tx*(a+u)+tz*(b+v),y,z+tz*(a+u)-tx*(b+v))
    const q=color*(j===0?.43:j===1?.82:1)
    rgb.push(.985*q,q,1.035*q)
    const m=root+j*7+i,n=root+j*7+(i+1)%7
    if(j)ix.push(m-7,n-7,m,n-7,n,m)
    if(j===2&&i>0&&i<6)ix.push(root+14,m,n)
   }
  }
 }
}

export function schoolStones(T,scene,light){
 const p=[],rgb=[],ix=[]
 let seed=95980
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let row=0;row<2;row++){
  let a=row?5.43:5.34
  while(a<9.13){
   const width=Math.min(9.19-a,.132+.101*rand())
   const u=a+width*.5
   a+=width
   let j=8
   while(rim[j+1][0]<u)j++
   const [l,q]=rim[j],[r,h]=rim[j+1],slope=(h-q)/(r-l)
   const v=q+slope*(u-l)+(row?.248:.118)+.02*(rand()-.5)
   const rx=width*.534,rz=(row?.09:.075)+.023*rand()
   const top=(row?.087:.052)+.064*rand(),tone=.372+.374*rand(),phase=.9*rand()
   const root=p.length/3
   for(let n=0;n<3;n++)for(let i=0;i<6;i++){
    const w=i*Math.PI/3+phase+rand()*.16
    const scale=(n===0?.76:n===1?1:.52+.23*rand())*(.842+.241*rand())
    const dl=Math.cos(w)*rx*scale,dv=Math.sin(w)*rz*scale
    const U=u+dl-slope*dv,V=v+dv+slope*dl
    const Y=n===0?-.022:top*(n===1?.40+.153*rand():.866+.134*rand())
    p.push(-44.925+c*U-s*V,Y,8.695+s*U+c*V)
    const m=tone*(n===0?.28:n===1?.71:1)
    rgb.push(1.031*m,1.008*m,.989*m)
    const a=root+n*6+i,b=root+n*6+(i+1)%6
    if(n)ix.push(a-6,a,b-6,b-6,a,b)
    if(n===2&&i>0&&i<5)ix.push(root+12,b,a)
   }
  }
 }
 moriInsideStones(p,rgb,ix)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(ix)
 const mesh=new T.Mesh(g,light.material(5,null,[1,1,1],true))
 mesh.name='記憶の庭・北の植え込みの縁石'
 scene.add(mesh)
}
