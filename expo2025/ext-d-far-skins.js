// 中央北の棟を離れて見る軽い形。縮んだ写真のにじみをやめ、近くで見る時と同じ素材の色に描き直す。
// 色は ext-d-skins.js（近景）の面積の広い順。暗い窓や口は、写真の濃い所を輪郭のはっきりした面に直して残す。
const v=a=>`vec3(${a.map(x=>x.toFixed(3)).join(',')})`
// [x0,z0,x1,z1, 壁, 濃い所, 屋根, 濃い所の境, 板の幅, 赤や木の色, その彩度の境]
const rows=[
 [62.4,-238.6,84.4,-194.6,[.665,.68,.69],[.20,.225,.25],[.80,.82,.82],.16,0],
 [16.6,-235.2,31.2,-224.6,[.60,.585,.55],[.19,.195,.205],[.70,.715,.72],.10,1.2],
 [31.2,-236.4,49.4,-195.6,[.092,.092,.096],[.092,.092,.096],[.70,.715,.72],.01,.91],
 [24.4,-224.6,31.2,-195.6,[.092,.092,.096],[.092,.092,.096],[.70,.715,.72],.01,.91],
 [78.4,-209.4,92.4,-191.6,[.646,.692,.714],[.13,.14,.15],[.826,.864,.871],.03,.9],
 [48.6,-186.4,87.4,-170.6,[.825,.64,.49],[.17,.15,.14],[.46,.44,.43],.13,.255],
 [11.6,-216.4,26.4,-197.6,[.49,.49,.482],[.12,.125,.13],[.70,.715,.72],.075,1.87],
 [-41.4,-166.4,-23.6,-147.6,[.045,.048,.058],[.045,.048,.058],[.70,.715,.72],.01,.95,[.42,.255,.215],.10],
 [-55.0,-167.4,-40.6,-145.6,[.93,.85,.745],[.16,.14,.125],[.83,.86,.865],.15,0],
 [24.6,-263.4,40.6,-250.4,[.060,.056,.062],[.050,.050,.056],[.70,.715,.72],.01,.30],
 [-73.4,-169.4,-55.0,-138.6,[.376,.384,.396],[.263,.255,.271],[.596,.655,.682],.12,1.86,[.70,.535,.315],.24]
]
// D12 トルコ館の黒い棟（区画5）も同じ決まりで描く
export function farSkins(meshes){
 for(const o of meshes){
  const m=o.material,at='float lambert=sat(dot(n,sun));'
  if(!m?.fragmentShader?.includes(at)||m.fragmentShader.includes('farSkinD'))continue
  m.fragmentShader=m.fragmentShader.replace(at,`
  { // farSkinD
   vec3 wallF=vec3(0.),darkF,roofF,hueF=vec3(0.);float cutF=0.,wideF=0.,satF=9.;
   ${rows.map(([x0,z0,x1,z1,w,d,r,c,p,h,s],i)=>`${i?'else ':''}if(P.x>${x0.toFixed(1)}&&P.x<${x1.toFixed(1)}&&P.z>${z0.toFixed(1)}&&P.z<${z1.toFixed(1)}){wallF=${v(w)};darkF=${v(d)};roofF=${v(r)};cutF=${c.toFixed(3)};wideF=${p.toFixed(3)};${h?`hueF=${v(h)};satF=${s.toFixed(3)};`:''}}`).join('\n   ')}
   if(cutF>0.&&P.y>.08){
    float lumF=dot(base,vec3(.3,.5,.2)),aaF=clamp(fwidth(lumF)*.7,.004,.05),warmF=base.r-base.b;
    float yawF=floor(atan(n.x,-n.z)/.0872665+.5)*.0872665,alongF=dot(P.xz,vec2(cos(yawF),sin(yawF)));
    vec3 toneF=wallF;
    if(wideF>0.){float qF=alongF/wideF,wF=max(fwidth(qF),1e-4);toneF*=1.-.40*(1.-smoothstep(.006,.006+wF,abs(fract(qF+.5)-.5)))*min(1.,.012/wF);}
    toneF=mix(toneF,hueF,smoothstep(satF-.01,satF+.01,warmF));
    // らぽっぽファームの2階の正面。両脇の茶色の横桟と窓2組（位置は近景と、来場者の写真3枚）。日よけの上は生成り
    vec2 bF=P.xz-vec2(-32.331,-156.347);float nF=dot(n.xz,vec2(.08318684,-.99653397)),lF=dot(bF,vec2(.99653397,.08318684)),mF18=step(abs(cutF-.01),.001)*step(abs(satF-.10),.001);
    if(mF18>.5){
     if(n.y>.7&&P.y<3.7)roofF=vec3(.86,.81,.68);
     if(nF<-.8&&P.y>2.9){lumF=1.;toneF=wallF;
      if(P.y>3.65&&P.y<5.86){
       if((lF>-5.50&&lF<-3.62)||(lF>4.58&&lF<6.50))toneF=hueF*(1.-.45*step(.72,fract(P.y/.11))*(1.-smoothstep(.3,.8,fwidth(P.y/.11))));
       else if((lF>-3.56&&lF<.18)||(lF>.74&&lF<4.55)){float cF=lF<.4?-1.69:2.645,eF=abs(lF-cF),aF2=max(fwidth(lF),.004);toneF=mix(vec3(.235,.245,.24),vec3(.70,.70,.68),max(1.-smoothstep(.025,.025+aF2,eF),smoothstep(1.80-aF2,1.80,eF)));}
      }
     }
    }
    // まねき食品。横張りの板、正面の画面と提灯の窓、1階の3つの口、裏の灰色の板（位置は近い形と event-walls.js の寸法）
    if(abs(cutF-.15)<.0001){
     vec2 mkF=P.xz-vec2(-48.117,-156.751);float mkX=dot(mkF,vec2(.99625432,.08647161)),mkZ=dot(mkF,vec2(-.08647161,.99625432)),mkN=dot(n.xz,vec2(-.08647161,.99625432));
     if(n.y>.7&&P.y<3.7)roofF=vec3(.90,.885,.84);
     if(mkN<-.8)toneF=vec3(.667,.659,.643);
     else{
      float qK=P.y/.143,wK=fwidth(qK);lumF=1.;toneF*=1.-.60*mix(.10,smoothstep(.90-wK*.5,.90+wK*.5,fract(qK)),1.-smoothstep(.25,.8,wK));
      if(mkN>.8&&mkZ>5.2&&mkZ<5.8){
       if(abs(mkX)<1.53&&P.y>4.11&&P.y<10.97)toneF=vec3(.25,.245,.25);
       else if(P.y>4.26&&P.y<6.93&&((mkX>-5.35&&mkX<-2.08)||(mkX>2.10&&mkX<5.38))){vec2 lK=vec2(mkX-(mkX<0.?-3.76:3.77),P.y-5.45);toneF=mix(vec3(.55,.63,.62),vec3(.78,.84,.835),step(pow(abs(lK.x)/.90,3.)+pow(abs(lK.y)/1.15,3.),1.));}
       else if(P.y<2.42&&((mkX>-4.43&&mkX<-2.44)||abs(mkX)<.94||(mkX>2.47&&mkX<4.69)))toneF=vec3(.17,.14,.115);
      }
      if(mkZ>5.8)toneF=vec3(.875,.776,.655);
     }
    }
    toneF=mix(darkF,toneF,smoothstep(cutF-aaF,cutF+aaF,lumF));
    // アゼルバイジャン館の外側の面は、白い直交と45度の格子越しに奥が見える（az-facade.js と同じ間隔）
    vec2 azF=P.xz-vec2(69.757835,-234.61142);float uF=dot(azF,vec2(-.16132155,.98690190)),vF=dot(azF,vec2(-.98690190,-.16132155));
    if(abs(cutF-.16)<.0001&&uF<38.1&&(vF>-.2||vF<-13.58||((uF<20.||uF>37.3)&&abs(dot(n.xz,vec2(-.16132155,.98690190)))>.8))&&P.y>.4){
     float sF=abs(dot(n.xz,vec2(-.16132155,.98690190)))>.8?-vF:uF;vec2 gF=vec2(sF,11.964-P.y);
     vec4 kF=vec4(gF/vec2(.2263,.225),(gF.x+gF.y)/.3192,(gF.x-gF.y)/.3192),wF=max(fwidth(kF)*.74,vec4(1e-4));
     vec4 mF=mix(clamp(.5+(vec4(.073)-abs(fract(kF+.5)-.5))/wF,0.,1.),vec4(.146),smoothstep(vec4(.26),vec4(.84),wF)),oF=1.-mF;
     float aF=1.-oF.x*oF.y*oF.z*oF.w;
     toneF=pow(mix(pow(wallF*.62,vec3(2.5)),pow(vec3(.80,.805,.815),vec3(2.5)),aF),vec3(.4));
    }else if(abs(cutF-.16)<.0001&&uF>20.&&uF<37.3&&vF<-.2&&vF>-13.58&&P.y<7.5&&abs(n.y)<.5){
     // 西と南の弧の中は、街の線画がある灰色のガラス
     float paneF=fract(alongF/1.32);toneF=vec3(.40,.42,.435)*(1.-.30*(1.-smoothstep(.03,.03+fwidth(alongF)/1.32,abs(paneF-.5))));
    }
    // モナコ館の店の屋上。茶色の床と三日月形の緑（向きと形は ext-d-monaco-garden.js）
    if(abs(cutF-.01)<.0001&&abs(wideF-.30)<.0001&&n.y>.7&&P.y>3.4&&P.y<5.8){
     vec2 oF=P.xz-vec2(32.6,-256.2);if(length(oF)<3.6){oF=vec2(oF.x*.37461+oF.y*.92718,oF.y*.37461-oF.x*.92718)+vec2(32.6,-256.2);
      roofF=length(oF-vec2(33.115,-256.616))<2.127&&length(oF-vec2(34.5876,-266.0530))>10.519?vec3(.24,.30,.13):vec3(.47,.40,.36);}
    }
    // スシローの屋根の太陽電池。近い形と同じ並び
    if(abs(satF-.24)<.0001&&n.y>.7&&P.y>2.2){
     vec2 pF=P.xz-vec2(-70.0,-157.1);pF=vec2(pF.x*.99673+pF.y*.08081,pF.y*.99673-pF.x*.08081)/vec2(8.3,14.2);
     if(min(pF.x,pF.y)>0.&&max(pF.x,pF.y)<1.){vec2 gF=pF*vec2(7.,8.),hF=min(fract(gF),1.-fract(gF)),kF=fwidth(gF);roofF=mix(vec3(.10,.115,.15),roofF,1.-min(smoothstep(.09,.09+max(kF.x,.01),hF.x),smoothstep(.09,.09+max(kF.y,.01),hF.y)));}
    }
    base=(n.y>.7&&P.y>2.2?roofF:toneF)*(.95+.10*texture2D(grain,vec2(alongF,P.y)*.13).g);gloss=.04;
   }
  }
  ${at}`)
  m.needsUpdate=true
 }
}
