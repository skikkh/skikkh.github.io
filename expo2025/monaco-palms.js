// C10 モナコ館西。06OC95880Dの反射と会期の外観1、2。座標はm、葉の分岐はcm。
// 支柱・ヤシ・植え込みを分離。羽片の数、葉痕と陰影は描画近似。
import * as T from './lib/three.module.min.js'
const stems=[[[22.6791,-0.04,-274.1507,0.2572,9.08],[22.6791,0.775,-274.1507,0.2572],[22.6863,1.375,-274.1273,0.2397],[22.7122,1.975,-274.1054,0.2493],[22.707,2.575,-274.0929,0.2587],[22.7402,3.175,-274.1024,0.2593],[22.7445,3.775,-274.1225,0.2826],[22.7794,4.375,-274.1166,0.2537],[22.8004,4.975,-274.1475,0.2337],[22.81,5.575,-274.14,0.254]],[[23.344,-0.04,-269.8342,0.2441,8.2],[23.344,0.775,-269.8342,0.2441],[23.3655,1.375,-269.8311,0.22],[23.4046,1.975,-269.8024,0.2544],[23.4288,2.575,-269.855,0.3123],[23.4348,3.175,-269.8678,0.324],[23.4344,3.775,-269.8404,0.294],[23.4703,4.375,-269.78,0.2297],[23.4332,4.975,-269.78,0.2221],[23.43,5.135,-269.78,0.24]]]
const ribs=[[[[40,582,-25,11,13],[62,596,-36,18,18],[80,613,-45,27,21],[92,643,-49,33,25],[99,678,-48,29,25],[109,706,-52,27,24],[126,726,-64,17,23],[147,741,-80,20,24],[169,753,-98,22,25],[191,765,-112,24,25],[209,781,-122,24,23],[223,799,-128,30,18]],[[54,577,-9,11,11],[76,592,-13,18,23],[97,609,-19,23,26],[117,628,-21,29,30],[139,646,-24,36,33],[164,659,-32,29,25],[194,662,-40,29,21],[222,669,-44,29,24],[249,675,-45,27,21],[275,685,-42,31,22],[297,692,-43,20,21]],[[16,581,-37,9,8],[24,594,-56,15,10],[36,610,-75,29,16],[42,638,-87,33,20],[44,670,-97,26,24],[47,691,-115,25,28],[55,705,-140,26,26],[65,718,-164,28,28],[74,734,-184,29,29],[81,754,-201,30,26],[86,778,-216,28,29],[92,794,-234,24,33]],[[41,570,29,11,14],[64,565,45,18,18],[85,571,60,25,24],[100,605,74,29,28],[112,632,84,33,27],[129,654,94,30,30],[152,671,103,29,29],[175,681,116,28,30],[197,690,132,29,32],[215,701,149,31,34],[227,714,161,29,33]],[[58,576,6,8,18],[80,588,9,11,20],[103,610,12,14,35],[115,642,19,22,33],[125,666,27,30,28],[143,688,37,31,31],[167,704,45,30,29],[195,714,51,29,26],[230,714,56,33,26],[256,720,58,31,32],[272,735,60,29,33]],[[52,555,38,17,14],[73,556,55,20,20],[95,567,71,28,28],[114,583,88,35,29],[136,587,105,32,32],[160,586,120,31,33],[185,584,136,31,37],[211,578,149,28,29],[234,565,164,27,26],[254,554,178,20,14]],[[-16,569,-40,11,12],[-25,578,-59,16,16],[-36,588,-81,20,20],[-47,598,-105,26,25],[-56,604,-130,28,31],[-67,605,-157,28,28],[-76,602,-186,27,27],[-86,596,-214,27,30],[-98,588,-240,28,30],[-107,585,-260,25,30]],[[-29,572,34,12,9],[-44,584,51,18,17],[-60,602,68,19,18],[-73,619,85,23,22],[-88,630,105,24,22],[-101,649,124,24,15],[-115,659,146,21,15],[-131,667,168,27,11],[-150,675,189,18,10],[-168,680,211,9,8],[-184,688,228,8,7]],[[1,595,-46,9,11],[-1,610,-72,9,14],[0,637,-89,18,12],[10,667,-93,23,13],[15,702,-92,15,15],[11,737,-82,15,16],[7,767,-90,14,22],[5,790,-104,13,17],[5,815,-120,13,17],[4,838,-136,22,18],[4,858,-156,23,18],[6,875,-168,18,16]],[[32,574,-36,11,11],[47,585,-54,16,20],[62,599,-71,21,21],[77,614,-87,28,23],[97,629,-103,31,26],[117,633,-124,30,29],[134,634,-151,24,32],[150,634,-174,26,24],[167,638,-189,27,22]],[[55,554,10,12,12],[80,555,14,16,18],[109,555,17,28,31],[135,551,20,30,32],[162,541,24,35,26],[188,527,33,22,24],[212,508,40,25,22],[235,487,43,26,25],[254,474,45,24,25]],[[-48,577,-4,15,12],[-70,591,-6,16,15],[-92,606,-10,21,19],[-114,623,-15,26,24],[-136,639,-18,26,23],[-164,649,-17,27,23],[-188,660,-16,25,23],[-212,677,-17,18,23],[-229,695,-18,17,23]],[[-40,576,15,11,10],[-60,589,22,14,14],[-81,604,30,20,21],[-103,618,43,22,32],[-128,626,53,23,29],[-156,627,62,28,22],[-186,625,69,30,22],[-215,623,76,20,19],[-237,623,83,17,20]],[[55,600,-6,6,6],[71,617,-11,11,10],[91,639,-7,17,17],[108,661,3,25,15],[116,689,5,27,15],[101,738,-1,24,20],[96,770,-5,18,15],[96,797,-6,15,17],[106,824,-7,13,17],[128,847,-6,15,15],[143,862,-6,16,15]],[[19,559,-45,13,14],[27,563,-68,18,17],[38,568,-92,22,23],[47,569,-118,24,31],[57,559,-144,32,28],[73,545,-169,25,20],[84,529,-194,25,25],[89,510,-218,22,21],[95,496,-237,15,17]],[[-43,572,-31,16,12],[-64,581,-48,21,16],[-83,590,-63,25,20],[-102,599,-80,30,23],[-127,604,-94,31,28],[-158,597,-106,31,33],[-183,586,-121,27,32],[-200,584,-133,28,20]],[[-8,569,47,13,10],[-13,578,71,15,16],[-15,588,95,19,21],[-16,599,121,21,25],[-18,607,148,23,23],[-21,618,173,34,24],[-31,625,199,34,25],[-40,631,219,24,27]],[[-38,595,30,7,10],[-54,611,48,14,16],[-53,643,56,14,29],[-38,680,41,12,3],[-48,761,40,13,7],[-57,774,51,14,9],[-73,795,64,16,14],[-88,816,74,13,16],[-116,833,94,14,15],[-129,845,104,12,14]],[[-26,581,-48,14,13],[-35,593,-68,22,16],[-45,607,-91,30,19],[-49,631,-108,34,19],[-57,659,-121,24,24],[-66,684,-132,22,24],[-78,708,-144,25,23],[-95,724,-164,23,24],[-109,731,-180,22,20]],[[51,556,-9,12,9],[78,558,-12,18,20],[105,560,-16,26,26],[131,557,-24,30,32],[157,547,-32,32,38],[184,529,-39,31,28],[206,502,-41,30,23],[224,490,-42,22,19]],[[-68,619,-5,15,11],[-74,637,-7,18,5],[-88,672,-10,22,11],[-82,709,-14,20,15],[-91,733,-14,16,16],[-80,766,-10,12,14],[-75,804,-8,8,14],[-88,826,-7,10,12],[-117,848,-6,18,15],[-129,861,-8,20,12]],[[-51,588,-11,12,12],[-70,600,-16,17,19],[-89,618,-21,22,26],[-89,662,-21,27,16],[-86,697,-24,32,19],[-101,722,-28,22,20],[-126,739,-33,26,21],[-155,751,-40,25,22],[-178,757,-45,17,16]],[[82,655,5,7,11],[90,670,14,14,22],[107,688,14,16,16],[115,721,11,14,25],[93,767,9,13,6],[80,799,14,13,10],[78,827,15,11,9],[74,855,14,14,9],[75,883,14,11,8],[76,908,16,7,8]],[[-22,584,52,12,12],[-29,602,74,17,18],[-35,625,89,25,24],[-39,647,102,27,31],[-45,674,118,28,35],[-55,693,137,34,34],[-65,704,163,27,34],[-75,711,181,26,25]],[[15,576,61,12,14],[23,583,85,16,21],[31,597,108,18,28],[43,608,130,22,29],[50,630,141,16,13],[36,707,136,19,10],[37,713,174,11,8],[42,717,200,9,9],[47,733,213,8,4]]],[[[-32,542,7,7,5],[-46,561,11,10,9],[-60,582,12,17,10],[-70,613,10,22,9],[-70,646,7,26,7],[-77,675,10,13,12],[-99,697,17,14,15],[-130,710,29,13,16],[-163,718,42,18,21],[-195,724,50,26,23],[-211,734,53,27,27]],[[35,543,-3,5,7],[54,559,-6,12,10],[71,581,-8,18,20],[77,612,-9,17,24],[86,642,-10,18,26],[108,664,-15,17,19],[139,672,-18,22,20],[163,686,-21,26,18],[184,703,-21,22,16],[194,732,-19,11,11],[205,755,-16,10,7]],[[-27,540,-21,10,5],[-38,559,-31,13,13],[-50,581,-41,19,14],[-58,605,-50,27,15],[-66,633,-58,24,20],[-85,653,-75,23,25],[-115,659,-97,25,25],[-147,658,-115,25,24],[-170,661,-132,26,28],[-186,669,-141,26,27]],[[-21,546,-30,7,7],[-29,564,-43,13,12],[-38,585,-58,17,19],[-46,606,-70,17,24],[-49,640,-73,19,23],[-47,671,-79,23,21],[-51,698,-92,28,19],[-64,717,-111,17,19],[-83,731,-132,15,25],[-99,745,-154,14,27],[-109,758,-169,12,17]],[[41,558,8,8,7],[57,577,12,11,13],[76,598,18,17,18],[89,624,15,11,22],[85,663,7,7,22],[76,700,8,9,6],[81,726,12,13,10],[104,749,21,10,9],[124,768,33,12,11],[146,785,41,12,11],[159,800,45,11,11]],[[18,553,-41,7,11],[23,575,-53,15,16],[26,600,-62,18,17],[29,632,-66,24,21],[34,661,-71,23,18],[42,683,-89,14,15],[52,700,-114,15,21],[62,715,-141,14,17],[70,723,-170,12,22],[73,740,-183,10,21]],[[17,544,-34,6,8],[21,565,-47,12,11],[26,588,-58,16,16],[29,616,-66,19,19],[35,645,-70,28,22],[40,673,-80,15,17],[50,692,-105,17,19],[63,701,-136,15,20],[82,700,-179,17,22],[96,701,-205,23,27],[104,713,-217,21,23]],[[-38,535,-5,9,10],[-57,550,-9,14,14],[-76,570,-16,17,15],[-93,589,-20,22,20],[-118,606,-23,25,25],[-148,615,-24,23,25],[-178,616,-27,21,22],[-211,615,-28,20,21],[-233,615,-29,15,18]],[[-16,544,28,6,4],[-19,555,30,6,4],[-22,604,32,4,7],[-25,626,40,7,7],[-33,650,56,14,12],[-48,667,78,15,17],[-59,681,103,15,17],[-72,696,127,20,21],[-89,704,154,22,21],[-102,710,172,23,20]],[[32,536,13,6,8],[50,549,17,9,12],[68,569,22,17,21],[88,589,28,23,26],[110,606,35,23,34],[136,615,48,27,27],[164,621,60,26,26],[193,622,70,25,23],[209,631,80,32,33]],[[27,542,-21,8,9],[37,560,-30,11,13],[50,583,-40,20,16],[69,599,-52,24,18],[88,612,-68,27,19],[114,619,-88,21,15],[137,621,-109,16,18],[157,628,-128,14,15],[173,634,-141,14,9]],[[19,558,-32,8,7],[28,579,-42,13,12],[36,601,-51,19,16],[41,629,-58,18,18],[39,660,-61,15,21],[42,689,-67,19,13],[46,714,-71,17,13],[44,747,-68,20,13],[49,775,-76,18,9],[58,800,-89,10,10],[62,817,-98,8,11]],[[29,542,22,4,13],[42,562,30,6,17],[52,587,36,9,26],[63,616,45,11,16],[74,639,56,17,16],[91,655,72,20,17],[106,670,93,20,19],[120,687,112,16,18],[134,703,126,10,12],[144,725,132,7,12]],[[-19,554,29,6,4],[-24,597,33,6,13],[-27,621,40,9,15],[-34,645,50,15,14],[-47,666,69,16,16],[-54,687,77,18,18],[-41,731,58,12,9],[-39,760,57,5,11],[-46,786,72,6,8],[-57,805,94,11,10],[-65,821,107,10,8]],[[-38,564,-16,10,10],[-51,585,-22,13,15],[-65,607,-26,16,16],[-79,629,-34,19,17],[-89,654,-47,22,14],[-90,684,-52,14,14],[-66,735,-36,10,9],[-79,759,-36,8,10],[-100,778,-43,12,12],[-112,794,-49,13,14]],[[15,548,25,6,5],[39,639,53,13,17],[41,664,62,20,19],[48,687,75,12,15],[62,704,100,22,18],[76,716,127,17,14],[92,725,153,13,10],[103,736,171,7,7]],[[-43,512,-2,6,5],[-67,509,-3,16,14],[-94,510,-5,19,21],[-122,508,-7,31,28],[-148,498,-10,27,28],[-175,483,-10,25,27],[-200,463,-12,26,24],[-217,449,-14,27,22]],[[-10,543,-35,7,4],[-12,560,-55,12,16],[-17,576,-74,16,19],[-24,590,-97,21,22],[-31,597,-125,28,28],[-33,605,-152,32,31],[-38,612,-180,37,27],[-43,621,-198,24,33]],[[1,528,59,12,13],[1,534,85,22,18],[3,542,113,30,20],[8,550,138,27,24],[14,556,166,31,21],[16,559,192,30,23],[18,564,223,27,23],[22,553,245,23,22]],[[8,529,57,15,16],[10,536,79,23,18],[12,545,107,31,19],[15,556,131,30,24],[23,572,156,33,31],[26,593,176,35,33],[29,610,198,23,30],[34,619,218,21,22]],[[-35,535,13,9,7],[-56,554,20,16,13],[-76,570,27,19,16],[-98,583,36,21,19],[-127,588,46,15,21],[-157,584,61,14,15],[-184,581,73,17,18],[-202,583,80,17,16]],[[-55,520,-26,13,17],[-75,527,-37,19,19],[-102,531,-51,29,25],[-125,518,-66,34,31],[-150,501,-77,35,27],[-173,485,-89,22,23],[-190,473,-97,26,23]],[[55,532,0,18,12],[80,540,1,18,12],[107,546,3,21,19],[137,544,2,20,20],[167,530,-5,17,17],[197,520,-8,26,21],[216,511,-9,22,23]],[[38,525,43,12,11],[54,530,65,17,20],[71,531,85,25,24],[90,532,106,32,31],[110,526,127,34,36],[128,515,147,40,30],[137,511,158,37,33]],[[-5,553,-41,11,9],[-8,569,-61,11,12],[-12,587,-81,16,24],[-16,599,-105,21,27],[-20,610,-132,27,30],[-24,623,-156,30,26],[-28,638,-176,26,30],[-26,668,-188,19,17],[-17,704,-202,6,9]],[[30,540,-50,11,11],[41,546,-73,24,17],[54,549,-97,27,21],[71,546,-122,27,21],[83,523,-151,18,21],[90,505,-177,15,15],[97,500,-196,23,17]],[[-28,523,48,12,11],[-45,525,70,25,17],[-61,522,92,30,23],[-77,508,114,34,25],[-89,485,136,21,22],[-97,464,159,14,19],[-103,449,175,13,17]]]]
const posts=[[25.3504,-268.4833],[23.1697,-267.5012],[21.247,-268.923],[21.501,-271.3404],[23.7029,-272.2768],[25.6533,-270.8357]]
const original=[[21.675,-276.962,0.203],[21.582,-275.762,0.158],[22.491,-274.267,0.164],[20.992,-274.158,0.119],[21.1,-272.759,0.222],[20.712,-270.856,0.208],[25.612,-270.886,0.136],[23.317,-270.072,0.188],[21.022,-269.258,0.231],[25.326,-268.485,0.119],[20.63,-267.956,0.231],[23.132,-267.571,0.136]]
const limits=[[21.54,-277.97],[21.38,-277.4],[21.36,-276.57],[21.23,-275.7],[21.04,-274.8],[21.02,-274.0],[21.07,-273.42],[21.02,-272.84],[20.99,-272.19],[20.86,-271.42],[20.76,-270.84],[20.74,-270.09],[20.67,-269.3],[20.54,-268.7],[20.46,-267.94],[20.36,-267.25],[20.33,-266.91],[24.68,-266.91],[24.92,-267.25],[25.2,-267.94],[25.38,-268.7],[25.42,-269.3],[25.42,-270.09],[25.43,-270.84],[25.41,-271.42],[25.17,-272.19],[25.01,-272.84],[24.75,-273.42],[24.46,-274.0],[24.08,-274.8],[23.77,-275.7],[23.7,-276.57],[23.42,-277.4],[23.21,-277.97]]
const bed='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'
const site=(x,z)=>x>20&&x<26.5&&z> -278.5&&z< -266.5
function inside(x,z){
 let ok=false
 for(let k=0,i=limits.length-1;k<limits.length;i=k++){
  const [x1,z1]=limits[k],[x2,z2]=limits[i]
  if(z1>z!==z2>z&&x<x1+(x2-x1)*(z-z1)/(z2-z1))ok=!ok
 }
 return ok
}
export function atMonaco(x,z){
 return site(x,z)&&original.some(([a,b])=>x===a&&z===b)
}
export function westBed(x,z){
 if(!site(x,z))return false
 return inside(x,z)||posts.some(([a,b])=>(x-a)**2+(z-b)**2<.293**2)
}
export function monacoPalms(scene,light,trees){
 for(const s of stems){
  const [x,,z,r]=s[0]
  trees.push([x,z,s[0][4],0,0,2*r])
 }
 const color=hex=>new T.Color(hex).convertLinearToSRGB()
 const obj=new T.Group()
 obj.name='モナコ館西・植栽と環状架構'
 obj.position.set(23,0,-272)
 const vec=(x,y,z)=>new T.Vector3(x,y,z)
 function builder(kind,name){
  const P=[],C=[],I=[]
  function mark(p,color,brightness=1){
   const scale=255*brightness
   C.push(Math.min(255,Math.round(color.r*scale)),Math.min(255,Math.round(color.g*scale)),Math.min(255,Math.round(color.b*scale)))
   P.push(p.x-23,p.y,p.z+272)
   return P.length/3-1
  }
  function face(a,b,c){I.push(a,b,c)}
  function quad(a,b,c,d){I.push(a,b,c,a,c,d)}
  function finish(){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
   geo.setAttribute('color',new T.Uint8BufferAttribute(C,3,true))
   geo.setIndex(I)
   geo.computeVertexNormals()
   const n=geo.getAttribute('normal')
   geo.setAttribute('normal',new T.Int8BufferAttribute(Int8Array.from(n.array,v=>Math.round(127*v)),3,true))
   geo.computeBoundingSphere()
   const m=new T.Mesh(geo,light.material(kind,null,[1,1,1],true))
   m.name=name
   obj.add(m)
   return m
  }
  return {mark,face,quad,finish}
 }
 const bar=builder(10,'モナコ館西・ヤシの環と支柱6本'),metal=color(0x262425)
 // 25層全てに続く6本。水盤の環や隣の円筒棟は含めない。
 const circle=(ang,r,y)=>vec(23.4233+r*Math.cos(ang),y,-269.9221+r*Math.sin(ang))
 function ringSection(a,b){
  for(let j=0;j<4;j++)bar.quad(a+j,a+(j+1)%4,b+(j+1)%4,b+j)
 }
 let begin,last
 for(let i=0;i<64;i++){
  const t=i*Math.PI/32,l=bar.mark(circle(t,2.335,5.333),metal,.67)
  bar.mark(circle(t,2.45,5.333),metal,.78)
  bar.mark(circle(t,2.45,5.467),metal)
  bar.mark(circle(t,2.335,5.467),metal)
  if(i)ringSection(last,l)
  else begin=l
  last=l
 }
 ringSection(last,begin)
 for(const [x,z]of posts){
  const t=Math.atan2(z+269.9221,x-23.4233),c=Math.cos(t)*.063,s=Math.sin(t)*.063
  let k
  for(const y of [-.045,5.356]){
   const l=bar.mark(vec(x+c-s,y,z+s+c),metal)
   bar.mark(vec(x-c-s,y,z-s+c),metal)
   bar.mark(vec(x-c+s,y,z-s-c),metal)
   bar.mark(vec(x+c+s,y,z+s-c),metal)
   if(k!==undefined)ringSection(k,l)
   k=l
  }
 }
 bar.finish()
 const wood=builder(12,'モナコ館西・ヤシの幹2本')
 const leaf=builder(12,'モナコ館西・ヤシの羽状葉')
 for(const [tree,profile] of stems.entries()){
  let prev
  const bark=color(0x563c2c),base=color(0x342318)
  for(let k=1;k<profile.length;k++){
   const [x0,y0,z0,r0]=profile[k-1],[x1,y1,z1,r1]=profile[k]
   const n=Math.max(1,Math.round((y1-y0)/.114))
   for(let i=k===1?0:1;i<=n;i++){
    const u=i/n,y=y0+u*(y1-y0),r=r0+u*(r1-r0),x=x0+u*(x1-x0),z=z0+u*(z1-z0)
    let first
    for(let j=0;j<16;j++){
     const a=(j+.5*(i%2))*Math.PI/8,shade=.92+.13*Math.sin(9*a+13*y)
     const radius=r*(1+.04*Math.sin(5*a+9*y))
     const t=wood.mark(vec(x+Math.cos(a)*radius,y,z+Math.sin(a)*radius),y<.27?base:bark,shade)
     if(j===0)first=t
    }
    for(let j=0;j<16&&prev!==undefined;j++){
     const t=(j+1)%16
     wood.quad(prev+j,prev+t,first+t,first+j)
    }
    prev=first
   }
  }
  const [x,y,z]=profile.at(-1)
  for(let j=0;j<16;j++)wood.face(prev+j,prev+(j+1)%16,wood.mark(vec(x,y+.035,z),bark))
  for(const [id,row]of ribs[tree].entries()){
   const [a,,b]=row.at(-1),side=vec(-b,0,a).normalize()
   const start=vec(x,y-.066,z),axis=color(0x62562f)
   let L=leaf.mark(start.clone().addScaledVector(side,-.024),axis),R=leaf.mark(start.clone().addScaledVector(side,.024),axis)
   const tint=color(0x3e562e).multiplyScalar(.76+.154*Math.sin(2.1*id)+.119*(row.at(-1)[1]*.01-y))
   let q=start
   for(let k=0;k<row.length;k++){
    const [u,h,v,l,r]=row[k],p=vec(x+u*.01,h*.01,z+v*.01)
    const d=p.clone().sub(q),portion=(k+1)/row.length,wd=.022-.018*portion
    const A=leaf.mark(p.clone().addScaledVector(side,-wd),axis),B=leaf.mark(p.clone().addScaledVector(side,wd),axis)
    leaf.quad(L,R,B,A);L=A;R=B
    if(k>0)for(const w of [-l,r]){
     if(!w)continue
     for(let n=0;n<4;n++){
      const phase=Math.sin(id*2.76+k*2.13+n*1.66+w*.85)
      const f=n*.25+(n?.038*phase:0),root=q.clone().addScaledVector(d,f)
      const tip=root.clone().addScaledVector(d,Math.min(.89+.244*phase,row.length-k-f)).addScaledVector(side,.0103*w*(1+.124*phase-.47*(k===row.length-1?f:0)))
      tip.y-=(.0035+.0011*phase)*Math.abs(w)
      const brightness=.59+.54*portion+.11*Math.sin(id+8*k+n*5)
      const mid=root.clone().lerp(tip,.5);mid.y+=.0014*Math.abs(w)
      const h1=leaf.mark(root,tint,brightness*.83),h2=leaf.mark(root.clone().addScaledVector(d,Math.min(.22+.018*phase,1-f)),tint,brightness*.70)
      const m1=leaf.mark(mid,tint,brightness),m2=leaf.mark(mid.clone().addScaledVector(d,.17+.032*phase),tint,brightness*1.08)
      leaf.quad(h1,h2,m2,m1);leaf.face(m1,m2,leaf.mark(tip,tint,brightness*1.15))
     }
    }
    q=p
   }
  }
 }
 wood.finish()
 leaf.finish()
 scene.add(obj)
}

// 既設20cm格子の内側を修正。元の株の乱数列と他区画での陰影を保持する。
const small=[[3012,23.478,-276.473,4.14,-0.229,-0.347,0.203,0.768,0.804,0.709,0.842,0.65,0.61,0.652,0.684],[3020,24.3,-272.778,3.68,0.245,0.07,0.213,0.74,0.741,0.679,1.009,1.009,0.647,0.896,0.829]]
export function sizeMonaco(trees){
 for(const [id,x,z,h,dx,dz,d,...radius] of small){
  const s=trees[id]
  if(s?.[0]===x&&s[1]===z)s.splice(2,12,h,dx,dz,d,...radius)
 }
}
function restore(planting,x,z){
 let q=0
 for(const [u,v,d]of planting){
  const l=(x-u)**2+(z-v)**2
  if(l<.8)q=Math.max(q,Math.round(255*Math.exp(-l/(.047+.78*d*d))))
 }
 return q
}
function supplement(base,patch,fn,ground,low){
 const prev=fn(base,ground),rows=[]
 for(let j=0;j<prev.length;j+=9){
  const x=prev[j],z=prev[j+2]
  if(site(x,z)&&inside(x,z))continue
  for(let i=0;i<9;i++)rows.push(prev[j+i])
 }
 for(let j=0;j<patch.length;j+=4){
  const x=patch[j],z=patch[j+1],dense=patch[j+2],clear=patch[j+3]
  if(!dense||clear<.068)continue
  let state=Math.floor(x*5+.5)*173753+Math.floor(z*5+.5)*1907
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  const shrub=!low&&dense>.515
  if(rand()>(low?.66:shrub?.463:.36))continue
  const width=Math.min(clear*.87,low?.093+.055*rand():shrub?.373+.162*rand():.164+.105*rand())
  const height=Math.min(dense*(.84+.16*rand()),width*(low?1.36:shrub?4.62:2.03))
  const hue=.86+.28*rand()
  rows.push(x,ground(x,z)-.01,z,width,height+.01,rand()*Math.PI*2,.76+.29*rand(),hue,low?2:+shrub)
 }
 return new Float32Array(rows)
}
export function monacoSoil(cells,key){
 const rows=atob(bed)
 for(let j=0;j<rows.length;j+=4){
  const u=rows.charCodeAt(j)+100,v=rows.charCodeAt(j+1)-1400
  const x=u*.2,z=v*.2
  const t=cells.get(key(Math.floor(u/40),Math.floor(v/40)))
  if(!t?.interior||t.shadowOnly)continue
  if(!t.monaco){
   const base={x:t.x,z:t.z,data:t.data.slice(),interior:t.interior.slice(),contact:t.contact.slice()}
   for(let i=0;i<1600;i++){
    const a=t.x+(i%40)*.2,c=t.z+Math.floor(i/40)*.2
    if(a<19.6||a>26.7||c< -278.4||c> -266.2)continue
    for(const s of stems)if(Math.hypot(a-s[0][0],c-s[0][2])<.9)base.contact[i]=0
    base.contact[i]=Math.max(base.contact[i],restore(original,a,c))
   }
   const patch=[]
   t.monaco=(fn,ground,low)=>supplement(base,patch,fn,ground,low)
   t.monaco.rows=patch
  }
  const k=u-t.x*5+40*(v-t.z*5)
  let h=rows.charCodeAt(j+2),free=rows.charCodeAt(j+3)*.01
  for(const [a,c]of posts)free=Math.min(free,Math.hypot(x-a,z-c)-.108)
  for(const s of stems)free=Math.min(free,Math.hypot(x-s[0][0],z-s[0][2])-s[0][3]-.023)
  for(const [,a,c,,, ,d]of small)free=Math.min(free,Math.hypot(x-a,z-c)-d*.5)
  t.data[4*k]=255
  t.data[4*k+1]=h
  t.data[4*k+3]=Math.max(0,Math.round(free*100))
  t.interior[k]=+(free>=.143)
  t.monaco.rows.push(x,z,h*.01,free)
 }
}
