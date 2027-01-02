// トイレ6の木の板壁と青い庇の面。ぼやけた写真の木目を、縦張りの板・目地・釘の列に替える。
// 板幅と釘の列の高さは実写361-1から（板 .224m、列は高さ 1.52m を基準に .51m おき）。
export const stepsFinish=`
    {
      vec2 dS=P.xz-vec2(67.75,-178.53);
      vec2 lS=vec2(dS.x*.997516+dS.y*.070442,dS.y*.997516-dS.x*.070442);
      vec2 nS=vec2(n.x*.997516+n.z*.070442,n.z*.997516-n.x*.070442);
      if(lS.x> -19.2&&lS.x<19.&&lS.y> -7.4&&lS.y<7.4&&P.y> -.2){
        float woody=smoothstep(1.06,1.16,base.r/max(base.b,.02))*smoothstep(.40,.50,base.g/max(base.r,.02))*smoothstep(.10,.18,base.r);
        // 前の壁の面では、写真に写った目地の濃い所も板として塗る。
        if(abs(lS.y-5.46)<.035&&abs(nS.y)>.8&&base.r>base.b*1.2&&base.g>base.r*.52)woody=1.;
        // 写真の色が灰色に寄る壁（北、東、階段の上の壁）と、階段の脇の斜面も板にする。前の壁の矢印は避ける。
        bool frontS=abs(lS.y-5.46)<.05;
        if(!frontS&&abs(n.y)<.5&&base.r>base.b*.96&&base.g>base.r*.60&&base.g<base.r*1.10&&base.r>.13)woody=1.;
        if(n.y>.6&&n.y<.992&&base.r>base.b*1.02)woody=1.;
        // 階段の両脇と上の斜面は石積み。立体の石の間に見える、暗い地と小石。
        float bedS=step(.6,n.y)*max(step(lS.y,-4.2)*step(-6.47,lS.y),max(step(2.56,lS.y)*step(lS.y,5.36),step(14.1,lS.x)*step(lS.y,2.6)*step(-4.3,lS.y)));
        if(lS.x>-8.&&P.y<.3||lS.x< -9.7)bedS=0.;
        // 踏板の間があいた階段。蹴上げは暗いすき間、上の35mmだけ踏板の小口。
        float flightS=step(.7,abs(nS.x))*step(.02,P.y)*step(P.y,6.46)*max(step(-4.2,lS.y)*step(lS.y,-2.27),max(step(.62,lS.y)*step(lS.y,2.54),step(-.9,lS.x)*step(-4.2,lS.y)*step(lS.y,2.54)))*step(lS.x,14.3)*step(-9.75,lS.x);
        if(flightS>.5||bedS>.5)woody=0.;
        // 階段の踊り場の脇に残っていた、ぼやけた床の写真。
        if(n.y>=.992&&abs(P.y-3.85)<.06&&lS.x>3.3&&lS.x<5.6&&lS.y< -4.71+(lS.x-3.51)*.086)woody=1.;
        // 東の斜めの壁。写真にあった通気の格子（高さ 5.74〜7.00m）は、下の式で描き直す。
        bool eastS=lS.x>16.55&&nS.x>.8;
        if(eastS)woody=1.;
        float along=abs(nS.y)>abs(nS.x)?lS.x+6.6:lS.y;
        float upS=step(.6,abs(n.y));
        float bS=along/.224,idS=floor(bS),eS=.5-abs(fract(bS)-.5);
        float wS=fwidth(bS),fS=1.-smoothstep(.10,.55,wS);
        float seamS=1.-smoothstep(.016,.030+wS,eS);
        float rS=(P.y-1.52)/.51,qS=(.5-abs(fract(rS+.5)-.5))*.51,wY=fwidth(P.y);
        float rowS=1.-smoothstep(.006,.016+wY,qS);
        float nailS=(1.-smoothstep(.008,.024+wY,qS))*(1.-smoothstep(.03,.11+wS,eS));
        float toneS=noise2(vec2(idS*3.7+.5,floor(lS.y*.3)+7.5));
        float grainS=noise2(vec2(along*71.,P.y*2.1+idS*5.3))*.65+noise2(vec2(along*190.,P.y*5.))*.35;
        vec3 plankS=vec3(.825,.64,.49)*mix(1.,.90+.20*toneS,fS)*(1.+.13*(grainS-.5)*(1.-smoothstep(.2,1.6,wS*8.)));
        plankS=mix(plankS,plankS*vec3(1.03,.985,.95),toneS*fS);
        // 横の線は、庇より上の壁で強く、下の壁では釘の点だけが目立つ。
        float highS=smoothstep(2.62,2.75,P.y)*smoothstep(-1.6,-.6,lS.x);
        float markS=max(seamS*.70*fS,max(rowS*mix(.07,.30,highS),nailS*.42*fS));
        plankS*=1.-markS*(1.-upS);
        // 地面の近くだけ、わずかに湿りと汚れ。
        plankS*=1.-.07*exp(-5.*max(P.y,0.))*(1.-upS);
        base=mix(base,plankS,woody);
        if(bedS>.5){
          vec2 qB=lS*7.,cB=floor(qB);float mB=9.,iB=0.;
          for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 g=cB+vec2(float(i),float(j));float d=length(g+vec2(noise2(g*3.17+1.3),noise2(g*5.71+7.9))-qB);if(d<mB){mB=d;iB=noise2(g*2.3+4.4);}}
          float wB=1.-smoothstep(.3,1.5,fwidth(qB.x)+fwidth(qB.y));
          base=mix(vec3(.44,.41,.385),mix(vec3(.17,.155,.145),mix(vec3(.45,.42,.39),vec3(.66,.62,.58),iB),1.-smoothstep(.32,.56,mB)),wB);
        }
        if(flightS>.5){
          float yS=P.y<3.95?(P.y-.27)/.15:(P.y-4.02)/.15,fSt=fract(yS),wSt=fwidth(yS),stepS=floor(yS);
          float edgeS=smoothstep(.76-wSt,.76+wSt,fSt),legS=1.-smoothstep(.018,.026+fwidth(lS.y),abs(fract((lS.y+stepS*.31)/.92)-.5)*.92);
          base=mix(vec3(.035,.038,.036),vec3(.58,.655,.655),max(mix(edgeS,.26,smoothstep(.4,1.2,wSt)),legS*.8));
        }
        if(eastS&&P.y>5.74&&P.y<7.&&lS.y<1.45){
          float slatS=(P.y-5.74)/.1145,wL=fwidth(slatS),hS=abs(fract(slatS)-.5);
          float barS=smoothstep(.26-wL,.26+wL,hS);
          float postS=abs(fract((lS.y+6.55)/.875+.5)-.5)*.875;
          barS=max(mix(barS,.48,smoothstep(.35,.9,wL)),1.-smoothstep(.022,.034+fwidth(lS.y),postS));
          base=mix(vec3(.17,.12,.10),vec3(.60,.47,.38),barS);
        }
        // 戸口の横の面も壁と同じ木（納入事例と、動画の110秒）。
        if(lS.y>4.6&&lS.y<5.44&&abs(nS.x)>.8&&P.y>.03&&P.y<2.35&&lS.x>.0&&!eastS)base=vec3(.80,.60,.44)*(.93+.14*grainS);
        // 貝殻形の庇。前の壁より外側の青だけ。
        float shellS=step(5.5,lS.y)*step(1.9,P.y)*step(P.y,3.4)*smoothstep(1.25,1.6,base.b/max(base.r,.02));
        base=mix(base,vec3(.055,.45,.69)*(.94+.12*sampleGrit.r),shellS);
      }
    }`
