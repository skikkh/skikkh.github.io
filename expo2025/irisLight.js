// 夜の記録から位置ごとに抽出した明度を使う。消灯区間をまたいで色相を逆回転させない。
const clamp=x=>Math.min(1,Math.max(0,x))
const ramp=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)}
function signal(h,s,p){
  const channel=i=>{
    const w=Math.abs(((h+360+i*120)%360)/60-3)
    return 1.47*Math.pow(1-clamp(s)*(1-clamp(w-1)),1.48)
  }
  return [channel(0),channel(2),channel(1),p]
}
const mix=(a,b,u)=>a.map((v,i)=>v*(1-u)+b[i]*u)
function sample(series,sec){
  let lo=0,hi=series.length-1
  while(hi-lo>1){
    const m=(hi+lo)>>1
    if(series[m][0]<=sec)lo=m
    else hi=m
  }
  return mix(series[lo][1],series[hi][1],ramp(series[lo][0],series[hi][0],sec))
}
// 昼の近接映像。撮影範囲外の灯具は、同じ画角で確認できた隣の灯具を参考に補う。
const daytime=[
  [[0,21,.91,.58],[4.63,29,.97,.77],[6.6,9,.71,.58],[9.24,347,.71,.4],[11.36,267,.46,.24],[13.67,260,.17,.103],[15.1,253,.09,.089],[19,324,.83,.47],[21,339,.986,.68],[26,346,.936,.6],[27.2,342,.898,.4],[30.8,209,.96,.41],[35.1,215,.928,.55],[37.2,284,.67,.063],[39,314,.98,.4],[43,334,.93,.49],[44,337,.93,.44]],
  [[0,352,.916,.427],[5,341,.97,.44],[8.7,295,.79,.37],[11.07,341,.68,.43],[14.1,243,.51,.14],[17.4,230,.71,.2],[21.9,330,.87,.42],[26.24,306,.78,.5],[30,216,.78,.43],[34.72,215,.72,.68],[39.3,219,.55,.11],[44,340,.84,.4]],
  [[0,350,.96,.44],[4.82,352,.97,.398],[8.8,324,.81,.6],[11,291,.71,.44],[12.57,251,.11,.1],[14.57,233,.08,.098],[18.6,340,.66,.39],[24,335,.83,.54],[28.18,201,.85,.47],[36.4,202,.81,.6],[37.4,238,.62,.136],[42.2,257,.12,.084],[44,306,.7,.45]]
].map(track=>track.map(([t,h,s,b])=>[t,signal(h,s,b)]))
export function scoreLights({frames,led}){
  const tracks=led.map(seq=>seq.map(([h,s,l],i)=>{
    const intensity=ramp(1.1,10.96,l)
    const tint=signal(h*6,.13+.776*Math.min(1,s/6.45),intensity)
    return [frames[i]*.04,tint]
  }))
  // 1 正面大、2 左隅（鏡）、3 左上、4 右隅（鏡）、5 右下、6 左下。
  const index=[0,1,1,3,3,2]
  return function apply(vectors,state){
    const {second,scene}=state
    for(let id=0;id<6;id++){
      if(id===1||id===3){vectors[id].set(0,0,0,0);continue}
      let value
      if(scene===2){
        const track=tracks[index[id]]
        value=sample(track,second)
        if(second>100.52)value=mix(value,track[0][1],ramp(100.52,102,second))
      }else{
        const track=daytime[id===0?0:id===3||id===4?2:1]
        if(scene===0)value=sample(track,second)
        else{
          // 側面の映像では消灯したままのくぼみがある。次の正面への移行は補間。
          const low=signal(233,.73,id===5?0:.052)
          value=mix(track[track.length-1][1],low,ramp(0,1.46,second))
          if(second>98.1)value=mix(value,track[0][1],ramp(98.1,100.8,second))
        }
      }
      vectors[id].set(...value)
    }
  }
}
export const iris=`
uniform vec4 hornSignal[6];
vec3 irisColor(float number){return hornSignal[clamp(int(number+.5),1,6)-1].rgb;}
float irisPhase(float number){return hornSignal[clamp(int(number+.5),1,6)-1].a;}
`
export const reflectedIris=iris+`
vec3 irisFall(vec3 p,vec3 n,vec3 v,vec3 center,vec3 axis,float k,float brilliance){
  vec3 delta=p-center;
  float rr=dot(delta,delta)+1.;
  vec3 outgoing=delta*inversesqrt(rr);
  float beam=smoothstep(.39,.991,dot(outgoing,axis));
  float lobe=pow(sat(dot(n,normalize(v-outgoing))),mix(26.,75.,rain));
  vec3 tint=irisColor(k);
  vec3 c=mix(tint,vec3(.95,1.,1.),.226)*irisPhase(k);
  return c*(brilliance/rr)*beam*max(.02,-outgoing.y)*(.17+lobe*(.6+3.19*rain));
}
vec3 forecourt(vec3 p,vec3 n,vec3 v,vec3 base){
  vec3 indirect=irisFall(p,n,v,vec3(-19.086,9.31,149.351),vec3(-.749,-.577,.325),1.,53.);
  indirect+=irisFall(p,n,v,vec3(-17.329,2.272,157.84),vec3(-.93,.0,-.367),5.,12.);
  indirect+=irisFall(p,n,v,vec3(-25.474,4.25,146.164),vec3(-.367,.0,.93),6.,16.);
  indirect+=irisFall(p,n,v,vec3(-28.552,6.289,142.874),vec3(-.367,.0,.93),3.,15.);
  vec2 x=p.xz-vec2(-18.43,149.22);
  float warm=1./(1.+dot(x,x)*.016);
  return indirect*(.51+base*2.)+base*(vec3(.391,.304,.226)*warm+vec3(.14,.153,.189));
}
`
