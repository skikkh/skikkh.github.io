// 中国館（48-2、P28）の近景の材質。離れて見る形は ext-g-china-far.js。
// 会場モデルの柱、曲がる壁、斜路、屋根の形はそのまま使い、貼ってあった写真だけを、部位ごとの素材に替える。写真の画素は一つも読まない。
// 根拠: 協会の360度実写 23-1・24-1・25-2（夕方）、設計者の公開写真（architecturephoto.net/232831。昼の01・02・05番、庭の14〜17番、夕方の22・25番）。
// 板の色は、昼の3枚の日なたの赤・緑・青の比（1:0.79:0.59）で決めた。夕方の写真の赤みは色に入れない。
// 板の幅0.80mは正面の竹簡の実測（bamboo-frame.js の boards）、柱の割り1.20mは柱列の間隔。
const finish=`
    if(mapped&&building==66.){
      vec2 q=U*1024.;
      #define IN48(a,b,c,d) (q.x>float(a)&&q.x<float(c)&&q.y>float(b)&&q.y<float(d))
      vec2 face=normalize(n.xz+vec2(1e-5,0.)),side=vec2(-face.y,face.x);
      float along=dot(P.xz,side);
      bool board=false;
      // 庭に面して曲がる四つの壁。円の中心と半径は会場モデルの断面から求めた（残差0.15m以内）。
      vec3 bows[4];
      bows[0]=vec3(65.131,52.246,15.185);bows[1]=vec3(73.153,27.792,15.686);bows[2]=vec3(76.670,9.462,12.832);bows[3]=vec3(83.290,-13.448,10.472);
      for(int i=0;i<4;i++){
        vec2 d=P.xz-bows[i].xy;float l=length(d);
        if(abs(l-bows[i].z)<.19&&abs(dot(d/l,face))>.93){along=atan(-d.y,-d.x)*bows[i].z+31.*float(i);board=true;}
      }
      bool top=abs(n.y)>.55;
      bool glass=IN48(749,820,767,846)||IN48(7,682,57,718)||IN48(450,540,455,606);
      bool film=IN48(72,770,266,822)||IN48(80,942,449,1010);
      bool black=IN48(0,796,48,812)||IN48(51,845,68,859)||IN48(0,864,36,874)||IN48(254,836,367,854)||IN48(324,866,450,908)||IN48(506,906,786,1024);
      bool deck=IN48(0,776,71,796)||IN48(0,875,65,916);
      bool rail=IN48(42,838,74,846)||IN48(80,874,192,902)||IN48(66,894,181,904)||IN48(188,861,325,873);
      bool hut=P.z< -30.2&&P.x<71.;
      float px=max(fwidth(along),.0008);
      float grainNear=1.-smoothstep(.012,.075,px);
      if(hut){
        // 北西の仮設の小屋。波板の向きだけを素材で描く。
        vec3 sheet=IN48(450,540,610,832)||IN48(506,845,560,906)?vec3(.13,.40,.66):IN48(606,810,697,906)?vec3(.20,.21,.22):vec3(.66,.68,.69);
        float rib=.5+.5*sin((top?along:P.y)*82.);
        base=sheet*(1.-.16*(rib-.5)*(1.-smoothstep(.01,.04,max(px,fwidth(P.y)))));
        gloss=.10;
      }else if(glass){
        // 帯窓。黒い細い方立と横桟。
        float m=abs(fract(along/1.05)-.5)*1.05,h=abs(fract((P.y-.10)/2.45)-.5)*2.45;
        float bar=max(smoothstep(.492-px,.492+px,m),smoothstep(1.196-px,1.196+px,h));
        base=mix(vec3(.062,.074,.086),vec3(.115,.112,.108),bar);
        gloss=mix(.42,.12,bar);
      }else if(film){
        if(n.y>.35){
          // 屋根の上。1.20mごとに茶色の細長い蓋と白い膜の帯が交互に渡る。
          float s=dot(P.xz-vec2(68.39,67.02),vec2(-.3043,.9526))/1.2003;
          float w=max(fwidth(s),.002),a=abs(fract(s)-.5);
          float cap=mix(smoothstep(.29-w,.29+w,a),.42,smoothstep(.25,.7,w));
          base=mix(vec3(.51,.495,.49),vec3(.42,.338,.302),cap)*(.95+.10*texture2D(grain,P.xz*.093).g);
          gloss=.08;
        }else{
          // 乳白の膜。裏からは透けた空の明るさが見える。
          film48=1.;
          base=vec3(.795,.785,.765)*(.965+.07*texture2D(grain,vec2(along*.41,P.y*.052)).g);
          gloss=.05;
        }
      }else if(black){
        base=vec3(.108,.105,.102)*(.93+.14*texture2D(grain,vec2(along,P.y+P.x)*.61).g);gloss=.10;
      }else if(deck||(n.y>.55&&P.y>.35)){
        // 斜路と回廊の床。暗い灰色の平らな仕上げ。
        base=vec3(.265,.270,.280)*(.90+.20*texture2D(grain,P.xz*.83).g);gloss=.06;
      }else if(rail){
        // 斜路の手すり。0.12mごとの縦の細い板。
        float s=along/.12,w=fwidth(s),a=abs(fract(s)-.5);
        float slat=mix(smoothstep(.24-w,.24+w,a),.5,smoothstep(.3,.8,w));
        base=mix(vec3(.17,.115,.085),vec3(.72,.565,.465),slat);gloss=.05;
      }else{
        // 竹の集成材。板ごとに繊維の始点と濃さを変え、板の合わせ目に細い影を入れる。
        float cut=.80,plank=board?floor(along/cut):floor(dot(P.xz,vec2(1.7,1.3)));
        vec2 start=fract(vec2(plank*.61803,plank*.41421));
        vec2 run=top?vec2(dot(P.xz,vec2(-.3043,.9526)),dot(P.xz,vec2(.9526,.3043))):vec2(along,P.y);
        float fiber=texture2D(grain,start+vec2(run.x*2.92,run.y*.118)).r;
        float fine=mix(.5,texture2D(grain,start.yx+vec2((run.x+.006*fiber)*12.5,run.y*.194)).g,grainNear);
        base=vec3(.765,.619,.535)*(.968+.188*fiber+vec3(.192,.247,.293)*(fine-.5));
        base*=.93+.14*fract(sin(plank*12.9898)*43758.5453);
        if(board){
          float e=cut*(.5-abs(fract(along/cut)-.5));
          float seam=(1.-smoothstep(.006,.012+px,e))*min(1.,.016/px);
          base*=1.-.62*seam;
          base*=1.-.10*(1.-smoothstep(.0,.05+px,e));
        }
        if(top&&n.y>.55)base=mix(vec3(.245,.215,.170),vec3(.165,.195,.110),smoothstep(.42,.62,texture2D(grain,P.xz*.17).g))*(.72+.56*texture2D(grain,P.xz*1.9).r);
        gloss=.071+.05*(fine-.5);
      }
    }else `
export function chinaNear(meshes){
 const done=new Set()
 let n=0
 for(const m of meshes)for(const t of [m.material].flat()){
  if(!t?.uniforms?.mapped?.value||m.userData.label!=='3-48-0'||done.has(t))continue
  done.add(t)
  const key='if(mapped)base=texture2D(tex,U).rgb;'
  if(t.fragmentShader.split(key).length!==2)throw Error('中国館の材質の式が合いません')
  t.fragmentShader=t.fragmentShader.replace(key,()=>finish.trimStart()+key)
  t.needsUpdate=true;n++
  // 膜を透ける日の光。素材の色は変えず、昼の光だけを足す。
  const flat='vec3 n=normalize(cross(dFdx(P),dFdy(P)));',end='if(any(isnan(result))'
  if(t.fragmentShader.split(flat).length!==2||t.fragmentShader.split(end).length!==2)throw Error('中国館の膜の式が合いません')
  t.fragmentShader=t.fragmentShader.replace(flat,()=>'float film48=0.; '+flat).replace(end,()=>'if(film48>.5)result=max(result,base*vec3(.86,.89,.93)*(1.-max(night,after))*(1.-.5*dusk));\n  '+end)
 }
 if(!n)throw Error('中国館の外壁が見つかりません')
}
