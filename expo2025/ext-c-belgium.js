// ベルギー館〔Belgium〕（40-1）の外皮、足元の板、軒裏。元は夕方の空と影が写り込んだぼやけた写真だった。
// 協会の360度実写81-3、82-4、84-3（晴れ、日陰の北の面と、日の当たる東の丸い角）から、形と割り付けを読んだ。
// 縦の継ぎ目の幅0.628mは、柱と壁の目地から立ち位置を解き直した81と82の両方で合い、西の面の測り（belgium-edge.js）とも同じ。足元の横の目地は、どの面でも目の高さと同じ約1.6m。軒裏は波打つ鏡の金属。
import {register,coat,coated,coatable} from './ext-c-one.js'
const skin=`
    if(mapped&&P.y>.05&&P.y<16.5){
      vec2 belgAt=P.xz-vec2(-257.44,-105.8);belgAt=vec2(belgAt.x*.958+belgAt.y*.287,belgAt.x*.287-belgAt.y*.958);
      float belgTone=dot(base,vec3(.3,.5,.2));vec3 belgWas=base;
      if(abs(belgAt.x)<16.5&&belgAt.y>-26.&&belgAt.y<18.2&&!(U.x>.028&&U.x<.0655&&U.y>.966)){
        float belgGrain=.985+.03*texture2D(grain,P.xz*.21+P.y*.17).r;
        if(n.y<-.7){
          // 波打つ鏡の金属。細かなうねりごとに、明るい床と暗い奥を交互に映す。
          float belgFar=smoothstep(.02,.10,max(fwidth(P.x),fwidth(P.z)));
          float belgWave=texture2D(grain,P.xz*vec2(.83,.71)).r*.6+texture2D(grain,P.zx*vec2(2.1,1.7)).g*.4;
          if(P.y<9.){base=mix(mix(vec3(.170,.180,.195),vec3(.640,.655,.670),smoothstep(.36,.60,belgWave)),vec3(.37,.385,.40),belgFar);belgOn=true;}
        }else if(P.y>10.15&&P.y<10.55&&n.y>.9&&dot(P.xz-vec2(-265.5,-117.3),vec2(.9568,.2906))>.0&&dot(P.xz-vec2(-262.5,-118.),vec2(.112,.994))>.0){
          // 屋上の床。元の写真には椅子と影がぼやけて焼き込まれていた。色は元の写真面の中央値。
          base=vec3(.737,.757,.749)*belgGrain;belgOn=true;
        }else if(P.y>10.42&&P.y<15.75&&n.y>=.5&&n.y<.97){
          // 笠木の丸み。
          base=vec3(.888,.900,.910)*belgGrain;belgOn=true;
        }else if(abs(n.y)<.5&&(belgTone>.27||P.y<4.7||P.y>1.6&&P.y<12.||P.y<=1.6&&P.x>-254.6&&P.x<-239.5&&P.z<-114.4)){
          vec2 belgOut=normalize(n.xz+vec2(.00001,0.));
          float belgU=dot(P.xz-vec2(-257.44,-105.8),vec2(-belgOut.y,belgOut.x)),belgPx=max(fwidth(belgU),.0004),belgPy=max(fwidth(P.y),.0004);
          // 外皮は、足元の壁より約2m外へ張り出している。北、東、西の外皮の面から1.1m以内の面だけを、縦の継ぎ目の外皮にする。
          bool belgShell=dot(P.xz-vec2(-241.5,-118.3),vec2(.117,-.993))>-1.1||belgAt.x>14.6||belgAt.x<-11.6;
          vec3 belgNew;float belgPlain=0.;
          if(belgShell&&P.y>1.5&&P.y<12.2){
            float belgSeam=(.5-abs(fract((belgU-14.33)/.628+.5)-.5))*.628;
            belgNew=vec3(.868,.888,.915)*(1.-.20*clamp((.004+.5*belgPx-belgSeam)/belgPx,0.,1.))*(1.+.012*(fract(sin(floor((belgU-14.33)/.628+.5)*12.9898)*43758.5453)-.5));
          }else{
            float belgWide=(.5-abs(fract(belgU/2.4+.31)-.5))*2.4,belgHigh=abs(P.y-(P.y<4.?1.6:P.y<13.2?11.9:14.2));
            // 屋上の棟と胸壁の割り付け。360度実写 RU-out27・26 を正面に直して読み、来場者の写真2枚で確かめた。
            if(P.y>9.4){
              belgHigh=min(min(min(abs(P.y-14.95),abs(P.y-14.25)),min(abs(P.y-13.05),abs(P.y-11.85))),min(abs(P.y-10.65),abs(P.y-9.88)));
              vec2 q;float belgNorth=dot(P.xz-vec2(-242.,-116.4),vec2(.1112,-.9938));
              if(abs(belgNorth)<.4&&P.y<11.7){q=P.xz-vec2(-242.,-116.4);belgU=dot(q,vec2(-.9938,-.1112));belgWide=(.5-abs(fract((belgU+.1)/2.93+.5)-.5))*2.93;}
              else if(P.y<11.7&&dot(P.xz-vec2(-265.4,-117.3),vec2(.9568,.2906))<.9)belgWide=(.5-abs(fract(belgU/2.93+.2)-.5))*2.93;
              else if(abs(dot(q=P.xz-vec2(-264.1,-103.8),vec2(.9568,.2906)))<.3){belgU=dot(q,vec2(-.2906,.9568));belgWide=min(min(abs(belgU-1.75),abs(belgU-4.85)),min(min(abs(belgU-8.04),abs(belgU-10.01)),abs(belgU-12.)));}
              else if(abs(dot(q=P.xz-vec2(-242.8,-107.1),vec2(.285,-.9586)))<.3){belgU=dot(q,vec2(-.9586,-.285));belgWide=(.5-abs(fract((belgU-1.02)/2.04+.5)-.5))*2.04;}
              else if(abs(dot(q=P.xz-vec2(-252.,-108.2),vec2(.960,.281)))<.3){belgU=dot(q,vec2(-.281,.960));belgWide=abs(belgU-2.5);}
              else if(abs(dot(q=P.xz-vec2(-258.4,-100.6),vec2(.738,-.675)))<.3){belgU=dot(q,vec2(-.675,-.738));belgWide=min(abs(belgU-1.69),abs(belgU-3.47));}
            }
            // 北の足元の壁。目地は端から 2.05、3.2、扉1.0、3.2、2.05m。扉の上は小さな板になる。
            vec2 belgFoot=P.xz-vec2(-241.8,-116.4);float belgRun=dot(belgFoot,vec2(-.9937,-.1120));
            if(P.y<4.&&abs(dot(belgFoot,vec2(.1120,-.9937)))<.35&&belgRun>-.3&&belgRun<11.2){
              belgWide=min(min(abs(belgRun-1.75),abs(belgRun-4.95)),min(abs(belgRun-5.95),abs(belgRun-9.15)));
              if(abs(belgRun-5.45)<.5)belgHigh=min(belgHigh,abs(P.y-2.02));
            }
            // 西の足元の壁。360度実写561の画素を壁へ写した目地。扉は両開きで高さ2.70m。-0.2の1本は柱に隠れて見えず、並びの間隔から置いた。
            vec2 belgWest=P.xz-vec2(-268.296,-106.898);float belgPath=dot(belgWest,vec2(-.2865,.9581));
            if(P.y<4.7&&abs(dot(belgWest,vec2(.9581,.2865)))<.4&&belgPath>-6.2&&belgPath<10.75){
              belgWide=min(min(abs(belgPath+3.2),abs(belgPath+.2)),min(min(abs(belgPath-2.83),abs(belgPath-4.74)),min(abs(belgPath-7.60),abs(belgPath-10.62))));
              belgHigh=min(abs(P.y-1.58),abs(P.y-2.73));
              if(belgPath>2.83&&belgPath<4.74){belgHigh=min(abs(P.y-1.58),abs(P.y-2.70));if(P.y<2.70)belgWide=min(belgWide,abs(belgPath-3.79));}
            }
            // 足元の壁には、目地と扉のほかに暗い物は無い（実写81・82・560・561）。元の写真の影とにじみを残さない。
            if(P.y<4.7)belgPlain=1.;
            // 北の足元の壁は、目地と扉のほかに何も無い。元の写真の黒い筋を残さない。
            if(P.y<3.5&&P.x>-254.6&&P.x<-239.5&&P.z<-114.4)belgPlain=1.;
            belgNew=vec3(.888,.900,.910)*(1.-.46*max(clamp((.006+.5*belgPx-belgWide)/belgPx,0.,1.),clamp((.006+.5*belgPy-belgHigh)/belgPy,0.,1.)));
          }
          // 屋上の壁の扉と窓は ext-c-belgium-roof.js が描く。
          if(P.y>10.42&&P.y<15.7&&!belgShell)belgPlain=1.;
          // 扉、文字、窓、金物の暗い所は元の色を残す。
          // 北の外皮には暗い物が無いので、全部塗る。館名は ext-l-belgium.js が輪郭で描く。
          belgPlain=max(belgPlain,belgShell&&P.y>1.6&&P.y<12.&&dot(P.xz-vec2(-241.5,-118.3),vec2(.117,-.993))>-1.1?1.:0.);
          if(belgShell&&P.y<6.5)belgPlain=1.;
          base=mix(belgWas,belgNew*belgGrain,max(belgPlain,smoothstep(.27,.36,belgTone)));belgOn=belgPlain>.5||belgTone>.27;
        }
        // 上を向いた残りの面。外皮の上端、外皮と胸壁の間の溝の底、胸壁の笠木、塔屋の屋根。底と屋根の色は元の写真面の中央値、縁は外皮と笠木の値。
        if(n.y>.9&&P.y>5.5&&dot(abs(base-belgWas),vec3(1.))<1e-5){
          float belgRim=max(dot(P.xz-vec2(-241.5,-118.3),vec2(.117,-.993))+.5,belgAt.x-15.28);if(belgAt.x>12.15&&belgAt.y>12.95)belgRim=max(belgRim,distance(belgAt,vec2(12.15,12.95))-3.15);
          base=(P.y<9.9?(belgRim>0.?vec3(.868,.888,.915):vec3(.741,.761,.753)):P.y<10.5?vec3(.737,.757,.749):P.y>14.3&&P.y<14.7?vec3(.973,.984,.976):vec3(.888,.900,.910))*belgGrain;belgOn=true;
        }
      }
    }`
register('belgium',skin)
// 館名の写真が載っていた小さな面をつぶす。塗りだけを変えると、字の形の面が輪郭の館名の前に残る。
function nameCut(m){
 const g=m.geometry,u=g?.attributes?.uv,p=g?.attributes?.position,I=g?.index?.array;if(!u||!p||!I||m.userData.nameCut)return
 m.userData.nameCut=true;let n=0
 for(let i=0;i<I.length;i+=3){
  if(I[i]===I[i+1])continue
  let ok=true
  for(let k=0;k<3&&ok;k++){
   const j=I[i+k],a=u.getX(j);if(a<=.028||a>=.0655||u.getY(j)<=.966){ok=false;break}
   const y=p.getY(j)+m.position.y,x=p.getX(j)+m.position.x+241.5,z=p.getZ(j)+m.position.z+118.3
   ok=y>5.8&&y<8&&Math.abs(.1112*x-.9938*z-.14)<.4
  }
  if(ok){I[i+1]=I[i+2]=I[i];n++}
 }
 if(n)g.index.needsUpdate=true
}
export function belgiumSkin(meshes){
 for(const root of meshes)root.traverse?.(m=>{
  const mat=m.material
  if(m.userData.group===40)nameCut(m)
  if(m.userData.group!==40||mat?.uniforms?.kind?.value!==0||!coatable(mat)||coated(mat,'belgium'))return
  coat(mat,'belgium')
 })
}
