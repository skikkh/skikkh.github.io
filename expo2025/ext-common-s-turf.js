// 共通の手本「短い芝」。植え床の地面を覆う細い葉の層。位置と範囲は既存の20cm格子、葉姿と本数は描画近似。
// 根拠: 協会の360度実写 866-0、306-0、28-1、23-0、864-0、880-0。床の内側は丈10cm前後の細い芝で、
// 丈のある株は縁と所々にだけ立つ。点群の丈も内側は最小の15cm刻みで一致する。
import * as T from './lib/three.module.min.js'
import {coolPaved} from './ext-cool-spot.js'
const N=40,tau=Math.PI*2
// この丈までの升は芝の層だけで描く。
export const turfTop=.24
// 直径2の円に広がる一株。高さは1。葉は2節の細い三角の帯で、根元は密に、先は外へしなう。
export function turfTuft(blades=26){
  let s=90377
  const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
  const pos=[],color=[],uv=[],normal=[],index=[]
  for(let i=0;i<blades;i++){
    const r=.9*Math.sqrt((i+.5)/blades),a=i*2.399963+.6*rand()
    const x=r*Math.cos(a),z=r*Math.sin(a),turn=a+(rand()-.5)*2.6
    const c=Math.cos(turn),d=Math.sin(turn),h=.52+.48*rand(),bend=(.16+.5*rand())*h
    const w=.023+.015*rand(),pale=rand(),straw=rand()<.12?1:0,b=pos.length/3
    const point=(t,side,width)=>{
      const out=bend*t*t,y=h*(t-.16*t*t*bend)
      pos.push(x+c*out-d*width*side,y,z+d*out+c*width*side)
      // 群れとして柔らかく照らすため、法線は上向きに寄せる。
      const nx=-.42*c*t-d*side*.3,nz=-.42*d*t+c*side*.3,l=Math.hypot(nx,.88,nz)
      normal.push(nx/l,.88/l,nz/l)
      const v=.5+.5*Math.min(1,t*1.35)
      if(straw)color.push((.52+.1*pale)*v,(.47+.08*pale)*v,(.225+.05*pale)*v)
      else color.push((.295+.13*pale)*v,(.445+.12*pale)*v,(.150+.05*pale)*v)
      uv.push(side,t)
    }
    point(0,-1,w);point(0,1,w);point(.56,-1,w*.82);point(.56,1,w*.82);point(1,0,0)
    index.push(b,b+1,b+3,b,b+3,b+2,b+2,b+3,b+4)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
  g.setIndex(index)
  return g
}
// 床の升の上に、路面や木床を後から重ねた所。芝の株を立てない。20cm格子の Z、X始端、X終端（16ビット）。
// 会場の水平な面と芝の株を総当たりで比べ、株の根元より0.2〜14cm上に面がある升だけを拾った。
const covered=new Set()
{
  const s=atob('svam8qjys/al8qjytPal8qjytfal8qjyQfjn/+r/Qvjn/+f/Qvjq/+r/Q/jn/+r/RPjo/+n/XvhHAEoAX/hHAEcAX/hKAEoAYPhHAEoAYfhHAEgAV/q3/rr+WPq3/rv+Wfq3/rz+Wvq3/r3+W/q2/r3+XPq2/r3+Xfq1/r3+Xvq1/rz+X/q2/rz+YPq2/rv+YPpI/0j/Yfq3/rr+YfpG/0r/Yvq3/rr+YvpF/0r/YvpxAXIBY/q3/rv+Y/pB/0r/Y/pxAXMBZPq3/rv+ZPpA/0H/ZPpE/0n/Zfq4/rz+ZfpB/0b/ZfprAWsBZvq4/rv+Z/q6/rr+Z/qCAYQBaPqCAYQBafqEAYUBavrW+9b7a/rW+9b7a/qHAYgBa/qVAZUBbPrV+9X7bPqUAZYBbfrV+9X7bfqLAYsBbfqUAZYBbvrT+9T7bvqPAZABbvqUAZYBb/rT+9T7cPrS+9P7cPqYAZgBcfrS+9L7cfqZAZkBcvqZAZsBc/qYAZoBfPrR+9H7fPqVAZUBgPqaAZoBgfqZAZoBgvqZAZkBg/piAWMBg/qZAZkBhPqTAZMBjfqRAZEBjvqRAZIBj/qRAZIBkPqRAZIBmfp9AX4Bmvp/AX8Bm/piAWIBm/qAAYABnPpgAWIBnfpfAWEBnvpeAWABn/peAV8BoPpeAV4BofpJAUkBofpdAV0BqPqNAY0BqfpbAVsBqfqNAY4Bqvo3ATcBqvpUAVUBqvpbAVsBqvqNAY4Bq/pVAVUBq/qOAY8BrPqPAZABs/pYAVgBtPpYAVgBtfpXAVgBtvpXAVgBt/pWAVgBuPpWAVcBufpVAVcBuvpVAVcBu/pUAVcBu/qQAZgBvPrQ/tL+vPpUAVcBvPqOAZ4BvfrQ/tL+vfozATMBvfpRAVEBvfpUAVcBvfqLAaEBvvrQ/tP+vvpRAVYBvvqGAZEBv/rQ/tP+v/pTAVUBv/qEAY0BwPrQ/tT+wPpSAVQBwPqDAYkBwfrR/tT+wfpRAVMBwfqCAYUBwvrR/tL+wvrV/tX+wvpQAVEBwvqBAYMBw/rS/tX+w/pOAVABw/qBAYIBxPrS/tX+xPpNAU4BxPqAAYIBxfrT/tX+xfpMAU0BxfqAAYIBxvrU/tb+xvo/AT8BxvpLAUwBxvp/AYEBx/rU/tT+x/rW/tf+x/pKAUsBx/p+AYAByPrU/tf+yPpJAUkByPp+AYAByfrU/tb+yfrY/tj+yfp+AYAByvrV/tf+yvp9AX8By/rV/tX+y/oxATIBy/p6AX8By/qJAYkBzPrX/tf+zPp5AX4BzfrY/tj+zfp5AX4BzvrW/tb+zvrY/tn+zvp5AX4Bz/rV/tX+z/rZ/tr+z/p5AX0B0PrV/tX+0Pra/tr+0Po/AT8B0Pp5AX0B0frV/tb+0frb/tv+0fo+AT8B0fp4AXwB0vrW/tb+0vrb/tz+0vo9AT8B0vp3AXwB0/rW/tf+0/rc/t3+0/o8AT8B0/p2AXsB1PrW/tf+1Prd/t7+1PotATMB1Po2AToB1Po/AUAB1PpzAXsB1Pp+AX4B1frX/tj+1fre/t7+1fo0ATgB1fpxAXoB1vrY/tn+1vre/t/+1vpvAXkB1/rY/tr+1/re/t/+1/pvAXgB2PrZ/tv+2Pre/t/+2PpvAXcB2frZ/tv+2frf/t/+2fpvAXcB2fqMAYwB2vra/tv+2vrg/uD+2vpvAXYB2/rc/tz+2/rh/uH+2/puAXUB3Prc/t3+3PptAXQB3frd/t7+3frh/uL+3fpoAXQB3vre/t7+3vri/uL+3vpnAXMB3/rf/t/+3/ri/uL+3/pnAXEB4Prf/uD+4PpmAXEB4fotATgB4fpmAXAB4frHAccB4vosAToB4vpnAXAB4vrHAdEB4/osAS0B4/oxATsB4/poAW4B4/rHAdUB5PosASwB5PoyATwB5PppAW0B5PrHAdUB5PrZAdkB5foyAUIB5fpcAWAB5fppAWwB5frHAdYB5vo2AUQB5vpbAWEB5vppAWsB5vrHAdUB5vrZAdkB5vreAd4B5vrhAeEB5/o8AUUB5/pbAWIB5/poAWoB5/rHAdYB5/rcAd4B5/riAeMB6Po/AUYB6PpaAWkB6PrGAdgB6PrcAdwB6PrhAeEB6PrlAeYB6fpCAUcB6fpZAWgB6frGAdUB6frYAd4B6friAeYB6frpAekB6frvAfAB6vo0ATUB6vpFAUkB6vpZAWcB6vrIAdUB6vrZAdsB6vreAd4B6vrlAeUB6vroAegB6vrrAesB6/pGAUoB6/pYAWYB6/rIAdgB6/rbAeAB6/rlAekB6/rsAfIB6/r3AfcB7PpJAUwB7PpXAWUB7PqOAY4B7PrIAd0B7PriAegB7PrrAe0B7Pr1AfUB7fpKAVIB7fpWAWIB7frFAeQB7fr0AfUB7fr4AfgB7vpMAV8B7vrFAeEB7vrkAeYB7vrpAesB7vruAfMB7/pPAVwB7/rFAeYB7/rpAfQB8PpIAUgB8PpRAVoB8PrFAfMB8Pr4AfgB8fpSAVYB8frFAfgB8vrFAd0B8vrhAeEB8vrkAeUB8vrqAfQB8/rEAdcB8/reAd4B8/rjAeMB8/roAegB8/rrAesB8/rwAfQB9PrEAdcB9PrhAeEB9PrmAegB9PrrAewB9PrxAfMB9Pr2AfcB9fpyAXMB9frEAcUB9frIAcsB9frOAdwB9friAeQB9froAeoB9frwAfMB9fr2AfcB9vpzAXMB9vrFAcUB9vrPAdIB9vrVAd4B9vrhAeEB9vroAegB9vrxAfEB9vr1AfYB9/pwAXAB9/rFAcUB9/rVAeEB9/rnAecB9/rqAeoB9/rwAfAB9/r1AfUB+PrFAcUB+PrXAeUB+ProAfUB+fpNAU4B+frGAcoB+frYAeAB+frjAfQB+vqAAYAB+vrKAc4B+vrSAdIB+vrWAegB+vrrAfMB+/rLAegB+/ryAfMB/PrMAdYB/PraAegB/frNAeEB/frnAegB/vrSAdcB/vraAd8B/vriAegB//o3ATgB//rUAdUB//rbAeEB//rkAegBAPvZAdkBAPvgAeQBAPvnAecBAfvaAdoBAfvfAeEBAfvmAeYBAvvaAdoBAvvjAeQBA/t1AXUBA/vcAeMBBPt1AXYBBPvbAdsBBftLAUsBBfvdAd8BBvtLAUsBBvtxAXEBBvvdAd0BCPtOAU4BD/tgAWABH/vEAcYBIPvDAcYBIfvDAcMBIfvHAccBIvvHAccBdfuUAJQAdvuVAJcAl/v8+QL6mPv7+QX6mfv4+Qf6mvv3+Qj6m/v1+Qj6nPv0+f75nPsE+gr6nfvy+fv5nfsE+gr6nvvw+fr5nvsD+gr6n/vu+fj5n/sD+gr6oPvt+fb5oPsC+gr6oPsM+gz6ofvr+fX5ofsE+gn6ovvp+fT5ovv/+QD6ovsF+gn6o/vo+fH5o/v++f/5o/sG+gn6pPvm+fD5pPv8+f75pPsI+gn6pfvl+e35pfv7+f35pfsJ+gr6pvvj+ez5pvv7+fz5pvsH+gf6pvsK+gr6p/vh+eP5p/vn+er5p/v6+fv5p/sF+gj6qPvf+eL5qPvk+en5qPsF+gf6qfve+ej5qfv5+fn5qfsE+gf6qvvc+ef5qvvp+en5qvv5+fn5qvsE+gb6q/vb+eT5q/vq+ez5q/v5+fn5q/sD+gb6rPvZ+eH5rPvq+er5rPvs+ez5rPv5+fn5rPsD+gX6rfvY+d/5rfvp+ez5rfv4+fn5rfsC+gX6rvvW+d75rvvs+ez5rvv4+fj5rvsB+gX6r/vV+d75r/v3+ff5r/sA+gT6sPvS+dz5sPv2+ff5sPsA+gT6sPsH+gf6sfvS+dv5sfv2+ff5sfv/+QP6svvR+dn5svv2+fb5svv/+QP6s/vQ+dj5s/v2+fb5s/v/+QP6tPvM+c35tPvR+dj5tPva+dr5tPv0+fX5tPv/+QP6tfvM+c35tfvQ+dP5tfvY+dr5tfvz+fP5tfv/+QL6tvvN+dH5tvvZ+dn5tvvy+fP5tvv/+QL6t/vM+dD5t/vZ+dr5t/vx+fL5t/v++QL6uPvM+c/5uPvZ+dn5uPvv+fH5uPv9+QH6ufvL+c75ufvZ+dn5ufvv+fD5ufv9+QH6ufsE+gT6uvvM+c75uvva+dv5uvvu+e/5uvv8+QD6uvsE+gT6u/va+dv5u/vs+e75u/v8+QD6vPvI+cj5vPvb+dv5vPvr+e35vPv9+f/5vfvI+cj5vfva+dv5vfvr+ez5vfv8+f/5vvvI+cj5vvvW+dr5vvvq+ev5vvv7+f75v/vI+cj5v/vT+df5v/vp+er5v/v6+f75wPvJ+cn5wPvM+c35wPvR+dL5wPvo+en5wPv5+f35wfvJ+dL5wfvo+ej5wfv4+fz5wvvJ+dL5wvvo+en5wvv2+fv5w/vK+dP5w/vn+er5w/v0+fr5xPvK+dn5xPvp+ev5xPvz+fr5xfvK+eL5xfvn+ez5xfvy+fn5xvvK+e35xvvx+fn5x/vL+fj5yPvO+fb5yfvZ+fP5yvvk+fH52vuxA7MDYPwmAScBYfwmASYBv/x2B3YHwPx2B3gHwfx4B3gHwvx5B3kHw/x5B3kHxPx5B3kHxfx4B3gHxvx4B3gHx/x4B3gHyPx4B3kHyfx5B3kHyvx6B3oHy/x6B3oHzPx6B3oHzfx6B3oHzvx6B3oHz/x6B3oH0fx7B3sH0vx7CHsI0/x7B3sH1Pw2ATYB1Px7B3sH1fx6B3oH1vx5B3oH1vx3CHcI1/x5B3kH2Px5B3kH2PxzCHQI2fy9AMAA2fx5B3kH2fxzCHMI2vy+AMEA2vx5B3kH2/zAAMEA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I/8mASYBJP8mAScBJf8mAScBJv8mAScBJ/8mAScBKP8mAScBKf8mASYBKv8mASYBLP80ATQBLf81ATUBLv82ATYBL/82ATYBMP83ATcBMv88AT4BM/88AUABNP+MAYwBNf+LAYwBNv+KAYsBN/+KAYoBOP+JAYkBOf+IAYkBOv+FAYcBO/+DAYQBUv+fAaIBUv+tAa0BU/+eAaMBU/+rAa8BVP+eAaQBVP+pAa8BVf+dAbABVv+cAbABV/+bAa8BWP+aAa8BWf+ZAZwBWf+fAa4BWv+YAa0BW/+YAaUBW/+qAa0BXP+XAaUBXP+qAa0BXf+WAaYBXf+pAasBXv+WAaQBXv+nAasBX/+VAasBYP+UAasBYf+UAaoBYv+TAakBY/+SAZkBY/+cAZ4BY/+hAakBZP+RAZ0BZP+lAakBZf+RAZwBZf+mAaYBZf+pAakBZv+QAZsBZv+mAakBZ/+PAZwBZ/+nAagBaP+PAZwBaf+OAZ0Bav+OAZwBa/+OAZwBbP+NAZoBbf+MAZoBbv+LAZsBb/+KAZoBcP+JAZkBcf+IAZgBcv+HAYoBcv+PAZgBc/+GAYkBc/+QAZYBc/+ZAZkBdP+FAYgBdP+RAZkBdf+FAYgBdf+SAZgBdv+EAYcBdv+TAZgBd/+EAYYBd/+UAZcBeP+EAYYBeP+TAZUBef+EAYUBef+TAZMBev+DAYQBev+RAZIBe/+DAYMBe/+QAZEBfP+CAYMBfP+PAZABff+CAYIBff+OAY8Bfv+BAYIBfv+OAY4Bf/+BAYEBf/+NAY0BgP+AAYABgP+NAY0Bgf9/AYABgv9+AX4Bgv+LAYsBg/9+AX4Bg/+KAYsBhP99AX0BhP+JAYoBhf99AX0Bhf+EAYgBhv+DAYMBh/98AXwBh/+CAYMBiP97AXsBiP+BAYIBiP/nAecBif96AXoBif+AAYEBif/bAdsBif/dAd8Bif/mAegBiv+AAYABiv/aAd8Biv/lAegBi//fAeABi//iAegBjP/bAdsBjP/dAd4BjP/gAeMBjP/oAegBjf/cAd4Bjf/gAeIBjf/nAegBjv/gAeEBjv/mAecBj//gAeIBj//lAeYBkP/gAeIBkP/lAeUBkf/hAeIBkf/lAeUBkv/fAeMBkv/lAeYBk//fAeEBk//jAeMBk//mAecBlP/dAd4BlP/hAeIBlP/nAecBlf/dAd8Blf/iAeIBlf/nAecBlv/cAeABlv/jAeMBlv/nAecBl//eAd4Bl//hAeEBmP/iAeIBmf/jAeMBmf/mAeYBXwBf/WD9hAAV/Rb9hQAV/Rb9hgAV/Rf9hwAV/Rf9iAAV/Rb94QDLCM0I4gDLCM0I4wDLCM0I6ADPCNAI6QDPCNEI6gDPCNAI6wDQCNAI8gDQCNEI8wDRCNEI9ADRCNIIBgEU+xT7BwEW+xb7CAEY+xj7jwEYABgAjwEbAB4AkAEXABcA6QEn/Sf97AEo/Sj97QEo/Sj97gEm/Sf98QEm/Sb99AEl/SX99QEl/SX99gEk/ST99wEk/ST9hwIaAxwDiAIZAxoDiAIdAx0DiQIZAx0DigIYAx0DiwIVAxwDjAIUAxoDjQITAxQDjQIXAxkDjgITAxgDjwISAxcDkAISAxUDkQIQAxEDkgIPAxADkwINAw8DlAIMAw8DlQIMAw8DlgIMAw8DlwINAw4DmwIeAx8DuQInAycDuQItAy0DugIlAywDugIuAy4DuwIlAyUDuwIoAywDuwIuAy4DvAIlAyUDvAIoAysDvAIvAy8DvQImAysDvQIvAy8DvgInAysDvgIuAy4DvwIrAysDvwItAy0DOwRFBUUFPAREBUUFPQRDBUQFPgRCBUMFPwRBBUIFQARABUIFQQQ/BUEFQgQ+BT8FQwQ+BT4FRAQ8BT4FRQQ7BT0FRgQ7BTsFRwQ7BTsFUAQxBTEFUQQvBTEFUgQuBS8FUwQtBS4FVAQrBSwFVQQqBSsFVgQoBSkFVwQmBSgFWAQlBSYFWQQkBSYFWgQiBSQFWwQgBSMFXAQeBR8FXQQcBR0FXgQaBRoFXwQYBRkFYAQXBRgFYQQWBRcFYgQVBRYFYwQUBRQFZQQ8BT4FZgQ7BT4FZwQ7BT0F'),at=i=>(s.charCodeAt(i)|s.charCodeAt(i+1)<<8)<<16>>16
  for(let i=0;i<s.length;i+=6)for(let u=at(i+2);u<=at(i+4);u++)covered.add(u*100003+at(i))
}
// クールスポットへの淡い通路と両脇の砂利（25件目）。
const paved=coolPaved
// 丈の高い草の一株。根元から立ち上がった細い葉が弧を描いて垂れ、株どうしが重なって地面を隠す。
// 根拠: 協会の360度実写 784-0・3（リング屋上の斜面）。半径1の円から生え、葉先は1.9まで広がる。高さは1。
// near=至近から数m、false=中景。bed=植え床と森の株（369-2。青みのある緑で枯れ葉が少ない）。色は頂点の値に、置く側の明るさと色味を掛ける。
function tuftBlades(near,bed=false){
  let s=bed?70921:48611
  const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
  const pos=[],color=[],uv=[],normal=[],index=[],n=near?44:11,cut=near?[0,.3,.58,.82]:[0,.55]
  for(let i=0;i<n;i++){
    const r=.72*Math.sqrt((i+.5)/n),a=i*2.399963+.5*rand(),turn=a+(rand()-.5)*1.5
    const c=Math.cos(turn),d=Math.sin(turn),h=.62+.5*rand(),reach=.25+.95*rand()**1.3,droop=.12+.5*rand()*Math.min(1,reach)
    const w=(near?.019:.062)*(.75+.5*rand()),pale=rand(),dead=rand()<(bed?.06:.13),b=pos.length/3
    const at=(t,side,width)=>{
      const out=reach*t**1.7,y=h*(1.18*t-droop*t*t*t)
      pos.push(r*Math.cos(a)+c*out-d*width*side,Math.max(0,y),r*Math.sin(a)+d*out+c*width*side)
      const l=Math.hypot(.5*t,.82,.3*side);normal.push((c*.5*t-d*.3*side)/l,.82/l,(d*.5*t+c*.3*side)/l)
      // 根元は枯れ葉の混じる褐色、先は明るい黄緑。
      const k=Math.min(1,t*1.9),v=.62+.46*t,live=bed?[.285+.13*pale,.445+.12*pale,.150+.06*pale]:[.40+.16*pale,.535+.10*pale,.135+.07*pale],old=[.50,.41,.215],q=dead?0:k
      for(let e=0;e<3;e++)color.push((old[e]*(1-q)*(dead?1:.72)+live[e]*q)*v)
      uv.push(side,t)
    }
    for(const t of cut){at(t,-1,w*(1-.55*t*t));at(t,1,w*(1-.55*t*t))}
    at(1,0,0)
    const m=cut.length
    for(let j=0;j<m-1;j++){const e=b+2*j;index.push(e,e+1,e+3,e,e+3,e+2)}
    index.push(b+2*m-2,b+2*m-1,b+2*m)
  }
  let top=0;for(let i=1;i<pos.length;i+=3)top=Math.max(top,pos[i])
  for(let i=1;i<pos.length;i+=3)pos[i]/=top
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',pos,3],['color',color,3],['uv',uv,2],['normal',normal,3]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  g.setIndex(index)
  return g
}
// 離れて見る株（S55）。近景の44枚の葉から4枚に3枚を取り、1枚を「根元・中ほどの左右・先」の細いひし形（面2つ）で表す。1株66面（前の形は葉11枚で33面）。
// 前の形は葉1枚が幅3〜6cmの、根元まで太い板に見えた。横から見た葉の面積と、頂点の色の平均は前の形に合わせてある。
export function longTuft(near,bed=false){
  if(near)return tuftBlades(true,bed)
  const src=tuftBlades(true,bed),was=tuftBlades(false,bed),out=new T.BufferGeometry(),A=src.attributes,index=[]
  for(const [name,size] of [['position',3],['color',3],['uv',2],['normal',3]]){
    const q=A[name],data=[],mean=(a,b,e)=>(q.getComponent(a,e)+q.getComponent(b,e))/2
    for(let i=0;i<44;i++){
      if(i%4===3)continue
      const b=9*i
      for(let e=0;e<size;e++)data.push(mean(b,b+1,e))
      for(const j of [4,5])for(let e=0;e<size;e++){const v=q.getComponent(b+j,e),m=mean(b+4,b+5,e);data.push(name==='position'?m+SWELL*(v-m):v)}
      for(let e=0;e<size;e++)data.push(q.getComponent(b+8,e))
    }
    if(name==='color'){const c=was.attributes.color.array;for(let e=0;e<3;e++){let a=0,b=0;for(let i=e;i<c.length;i+=3)a+=c[i]*3/c.length;for(let i=e;i<data.length;i+=3)b+=data[i]*3/data.length;for(let i=e;i<data.length;i+=3)data[i]*=a/b}}
    out.setAttribute(name,new T.Float32BufferAttribute(data,size))
  }
  for(let k=0;k<33;k++){const b=4*k;index.push(b,b+1,b+2,b+1,b+3,b+2)}
  out.setIndex(index)
  return out
}
const SWELL=2.3
// 十数m以上離れて見る longTuft(false)。葉の枚数、丈、曲がり、葉の面積は同じで、1枚を「根元・ふくらみ・先」の1つの三角で描く。
export function longTuftFar(){
  const g=tuftBlades(false),from=n=>g.attributes[n],n=from('position').count/5,out=new T.BufferGeometry()
  for(const name of ['position','color','uv','normal']){
    const q=from(name),size=q.itemSize,data=[]
    for(let i=0;i<n;i++){
      const b=5*i,v=(k,e)=>q.getComponent(b+k,e),L=i&1,mid=e=>.24*(v(0,e)+v(1,e))/2+.76*(v(2,e)+v(3,e))/2
      for(let e=0;e<size;e++)data.push((v(0,e)+v(1,e))/2)
      // ふくらみは葉の片側だけへ出す。向きを1枚おきに変え、株が片側へ寄らないようにする。
      for(let e=0;e<size;e++)data.push(name==='color'?v(2,e):mid(e)+(name==='position'?.74*(v(2+L,e)-v(3-L,e)):0))
      for(let e=0;e<size;e++)data.push(v(4,e))
    }
    // 葉の色は上の方を中景と同じにし、根元だけを暗くして平均の色をそろえる。
    if(name==='color')for(const k of data.keys())if(k%9<3)data[k]*=.55
    out.setAttribute(name,new T.Float32BufferAttribute(data,size))
  }
  out.setIndex(Array.from({length:n},(_,i)=>i&1?[3*i,3*i+1,3*i+2]:[3*i+1,3*i,3*i+2]).flat())
  return out
}
// 数mごとの、青い所と乾いた所のむら。
function patch(x,z){
  const f=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
  const a=Math.floor(x),b=Math.floor(z),u=x-a,v=z-b,p=u*u*(3-2*u),q=v*v*(3-2*v)
  return (f(a,b)*(1-p)+f(a+1,b)*p)*(1-q)+(f(a,b+1)*(1-p)+f(a+1,b+1)*p)*q
}
// 升ごとに一株。戻り値は seedbed.js の下草と同じ9項目の並び（x,y,z,半径,高さ,向き,明るさ,色味,種類）。
// step=2 は離れて見る粗い株（40cmに1つ、種類9）。
const thick=(d,k)=>Math.min(1,(d[4*k]>>2)/50+.12*(d[4*k]&3))
export function turfRows(t,ground,cells,key,step=1){
  let s=Math.imul(t.x,29663)^Math.imul(t.z,76207)^60493
  const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
  const rows=[],d=t.data,grass=t.grass,root=t.vergePlacement??t.contact
  const bed=(i,j)=>{
    let q=t
    if(i<0||j<0||i>=N||j>=N){
      if(!cells)return true
      const a=i<0?-1:i>=N?1:0,b=j<0?-1:j>=N?1:0
      q=cells.get(key(t.x/8+a,t.z/8+b));i-=a*N;j-=b*N
    }
    return !!q&&!q.shadowOnly&&q.data[4*(i+j*N)]>0&&q.interior?.[i+j*N]!==2
  }
  // 測点が欠けて後から補った升（値4、丈0）は、まわりの測れた升の茂り方に合わせる。平らな緑の面で残さない。
  const around=(i,j)=>{
    for(let w=2;w<9;w+=2){
      let sum=0,n=0
      for(let y=j-w;y<=j+w;y++)for(let x=i-w;x<=i+w;x++){
        const a=x<0?-1:x>=N?1:0,b=y<0?-1:y>=N?1:0,q=a||b?cells?.get(key(t.x/8+a,t.z/8+b)):t
        if(!q||q.shadowOnly)continue
        const m=x-a*N+(y-b*N)*N,v=q.data[4*m]
        if(!v||q.interior?.[m]===2||v===4&&!q.data[4*m+1])continue
        sum+=thick(q.data,m);n++
      }
      if(n>=6)return sum/n
    }
    return 0
  }
  for(let j=0;j<N;j+=step)for(let i=0;i<N;i+=step){
    const u=rand(),v=rand(),e=rand(),f=rand(),k=i+j*N,g=grass?.[k]??0
    if(!d[4*k]||t.interior?.[k]===2||root[k]>165)continue
    // 被覆の薄い升は土を残す。
    const cover=g?1:d[4*k]===4&&!d[4*k+1]?.9*around(i,j):thick(d,k)
    if(f>cover*1.15-.12)continue
    let near=0
    for(let n=0;n<9;n++)if(n!==4&&bed(i+n%3-1,j+(n/3|0)-1))near++
    if(near<5)continue
    const move=near===8?.11:.04
    const x=t.x+i*.2+(u-.5)*move,z=t.z+j*.2+(v-.5)*move
    if(paved(x,z)||covered.has((t.x*5+i)*100003+t.z*5+j))continue
    const top=g?(g&31)*.05:d[4*k+1]*.01,mown=g>>5===2
    const h=(mown?Math.max(.05,Math.min(.1,top)):.1+.07*Math.min(1,top*2))*(.78+.5*e)*(1-root[k]/330)
    const dry=patch(x*.42,z*.42)*.65+patch(x*1.7+9,z*1.7)*.35
    rows.push(x,ground(x,z)-.009,z,step>1&&near===8?.29:near===8?.158:.125,h+.009,tau*u,.84+.26*f/Math.max(.2,cover)+.1*dry,.86+.42*dry*dry+.1*e,step>1?9:2)
  }
  return rows
}
// 近くの芝の層が終わる先を、粗い株で30m近くまで続ける。離れた床が平らな緑の面に見えないように。
export function turfFar(t,rows,ground,cells,key){
  if(t.guide||t.monaco||t.school||t.local)return rows
  let far=turfRows(t,ground,cells,key,2)
  if(t.bankLimit)far=t.bankLimit(far)
  const all=new Float32Array(rows.length+far.length)
  all.set(rows);all.set(far,rows.length)
  return all
}
