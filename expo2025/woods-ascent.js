// 静けさの森東。Mori-07/55、06OC95883Eの手すりと舗装の折れ。
// 奥の平場は高さを近似し、周囲の既存地盤には端で戻す。
export const waterLevel=.45
const c=Math.cos(51.65*Math.PI/180),s=-Math.sin(51.65*Math.PI/180)
const left=-2.056,right=.026,start=-3.56,end=1.91
const rise=u=>.006+(waterLevel-.006)*Math.max(0,Math.min(1,(u-start)/(end-start)))
function spot(u,v,h=0){return [81.6+c*u-s*v,rise(u)+h,-104.3+s*u+c*v]}
const flat=(x,z)=>[x,waterLevel,z],low=(x,z)=>[x,-.004,z]
const nearLeft=spot(start,left),nearRight=spot(start,right)
const farLeft=spot(end,left),farRight=spot(end,right)
const walk=0x918889,loam=0x8e7754
const field=[]
function face(a,b,d,rgb=walk){
 const [x,y,z]=a,e=b[0]-x,f=b[2]-z,g=d[0]-x,h=d[2]-z,k=e*h-g*f
 if(Math.abs(k)<.000001)throw Error('森東の斜路の座標')
 field.push([k<0?[a,b,d]:[a,d,b],rgb,x,y,z,h/k,-g/k,-f/k,e/k,b[1]-y,d[1]-y])
}
function quad(a,b,d,e,rgb){face(a,b,d,rgb);face(a,d,e,rgb)}
quad(nearLeft,nearRight,farRight,farLeft)
const fore=[farLeft,farRight,flat(83.62,-105.018),flat(84.76,-104.4),
 flat(91.04,-103.91),flat(91.35,-105.76),flat(91.24,-108.907),
 flat(88.47,-109.57),flat(83.36,-109.8),flat(81.32,-108.66)]
const rim=[low(79.73,-107.4),low(81.07,-101.94),low(84.01,-100.66),low(85.12,-99.86),
 low(92.96,-101.6),low(93.16,-105.46),low(93.31,-110.66),
 low(89.31,-112.8),low(82.63,-113.4),low(79.86,-110.81)]
const center=flat(85.38,-107.3)
for(let j=0;j<fore.length;j++){
 const k=(j+1)%fore.length
 face(center,fore[j],fore[k])
 if(j)quad(fore[j],fore[k],rim[k],rim[j],j<5||j===9?loam:walk)
}
face(nearLeft,farLeft,rim[0],loam)
face(nearRight,farRight,rim[1],loam)
// 形状を描く三角形から歩行高を計算。元の地形に重なる裾では高い方を残す。
export function forestSlope(x,z){
 let best=0
 for(let i=0;i<field.length;i++){
   const r=field[i],a=x-r[2],b=z-r[4],p=a*r[5]+b*r[6],q=a*r[7]+b*r[8]
   if(p>=-1e-6&&q>=-1e-6&&p+q<=1.000001)best=Math.max(best,r[3]+p*r[9]+q*r[10])
 }
 return best
}
export function registerRails(register){
 for(const v of [left,right]){
   const [x,,z]=spot(-.37,v)
   register(x,z,3.54,[c,s,3.216,.032])
 }
}
// Mori-07の手すりに沿う草丈。苗の個体数は見付けと生育幅から近似する。
// 斜路側へ張り出す既設の株だけを避け、歩道と給水器の下を空ける。
export function railPlanting(t,rows,ground,low=false){
 if(t.x<72||t.x>80||t.z< -112||t.z> -96)return rows
 const next=[]
 for(let i=0;i<rows.length;i+=9){
   const x=rows[i]-81.6,z=rows[i+2]+104.3,u=c*x+s*z,v=c*z-s*x
   if(u> -3.78&&u<2.86&&v>left-.11&&v<right+.11)continue
   if(u> -3.82&&u<2.46&&v>left-1.2&&v<right+1.2){
     const width=Math.min(rows[i+3],Math.max(.024,Math.max(left-v,v-right)-.043))
     next.push(rows[i],ground(x+81.6,z-104.3)-.009,rows[i+2],width,Math.min(rows[i+4],2.2*width),rows[i+5],rows[i+6],rows[i+7],rows[i+8])
   }else for(let j=0;j<9;j++)next.push(rows[i+j])
 }
 if(low)return new Float32Array(next)
 let k=25719
 function random(){k=Math.imul(k,1664525)+1013904223|0;return (k>>>0)/4294967296}
 const heights=[[.62,.58,.58,.53,.59,.42,.34,.32,.34,.33,.27,.26],[.57,.54,.43,.47,.46,.44,.48,.42,.33,.31]]
 for(let side=0;side<2;side++)for(let i=0;i<heights[side].length;i++){
   for(let j=0;j<6;j++){
     const u=-3.56+(i+(j%3+random()*.84)/3)*.48
     const gap=.21+.21*(j>=3)+random()*.12
     const [x,,z]=spot(u,side?right+gap:left-gap)
     const width=Math.min(gap-.034,.18+random()*.19),height=heights[side][i]*(.69+.38*random())
     const angle=random()*Math.PI*2,tone=.7+random()*.25,hue=.96+random()*.22
     if(x<t.x||x>=t.x+8||z<t.z||z>=t.z+8)continue
     const y=ground(x,z)
     next.push(x,y-.009,z,width,height+Math.min(.14,Math.max(0,rise(u)-y)),angle,tone,hue,0)
   }
 }
 return new Float32Array(next)
}
export function eastLanding(T,scene,light,soil,metal,form){
 const finish=light.material(5,null,[1,1,1],true)
 const anchor='float lambert=sat(dot(n,sun));'
 finish.fragmentShader=finish.fragmentShader.replace(anchor,`
    vec3 quartz=texture2D(grain,P.xz*.79).rgb;
    vec3 sand=texture2D(grain,P.zx*3.12).rgb;
    float grainWeight=1.-smoothstep(.004,.026,max(fwidth(P.x),fwidth(P.z)));
    vec2 grainPos=floor(P.xz*169.);
    float fleck=fract(52.982*fract(dot(grainPos,vec2(.06711,.00584))));
    base*=.58+.42*quartz.g+.37*sand.r+.36*(fleck-.5)*grainWeight;
    n=normalize(n+vec3(sand.g-.5,0.,quartz.r-.5)*.18);
    gloss=.035;
 `+anchor)

 const deck=form(),bank=form(),rail=form()
 for(const [triangle,rgb]of field)(rgb===loam?bank:deck).face(triangle,rgb)
 const silver=0x949695,cap=0x8c8e86
 function tube(a,b,r,color,n=8){
   const d=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).normalize()
   const e=new T.Vector3().crossVectors(d,Math.abs(d.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize()
   const h=new T.Vector3().crossVectors(d,e)
   const ring=P=>Array.from({length:n},(_,j)=>{
     const angle=Math.PI*2*j/n
     return new T.Vector3().fromArray(P).addScaledVector(e,r*Math.cos(angle)).addScaledVector(h,r*Math.sin(angle)).toArray()
   })
   const p=ring(a),q=ring(b)
   for(let i=0;i<n;i++){const k=(i+1)%n;rail.face([p[i],p[k],q[k],q[i]],color)}
   rail.face(p.slice().reverse(),cap);rail.face(q,cap)
 }
 for(const v of [left,right]){
   const m=(u,h)=>spot(u,v,h)
   tube(m(-3.565,.814),m(end,.814),.025,silver,12)
   tube(m(end,.814),m(2.784,.814),.025,silver,12)
   for(const u of [-3.18,-2.39,-1.59,-.79,.007,.81,1.602,2.4]){
     tube(m(u,-.015),m(u,.808),.0175,silver)
     tube(m(u,-.004),m(u,.014),.047,cap,10)
     tube(m(u,.014),m(u,.052),.023,0xa9aca6)
   }
 }
 // 公式411-1。給水器の足元を回り、斜路の手すりを避ける細い平行線。
 const line=[[82.02,-107.21],[82.47,-107.14],[83.32,-107.17],[84.03,-107],[84.85,-106.81],[86.42,-106.681],[88.17,-106.54],[89.93,-106.388],[90.54,-106.55]]
 for(const w of [-.113,-.037,.037,.113]){
   for(let j=1;j<line.length;j++){
     const a=line[j-1],b=line[j]
     rail.bar([a[0],waterLevel+.004,a[1]+w],[b[0],waterLevel+.004,b[1]+w],.027,.008,0x776f60)
   }
 }
 const group=new T.Group()
 group.name='静けさの森東・給水器前と手すり'
 for(const [shape,mat] of [[deck,finish],[bank,soil],[rail,metal]])group.add(new T.Mesh(shape.finish(),mat))
 scene.add(group)
 return p=>{group.visible=Math.abs(p.x-85)<130&&Math.abs(p.z+105)<130&&p.y<126}
}
