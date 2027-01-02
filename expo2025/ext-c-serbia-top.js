// セルビア館（36-2）の屋上の図柄と、裏の曲がった壁。元はぼやけた写真の面だった。
// 図柄の位置は、元の写真を真上へ直した図（1mに40画素）を手で線に起こし、大阪市の2025年の空中写真と重ねて確かめた。二つは0.4m以内で合う。
// 色は空中写真（晴れ）と、リングの上の360度実写RU-out25・RU-out26（曇り）で照らした。
// 「START」と、壁の「SERBIA is your next EXPO destination」、館名の印刷は担当L。
import {part,registerPart} from './ext-c-one.js'
import * as T from './lib/three.module.min.js'
import {workbench} from './facility-kit.js'
const S=40,X0=-234,Z0=-183,floor=[[490,150],[1108,205],[1008,1170],[685,1143],[540,970],[575,563],[183,530],[197,352],[490,375]]
const within=(x,y)=>{let c=false;for(let i=0,j=floor.length-1;i<floor.length;j=i++){const [a,b]=floor[i],[e,f]=floor[j];if((b>y)!==(f>y)&&x<(e-a)*(y-b)/(f-b)+a)c=!c}return c}
const red=0xc9604f,blue=0x5b93c4,pale=0xe3ebf0
// [点の列, 幅(画素), 色, 丸い端か, 高さの指定]
const bend=(cx,cy,r,a,b,n=9)=>Array.from({length:n},(_,i)=>{const t=(a+(b-a)*i/(n-1))*Math.PI/180;return [cx+r*Math.cos(t),cy+r*Math.sin(t)]})
const route=[
 [[[94,331],[125,306],[160,282],[200,258],[240,238],[285,221],[330,210],[375,204],[420,202],[490,206]],52,red,0,9.59],
 [[[486,206],[700,221],[995,248],...bend(990,308,58,-80,0),[1040,420],[1015,760],[996,1070],...bend(936,1078,60,0,95),[850,1133],...bend(858,1072,61,100,180),[803,950],[818,760],[835,600],[850,480],...bend(800,466,50,0,-85),[600,402],[375,394],...bend(368,456,62,-85,-180),[298,600],[290,768]],50,red,0]]
const capsules=[
 [[[533,272],[656,282]],60],[[[337,314],[560,333],[786,355]],58],[[[137,430],[282,443]],62],[[[347,454],[447,460]],62],[[[575,470],[572,528]],64],[[[610,468],[610,474]],56],[[[681,477],[678,528]],54],
 [[[786,482],[783,556]],64],[[[771,649],[774,649]],62],[[[968,612],[957,850],[944,1088]],58],[[[884,705],[862,900],[840,1086]],56],[[[626,712],[609,915]],64],[[[757,796],[756,826]],58],
 [[[600,971],[636,973]],34],[[[590,1000],[651,1004]],32],[[[740,1018],[729,1120]],60],[[[890,1120],[880,1205]],68]]
// つながって蛇行する水色の道。塗りと中の白い線を別に置く。
const river=[[[[792,293],[900,300],[985,309]],58],[[[853,315],[852,364]],64],[[[922,318],[922,360]],64],[[[995,335],[978,515]],62],[[[980,309],[996,320],[1000,345]],56]]
const thread=[[[790,292],[822,293],[840,300],[852,316],[855,335],[851,368]],[[855,330],[864,312],[882,300],[902,303],[917,315],[923,335],[921,356]],[[891,332],[888,372]],[[923,330],[934,312],[952,304],[972,307],[987,320],[993,342],[985,430],[978,512]],[[961,340],[959,372]]]
const rings=[[722,283,31],[492,520,31],[662,1060,31]]
registerPart('図柄','base*=.95+.09*sampleGrit.r;gloss=.05;')
export function serbiaTop(scene,light,ground){
 const kit=workbench(scene,light,'セルビア館の屋上の図柄',-220,-166,32,ground)
 const put=(P,F,h,color)=>{kit.surface(P.map(([x,y,l])=>[X0+x/S,(l??(within(x,y)?8.6:10.6))+h,Z0+y/S]),F,color,'図柄')}
 const stroke=(line,w,color,h,level)=>{
  const Q=[];for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[c,d]=line[i],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/9));for(let k=i>1?1:0;k<=n;k++)Q.push([a+(c-a)*k/n,b+(d-b)*k/n])}
  const edge=Q.map(([x,y],i)=>{const p=Q[Math.max(0,i-1)],q=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/l*w/2,ny=(q[0]-p[0])/l*w/2;return [[x+nx,y+ny],[x-nx,y-ny]]})
  // 段差をまたぐ所は、升ごとに床の高さを選ぶ。
  for(let i=1;i<Q.length;i++){const y=level??(within((Q[i][0]+Q[i-1][0])/2,(Q[i][1]+Q[i-1][1])/2)?8.6:10.6);put([...edge[i-1],...edge[i]].map(p=>[...p,y]),[0,2,1,1,2,3],h,color)}
 }
 const disc=([x,y],r,color,h)=>{const l=within(x,y)?8.6:10.6,P=[[x,y,l]],F=[];for(let i=0;i<=24;i++){const t=i*Math.PI/12;P.push([x+r*Math.cos(t),y+r*Math.sin(t),l]);if(i)F.push(0,i+1,i)}put(P,F,h,color)}
 for(const [line,w]of capsules){stroke(line,w,blue,.008);disc(line[0],w/2,blue,.008);disc(line.at(-1),w/2,blue,.008);if(w>50&&Math.hypot(line[0][0]-line.at(-1)[0],line[0][1]-line.at(-1)[1])>20)stroke(line,5,pale,.022)}
 for(const [line,w]of river){stroke(line,w,blue,.008);disc(line[0],w/2,blue,.008);disc(line.at(-1),w/2,blue,.008)}
 for(const line of thread)stroke(line,5,pale,.022)
 for(const [x,y,r]of rings)stroke(bend(x,y,r,0,360,33),3.2,0xb96a60,.022)
 stroke([[708,600],[699,735],...bend(695,742,33,0,180,11),[667,620]],3,0x86aac8,.022);stroke([[703,600],[696,738]],3,0x86aac8,.022)
 for(const [line,w,color,,level]of route)stroke(line,w,color,.015,level)
 // 走路が段差の壁を下りる所
 {const g=(x,y)=>{const t=(x-183)/(575-183),z=530+33*t-1.2;return [X0+x/S,y,Z0+z/S]};kit.surface([g(273,8.6),g(323,8.6),g(273,10.61),g(323,10.61)],[0,2,1,1,2,3],red,'図柄')}
 const item=kit.end()
 for(const m of item.group.children)if(m.name==='図柄'){part(m.material,'図柄');m.material.polygonOffset=true;m.material.polygonOffsetFactor=-2;m.material.polygonOffsetUnits=-12}
 return item
}
// 写真の面を置き換える式。画像からは、屋上の家具と赤い階段の色分けだけを読む。
export const serbiaRest=`
      float serbHere=step(P.x,-206.05-(P.z+178.1)*.0827)*step(P.z,-149.6)*step(-181.,P.z)*step(-236.,P.x);
      if(mapped&&serbHere>.5&&(abs(dot(n.xz,vec2(-.7071,.7071)))<.6||n.z<-.3&&P.x<-221.6&&P.z<-168.||P.x<-221.6&&P.z<-172.75)){
       vec3 serbN=n;float serbSide=dot(P.xz-vec2(-206.3,-178.1),vec2(.0813,-.99669)),serbFront=dot(P.xz,vec2(-.70711,.70711)),serbRed=smoothstep(1.06,1.16,base.r/max(.02,base.g)),serbTone=dot(base,vec3(.333));
       const vec3 serbPlate=vec3(.640,.655,.672); // 灰色の塗装の金属板
       float serbGrain=.95+.09*texture2D(grain,vec2(P.x*.41+P.z*.13,P.y*.41+P.z*.31)).r;
       bool serbTop=P.y>8.35,serbLevel=abs(serbN.y)>.8;
       if(serbTop&&serbLevel&&serbN.y>0.&&(P.y<8.75||(P.y>9.4&&P.y<9.75)||(P.y>10.45&&P.y<10.78)))base=vec3(.800,.822,.815)*serbGrain;
       else if(serbTop&&P.y<11.45&&serbSide<-.35&&serbFront<41.){
        bool serbPrint=P.x>-209.3&&abs(serbN.x)>.8||P.z<-177.3&&abs(serbN.z)>.8||serbN.z>.5&&P.z>-153.5;
        if(!serbPrint)base=mix(serbTone>.60?vec3(.835,.845,.850):serbTone>.30?vec3(.640,.665,.690):vec3(.235,.250,.265),vec3(.690,.085,.070),serbRed)*serbGrain;
       }else if(serbN.y<-.7)base=P.y>7.?vec3(.600,.608,.618)*serbGrain:vec3(.250,.262,.275)*serbGrain; // 張り出しの裏は壁と同じ灰色の板
       else if(P.x<-221.6&&P.z<-172.75&&P.y<7.9&&serbFront<42.1&&(serbN.y>.8&&P.y>.3||abs(serbN.y)<.35&&dot(serbN.xz,vec2(-.77,.64))>.8)){base=vec3(.535,.555,.595)*serbGrain;belgOn=true;} // 階段。塗装した金属の面なので雨だれの式を通さない
       else if((serbSide>-6.||serbSide>-8.6&&P.z<-172.2&&P.y>3.3)&&P.x<-221.6&&serbN.z<-.25&&abs(serbN.y)<.35||P.x<-228.2&&P.z<-172.&&serbN.z>.5&&P.y>4.2){
        // 上下とも同じ淡い灰色の板。縦の継ぎ目はごく薄い。360度実写RU-out23（曇り）と、読売テレビの動画（2025年10月6日10時ごろ、晴れ、545〜556秒）の両方で確かめた。
        float serbU=dot(P.xz-vec2(-206.3,-178.1),vec2(-.99669,-.0813)),serbW=P.y>5.2?1.55:1.05,serbGap=(.5-abs(fract(serbU/serbW)-.5))*serbW,serbPx=max(fwidth(serbU),.0004);
        float serbCap=-221.5-P.x;if(serbSide>-.7&&P.y>5.16-.0203*serbCap*serbCap)serbGap=9.; // 弧の笠木は継ぎ目の無いなめらかな面
        bool serbFlat=serbN.z<-.985;
        base=serbPlate*serbGrain*(1.-(serbFlat?.14:0.)*clamp((.006+.5*serbPx-serbGap)/serbPx,0.,1.));
        belgOn=true;
        if(P.y>5.2&&P.y<7.8&&serbTone>.62)base=vec3(.900,.905,.905); // 館名の立体の文字
       }else if(serbSide>-.35&&P.y>7.75&&P.y<10.62&&serbN.z<-.25&&abs(serbN.y)<.35&&serbRed<.5)base=serbPlate*serbGrain;
       else if((P.y<3.2||P.y<4.6&&serbFront<40.5)&&base.r>1.38*base.g)base=mix(vec3(.590,.190,.125),vec3(.740,.085,.065),smoothstep(3.2,4.4,base.r/max(.02,base.g)))*serbGrain;
       if(serbN.z<-.25&&abs(serbN.y)<.35&&P.x<-221.6&&P.z<-168.&&P.y>7.75&&P.y<10.62&&serbRed<.5)base=serbPlate*serbGrain;
      }`
