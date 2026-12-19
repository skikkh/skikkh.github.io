// E11 46-11。06OC95992C・D の戸枠を間口方向に再投影。内周を向く点を基準にし、Cの建具はBに対して奥へ約35cm。
const edges={
 B:[.012,.622,1.559,1.767,2.561,3.608,3.812,4.599,5.315],
 C:[.376,.973,1.908,2.118,2.918,3.958,4.165,4.952,5.662],
 A:[.002,.594,1.497,1.721,2.506,3.556,3.761,4.550,5.264]
}
export function entrance({block,face,quad},letter,p,key,j,w,sign,h){
 const stops=edges[key],a=stops[0],end=stops[8]
 const edgeColor=0x584f50,black=0x1b191e
 // 控えと天端。A・B・Cの文字の周りは無窓。92-3及び夜景で中央のガラスより暗い。
 block(p,-.339,a+.026,-.018,2.427,-.17,.041,0x332f34,10)
 block(p,end-.018,w+.663,-.018,2.427,-.39,.041,0x332f34,10)
 block(p,-.339,w+.663,2.427,h+.152,-.168,.037,0x29262c,10)
 block(p,a,end,.007,.124,-.133,.033,edgeColor,11,.16)
 block(p,a,end,2.384,2.427,-.142,.046,edgeColor,11,.18)
 for(const k of [0,3,6]){
   const l=stops[k],c=stops[k+1],r=stops[k+2]
   // 見付け、ガラス押縁と引き手の奥行きを別にする。
   for(const [s,t] of [[l,c],[c,r]]){
     face(p,s+.029,t-.029,.114,2.398,-.055,0x22232b,4,j===2?0:1)
     for(const u of [s+.036,t-.036]){
       block(p,u-.009,u+.009,.117,2.386,-.065,-.026,black,10)
     }
   }
   block(p,c-.028,c+.028,.119,2.391,-.129,.017,edgeColor,11,.22)
   const U=c+.107
   block(p,U-.014,U+.014,.777,1.541,.052,.081,0xc0b9ae,11,.64)
   for(const y of [.818,1.497])block(p,U-.014,U+.014,y-.016,y+.016,-.061,.057,0x756e68,11,.51)
   for(const u of [l,r]){
     block(p,u-.035,u+.035,.118,2.412,-.133,.023,edgeColor,11,.22)
     // 正面に出ている縦金物。銀色の稜線を正面の細い立ち上がりと分ける。
     block(p,u-.022,u+.022,.374,2.405,.021,.073,0x837a78,11,.36)
     for(const y of [.976,1.682,2.322]){
       block(p,u-.023,u+.023,y-.049,y+.049,.071,.086,0xbab1aa,11,.54)
     }
   }
   if(k<6)block(p,r+.034,stops[k+3]-.034,.113,2.389,-.156,.016,0x443e41,11,.14)
 }
 const mid=(stops[2]+stops[6])*.5, s=.015+j*.319
 const u=(d,y)=>p(mid+sign*d,y,.045)
 letter.quad(u(-.276,2.553),u(.276,2.553),u(.276,3.105),u(-.276,3.105),0xffffff,[s,.022,s+.288,.31])
}

// 公式89-0、92-2、92-3 と夜間 839.253・849.266 秒。反射は色・強さの近似。実写の貼り込みなし。
export const jambLight=`
    }else if(U.x>9.5&&U.x<10.5){
      float ambient11=.73+.17*(1.-smoothstep(2.38,3.47,P.y));
      result=base*vec3(.97,.91,1.03)*ambient11*mix(.85,.54,e11Night);
    }else if(U.x>10.5&&U.x<11.5){
      float g11=clamp(abs(dot(view,n)),0.,1.);
      float gloss11=.27+.22*(1.-g11)+.30*smoothstep(.22,.89,abs(e11Ray.x));
      vec3 bounce11=mix(vec3(1.02,.92,.89),vec3(.69,.82,.98),e11Night);
      result=base*gloss11*bounce11*(.56+U.y*.93)+bounce11*U.y*pow(max(0.,1.-abs(e11Ray.y-.08)),7.);
`
export const glassLight=`
      float edge11=clamp(1.-abs(dot(n,view)),0.,1.);
      float horizon11=smoothstep(-.16,.0,e11Ray.y)*(1.-smoothstep(.0,.21,e11Ray.y));
      // 屋外へ抜ける視線を庇先で切る。3枚の戸から外縁へ向かう反射線をXZ平面で求める。
      float b11=dot(e11Local,e11Ray.xz);
      float a11=max(.002,dot(e11Ray.xz,e11Ray.xz));
      float l11=(sqrt(max(0.,b11*b11+a11*max(0.,1487.-dot(e11Local,e11Local))))-b11)/a11;
      float ceiling11=U.y>.5?mix(3.57,3.18,smoothstep(353.,362.,P.x)):3.20;
      float head11=P.y+e11Ray.y*l11;
      float front11=(1.-smoothstep(ceiling11-.28,ceiling11+.1,head11))*smoothstep(-.04,.42,head11);
      float back11=clamp(1.-smoothstep(-.16,.16,b11/38.6),0.,1.);
      float sky11=smoothstep(.005,.116,e11Ray.y)*front11*(1.-back11);
      horizon11*=front11;

      float veil11=dot(sampleGrit-.5,vec3(.007));
      vec3 pane11=vec3(.061,.053,.064)+vec3(.16,.135,.139)*edge11*edge11;
      pane11+=vec3(.181,.196,.22)*horizon11*(.32+.44*front11)+vec3(.17,.16,.14)*sky11;
      float top11=1.-smoothstep(.44,2.42,P.y);
      vec3 interior11=mix(vec3(.221,.291,.34),vec3(.60,.746,.83),top11)*(.92+.08*U.y)*(.88+.12*front11);
      result=mix(pane11,interior11,e11Night)*(.69+.31*smoothstep(.11,.26,P.y))+veil11;
`
