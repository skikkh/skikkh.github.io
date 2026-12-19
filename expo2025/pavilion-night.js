// 会期に確認した点灯状態のうち、外から見える箇所だけを既存の区画の配光へ反映。
// 夕刻の補間・雨天・露出・周辺地面・隣棟の照明は既設のまま。
const local=/* glsl */`
        if(building==61.){
          // コロンビア。地上から黄、青、赤に照らした場面。上部の館名は白。
          vec2 q=P.xz-vec2(178.717804,153.810165);
          float u=dot(q,vec2(.667382,.744715)),d=dot(q,vec2(-.744715,.667382));
          if(d>-.08&&abs(u)<10.17){
            vec3 ice=mix(vec3(1.,.872,.344),vec3(.024,.091,1.),smoothstep(-3.36,-1.66,u));
            ice=mix(ice,vec3(1.,.026,.054),smoothstep(2.18,4.09,u));
            float rise=.46+.51*(1.-smoothstep(.4,8.73,P.y));
            fixtures=mix(fixtures,ice*(base+.109)*rise,.93);
            if(P.y>8.88&&abs(d-1.193)<.021)fixtures+=1.75*vec3(.86,.936,1.)*base;
            // 99.37秒と107.27秒。向きの異なる面で透過光を変え、上の白い光を下へ落とす。
            if(P.y<8.88&&d>.04){
              float facing=abs(dot(n.xz,vec2(-.744715,.667382)));
              float panel=.63+.43*facing;
              float glint=pow(1.-clamp(abs(dot(view,n)),0.,1.),3.);
              // 3-56-0 各層の水平縁。膜面で隠れる位置と遠方で線を弱める。
              float joinDistance=abs(fract((P.y-.243)/.95+.5)-.5)*.95;
              float footprint21=max(.002,dist*.0013);
              float shade21=(1.-smoothstep(.004,.014+footprint21,joinDistance))*min(1.,.018/footprint21);
              fixtures=(fixtures*panel+ice*.064*glint)*(1.-.54*shade21);
              fixtures+=vec3(.20,.24,.33)*base*smoothstep(7.42,8.88,P.y)*facing;
            }
            float gate=min(abs(u+1.823),abs(u-5.463));
            if(gate<1.827&&P.y>.076&&P.y<3.68&&d<.04){
              // 9m以遠で一枚の面へ戻っても開口の位置を変えない。仕切りの幅は実体側と同じ。
              float h=P.y-.077;
              float edge=min(1.735-gate,min(h-.32,3.502-h));
              if(h<2.798)edge=min(edge,min(min(2.758-h,gate-.099),abs(gate-.865)-.07));
              else edge=min(edge,min(h-2.838,abs(gate-.863)-.029));
              float w=clamp(.0013*dist,.006,.089);
              float pane=smoothstep(-w,w,edge);
              vec3 warm=vec3(1.,.701,.467)*(.093+.49*base);
              warm+=vec3(1.,.771,.594)*pane*(.569+.247*smoothstep(1.445,2.98,h));
              // 入口の奥の光をガラス面に限定し、枠際の光量を落とす。
              float reveal21=1.-smoothstep(w,w+.088,edge);
              float glass21=pow(1.-clamp(abs(dot(n,view)),0.,1.),4.);
              warm=warm*(1.-.32*reveal21*pane)+ice*.091*glass21*pane;
              fixtures=mix(fixtures,warm,.97);
            }
          }
        }else if(building==60.){
          // ポルトガル。吊り綱より手前の実際の切り文字だけ。
          vec2 q=P.xz-vec2(221.682404,157.840469);
          float u=dot(q,vec2(.666623,.745395)),d=dot(q,vec2(-.745395,.666623));
          if(u>16.55&&u<22.66&&P.y>8.79&&P.y<10.99&&abs(d+.075*u-32.997)<.018)
            fixtures+=vec3(1.64,1.62,1.55)*base;
        }else if(building==33.){
          // ブルガリア。撮影者から左が白、中央が緑、右が赤。根元から立ち上がる光。
          vec2 q=P.xz-vec2(-286.45,15.12);
          float u=dot(q,vec2(.07565,.997132)),d=dot(q,vec2(-.997132,.07565));
          if(abs(u)<7.88&&d>-.38&&P.y>0.){
            vec3 band=mix(vec3(.878,.968,1.),vec3(.066,.94,.243),smoothstep(-3.17,-1.89,u));
            band=mix(band,vec3(1.,.022,.026),smoothstep(1.96,3.13,u));
            float up=.56+.62*(1.-smoothstep(.24,7.88,P.y));
            fixtures=mix(fixtures,band*(.076+.776*base)*up,.91);
            // 入口は正面格子より約30cm奥。左右の室内光は白と赤の実景を維持。
            if(d<-.29&&d>-.35&&P.y>.258&&P.y<2.676&&u>.139&&u<3.60){
              vec3 glass=mix(vec3(.82,.96,1.),vec3(1.,.59,.56),smoothstep(1.28,2.29,u));
              float h=P.y-.435;
              float rail=min(min(h,1.92-h),abs(h-.968)-.077);
              float jamb=min(min(u-.219,3.470-u),abs(u-1.858)-.275);
              float w=clamp(dist*.0012,.01,.078);
              fixtures=mix(fixtures,glass*(base*.85+.057+.718*smoothstep(-w,w,min(rail,jamb))),.97);
            }else if(d>-.05&&d<.005&&P.y>.262&&P.y<6.64&&u> -7.026&&u<7.13){
              fixtures+=band*up*(.121+.24*base);
            }
            if(d>1.518&&u>-.076&&u<3.79&&P.y>2.79&&P.y<3.46)
              fixtures+=vec3(1.46,1.42,1.36)*base;
          }
        }else if(building==65.){
          // クウェート。前庭に張り出す二つの翼の白い下面に限定。庇の器具の点灯は未特定。
          float d=dot(P.xz-vec2(99.24572,26.77737),vec2(-.304473,.952521));
          if(d>12.&&P.y>6.12&&n.y<-.08){
            float under=smoothstep(12.,32.,d)*smoothstep(.08,.44,-n.y);
            fixtures=mix(fixtures,vec3(1.,.935,.804)*(.105+.81*base),under*.97);
          }
        }else if(building==71.){
          // バーレーン正面。膜越しに梁の上から光が回る様子。側面は範囲外。木枠を含む正面の遠景にも同じ階高を使う。
          vec2 q=P.xz-vec2(110.23012,178.87381);
          float d=dot(q,vec2(.667059,.745005)),u=dot(q,vec2(.745005,-.667059));
          if(d>-.14&&d<.012&&P.y>.072&&u>-.015&&u<12.63&&abs(dot(n.xz,vec2(.667059,.745005)))>.96){
            float levels=min(min(abs(P.y-3.2),abs(P.y-5.84)),min(abs(P.y-8.71),abs(P.y-12.62)));
            float wash=.614+.76*exp(-1.79*levels);
            fixtures=mix(fixtures,vec3(1.,.686,.422)*wash*(.038+base),.79);
          }
        }else if(building==78.){
          // クラゲ館。中心の色光を残し、外側の木組の下を暖色に寄せる。
          float r=length(P.xz-vec2(4.75,109.22));
          if(P.y>5.6&&P.y<8.52&&r>7.8){
            fixtures=mix(fixtures,vec3(1.,.523,.209)*(.08+.66*base),smoothstep(7.8,13.8,r)*.8);
          }
        }`
export function pavilionNight(group,meshes){
 if(!['52','53','56','59','77'].includes(group))return
 const mark='fixtures=facadeLight(P,n,view,base,sampleGrit);'
 for(const m of meshes){
  if(m.userData.label!=='3-'+group+'-0'&&!/^(P20|P21|P27|P34|X03|S12) /.test(m.name))continue
  const mat=Array.isArray(m.material)?m.material[0]:m.material
  if(!mat?.defines?.FACADES||!mat.fragmentShader.includes(mark)||mat.fragmentShader.includes(local))continue
  mat.fragmentShader=mat.fragmentShader.replace(mark,mark+local)
  mat.needsUpdate=true
 }
}
