import"./piece-A77SPRIR.js";import*as T7 from"./lib/three.module.min.js";var n=Math.hypot(.367,.93);var C=.367/n;var S=.93/n;var ORIGIN=[-16.434,150.559];var TURN=[C,S];var LEVEL=.24;var toLocal=(x,z)=>{const a=x-ORIGIN[0],b=z-ORIGIN[1];return[S*b-C*a,-S*a-C*b]};var ROOM={u:-6.325,v:-7.395,half:4.405,top:9,glass:6.03,cell:8.81/6};var LAMP={floor:4.305,ceil:4.29};var DOOR={west:-4.069,south:-13.03,width:1.05,room:-6.055,roomWidth:1,roomTop:2.46,leaf:.53};var STAGE={high:1.92,north:[-14.57,-13.14],east:[-15.65,-14.22],arc:[-10.77,-11.89,2.35]};var STAIR={tread:.301,rise:.16,north:-4.56,east:-3.44,steps:11};var POST={at:1.86,hole:1.718,open:.25,half:.2,cap:.38,low:7.66,mid:8.01,high:8.9};var SLIM={low:6.042,high:6.212,deep:.24};var SLAB={wide:1.92,low:.19,high:2.43,deep:.28};var within=(x,a,b)=>x>=a&&x<=b;function levelAt(u,v){if(v>-.74&&v<1&&within(u,-5.3,-2.8)){if(within(u,-4.43,v>.32?-3.8:-3.72))return 0;return v<.1?false:void 0}if(u>.5&&u<2.25&&within(v,-14.2,-11.9)){if(within(v,-13.38,-12.68))return 0;return u<1.1?false:void 0}if(u<-15.25||u>1.1||v<-16.3||v>.1)return;if(v>-2.36)return within(u,-12.88,-2.13)&&v<=-.73?0:false;if(v>-3.2){if(within(u,-12.88,-11.02))return 0;return within(u,-6.31,-5.8)?0:false}if(u>-10.72&&u<-1.93&&v>-11.79){if(!within(u,-10.48,-2.17)||v<-11.55)return false;if(v>-3.76&&(Math.abs(u+6.585)<.24||Math.abs(u+5.525)<.24))return false;if(v>-3.24)return within(u,-6.31,-5.8)?0:false;return Math.hypot(u-ROOM.u,v-ROOM.v)<1.17?false:0}if(u>-2.18){if(u<-1.72)return within(v,-13.88,-12.98)?0:v<-14.02&&u<-2.12&&v>-15.45?0:false;return within(v,-13.88,-12.33)&&u<=.5?0:false}if(u<-14.37||v<-15.45)return false;const[cu,cv,r]=STAGE.arc,{high}=STAGE;if(u<cu&&v<cv){const d=Math.hypot(u-cu,v-cv);return d<r-.2?0:d>r+.2?high:false}if(u<cu){if(within(u,-12.94,-10.95))return 0;if(v>STAIR.north+.06)return within(u,-14.37,-10.95)?0:false;if(u>-13.34)return false;return climb(STAIR.north-v)}if(within(v,-14.02,-12.02))return 0;if(u>STAIR.east+.06)return v<-12.02?0:false;if(v>-14.42)return false;return climb(STAIR.east-u)}function climb(run){if(run<=0)return 0;return STAIR.rise*Math.min(STAIR.steps+1,Math.floor(run/STAIR.tread)+1)}function floorAt(x,z){if(x<-19||x>5||z<135||z>160)return;const[u,v]=toLocal(x,z),h=levelAt(u,v);return typeof h==="number"?h+LEVEL:h}import*as T from"./lib/three.module.min.js";var KIND={paint:0,carpet:1,steel:2,nose:3,lens:4,louver:5,plaster:6,cloth:7,door:8};var navy=[.02,.04,.064];var black=[.01,.013,.018];var steel=[.03,.033,.042];var taupe=[.155,.144,.142];function builder(){const pos=[],nor=[],rgb=[],spec=[],uv=[],ix=[];function point(p,n2,o,a,b){pos.push(...p);nor.push(...n2);rgb.push(...o.c);spec.push(o.k||0,o.z||0,o.w||0,o.e||0);uv.push(a,b);return pos.length/3-1}function quad(a,b,c,d,o,at=[0,0]){const e=b.map((x2,i)=>x2-a[i]),f2=d.map((x2,i)=>x2-a[i]),g=c.map((x2,i)=>x2-a[i]);const m=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];const l=Math.hypot(...m)||1,n2=m.map(x2=>x2/l),w=Math.hypot(...e)||1,x=e.map(q=>q/w);const along=q=>q[0]*x[0]+q[1]*x[1]+q[2]*x[2];const y=[n2[1]*x[2]-n2[2]*x[1],n2[2]*x[0]-n2[0]*x[2],n2[0]*x[1]-n2[1]*x[0]];const rise=q=>q[0]*y[0]+q[1]*y[1]+q[2]*y[2];const k=point(a,n2,o,at[0],at[1]);point(b,n2,o,at[0]+w,at[1]);point(c,n2,o,at[0]+along(g),at[1]+rise(g));point(d,n2,o,at[0]+along(f2),at[1]+rise(f2));ix.push(k,k+1,k+2,k,k+2,k+3)}function tri(a,b,c,o){const n2=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize().toArray();ix.push(point(a,n2,o,0,0),point(b,n2,o,1,0),point(c,n2,o,0,1))}function box2(u0,u1,y0,y1,v0,v1,o,faces="nsewtb"){const f2=x=>faces.includes(x);if(f2("s"))quad([u1,y0,v1],[u1,y0,v0],[u1,y1,v0],[u1,y1,v1],o,[-v1,y0]);if(f2("n"))quad([u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0],o,[v0,y0]);if(f2("w"))quad([u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1],o,[u0,y0]);if(f2("e"))quad([u1,y0,v0],[u0,y0,v0],[u0,y1,v0],[u1,y1,v0],o,[-u1,y0]);if(f2("t"))quad([u0,y1,v1],[u1,y1,v1],[u1,y1,v0],[u0,y1,v0],o,[u0,-v1]);if(f2("b"))quad([u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1],o,[u0,v0])}function bar(a,b,w,h,o){const d=b.map((x2,i)=>x2-a[i]),l=Math.hypot(...d),x=d.map(q=>q/l);let s=Math.abs(x[1])>.98?[1,0,0]:[x[2],0,-x[0]];const m=Math.hypot(...s);s=s.map(q=>q/m);const t=[s[1]*x[2]-s[2]*x[1],s[2]*x[0]-s[0]*x[2],s[0]*x[1]-s[1]*x[0]].map(q=>-q);const at=(p,i,j)=>p.map((q,k)=>q+s[k]*w*.5*i+t[k]*h*.5*j);const A=[at(a,-1,-1),at(a,1,-1),at(a,1,1),at(a,-1,1)],B=[at(b,-1,-1),at(b,1,-1),at(b,1,1),at(b,-1,1)];const flip=(x[1]*s[2]-x[2]*s[1])*t[0]+(x[2]*s[0]-x[0]*s[2])*t[1]+(x[0]*s[1]-x[1]*s[0])*t[2]>0;for(let i=0;i<4;i++){const j=(i+1)%4;if(flip)quad(A[i],A[j],B[j],B[i],o);else quad(A[j],A[i],B[i],B[j],o)}if(flip){quad(A[3],A[2],A[1],A[0],o);quad(B[0],B[1],B[2],B[3],o)}else{quad(A[0],A[1],A[2],A[3],o);quad(B[3],B[2],B[1],B[0],o)}}function tube(path,r,sides,o,cap=true){const V2=q=>new T.Vector3(...q),pts=path.map(V2);let ref=new T.Vector3(0,1,0),last;pts.forEach((p,i)=>{const d=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize();if(!i&&Math.abs(d.y)>.9)ref.set(1,0,0);const a=ref.clone().addScaledVector(d,-ref.dot(d)).normalize(),b=d.clone().cross(a);ref=a.clone();const R=Array.isArray(r)?r[i]:r,row=[];for(let j=0;j<sides;j++){const t=j/sides*Math.PI*2,m=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t));row.push(point(p.clone().addScaledVector(m,R).toArray(),m.toArray(),o,j/sides,i))}if(last)for(let j=0;j<sides;j++){const k=(j+1)%sides;ix.push(last[j],last[k],row[j],last[k],row[k],row[j])}if(cap&&(i===0||i===pts.length-1)){const n2=d.clone().multiplyScalar(i?1:-1).toArray(),c=point(p.toArray(),n2,o,.5,.5);const rim=row.map((_,j)=>point(pos.slice(row[j]*3,row[j]*3+3),n2,o,0,0));for(let j=0;j<sides;j++){const k=(j+1)%sides;i?ix.push(c,rim[j],rim[k]):ix.push(c,rim[k],rim[j])}}last=row})}function geometry(){const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setAttribute("spec",new T.Float32BufferAttribute(spec,4));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1));g.computeBoundingSphere();return g}return{quad,tri,box:box2,bar,tube,geometry,get size(){return ix.length/3}}}var west=-2.99;var south=-1.92;var deck=STAGE.high;var sky=6.35;var arc=(t,r=STAGE.arc[2])=>[STAGE.arc[0]-r*Math.cos(t),STAGE.arc[1]-r*Math.sin(t)];function edgeLine(offset=0,step=.24){const out=[],r=STAGE.arc[2]+offset,n0=STAGE.north[1]-offset,e0=STAGE.east[1]-offset;const v0=STAIR.north-STAIR.tread*STAIR.steps,u0=STAIR.east-STAIR.tread*STAIR.steps;for(let v=v0;v>STAGE.arc[1]+.01;v-=step)out.push([n0,v]);const m=Math.ceil(r*Math.PI/2/step);for(let i=0;i<=m;i++)out.push(arc(i/m*Math.PI/2,r));const n2=Math.ceil((u0-STAGE.arc[0])/step);for(let i=1;i<=n2;i++)out.push([STAGE.arc[0]+(u0-STAGE.arc[0])*i/n2,e0]);return out}function aisles(){const b=builder(),{box:box2,quad,bar,tube}=b;const paint={c:navy},dark={c:black,k:KIND.cloth},frame={c:steel,k:KIND.steel},rug={c:[.06,.088,.105],k:KIND.carpet};const lens=(z=0,e=1)=>({c:[1,.93,.82],k:KIND.lens,z,e});const[nu,nf]=STAGE.north,[ev,ef]=STAGE.east;quad([nu,0,west],[nu,0,ev],[nu,sky,ev],[nu,sky,west],paint,[-west,0]);quad([nu,0,ev],[south,0,ev],[south,sky,ev],[nu,sky,ev],paint,[nu,0]);quad([-13.09,0,west],[nu,0,west],[nu,sky,west],[-13.09,sky,west],paint,[13.09,0]);const brow=-2.45;quad([-10.81,2.05,brow],[-13.09,2.05,brow],[-13.09,sky,brow],[-10.81,sky,brow],paint,[10.81,2.05]);quad([-13.09,2.05,brow],[-13.09,2.05,west],[-13.09,sky,west],[-13.09,sky,brow],paint,[-brow,2.05]);quad([-10.81,2.05,west],[-10.81,2.05,brow],[-10.81,sky,brow],[-10.81,sky,west],paint,[west,2.05]);quad([-10.73,0,west],[-10.81,0,west],[-10.81,sky,west],[-10.73,sky,west],paint,[10.73,0]);quad([-13.09,sky,west],[-10.81,sky,west],[-10.81,sky,brow],[-13.09,sky,brow],dark,[0,0]);quad([south,0,ev],[south,0,-14.09],[south,sky,-14.09],[south,sky,ev],paint,[ev,0]);quad([south,2.78,-14.09],[south,2.78,-11.8],[south,sky,-11.8],[south,sky,-14.09],paint,[-14.09,2.78]);quad([nu,sky,ev],[-10.73,sky,ev],[-10.73,sky,west],[nu,sky,west],dark,[0,0]);quad([-10.73,sky,ev],[south,sky,ev],[south,sky,-11.8],[-10.73,sky,-11.8],dark,[0,0]);quad([nu,0,west],[-10.735,0,west],[-10.735,0,ev],[nu,0,ev],rug,[nu,-west]);quad([-10.735,0,-11.805],[south,0,-11.805],[south,0,ev],[-10.735,0,ev],rug,[-10.735,11.805]);const rim=edgeLine(),lip=edgeLine(-.035);let run=0;for(let i=1;i<rim.length;i++){const[a,c]=rim[i-1],[d,e]=rim[i],l=Math.hypot(d-a,e-c);quad([a,0,c],[d,0,e],[d,1.68,e],[a,1.68,c],paint,[run,0]);const[f2,g]=lip[i-1],[h2,k]=lip[i];quad([f2,1.66,g],[h2,1.66,k],[h2,2,k],[f2,2,g],frame,[run,1.66]);quad([f2,2,g],[h2,2,k],[d,2,e],[a,2,c],frame,[run,0]);quad([a,1.66,c],[d,1.66,e],[h2,1.66,k],[f2,1.66,g],frame,[run,0]);quad([d,deck,e],[a,deck,c],[a,2,c],[d,2,e],frame,[run,0]);const north=i<=rim.findIndex(p=>p[1]<=STAGE.arc[1]),o={...rug,w:deck};const outer=([x,y])=>{if(y>STAGE.arc[1])return[nu,y];if(x>STAGE.arc[0])return[x,ev];const p=x-STAGE.arc[0],q=y-STAGE.arc[1],s=Math.min((nu-STAGE.arc[0])/Math.min(p,-1e-6),(ev-STAGE.arc[1])/Math.min(q,-1e-6));return[STAGE.arc[0]+p*s,STAGE.arc[1]+q*s]};const A=outer([a,c]),B=outer([d,e]);const flat=(p,q,r,s)=>{const k2=[p,q,r,s].map(([x,y])=>[x,deck,y]);quad(k2[0],k2[1],k2[2],k2[3],o,[0,0])};if(Math.abs(A[0]-nu)<1e-4&&Math.abs(B[1]-ev)<1e-4&&Math.abs(B[0]-nu)>1e-4){flat([a,c],[d,e],B,[nu,ev]);flat([a,c],[nu,ev],A,A)}else flat([a,c],[d,e],B,A);run+=l}run=0;for(let i=1,next=.3;i<lip.length;i++){const[a,c]=lip[i-1],[d,e]=lip[i],l=Math.hypot(d-a,e-c);while(next<=run+l){const t=(next-run)/l,x=a+(d-a)*t,y=c+(e-c)*t,m=[-(e-c)/l,(d-a)/l];bar([x,1.67,y],[x,1.98,y],.012,.07,frame);next+=.95}run+=l}const flight=(start,put)=>{for(let k=1;k<=STAIR.steps+1;k++){const s=start-STAIR.tread*(k-1),y=STAIR.rise*k;put(s,y,k<=STAIR.steps)}};const nose={c:[.46,.5,.53],k:KIND.nose};flight(STAIR.north,(v,y,tread)=>{quad([nu,y-STAIR.rise,v],[nf,y-STAIR.rise,v],[nf,y-.03,v],[nu,y-.03,v],{...paint,w:y-STAIR.rise},[0,0]);box2(nu,nf-.03,y-.03,y,v-.045,v+.012,{...nose,w:y-STAIR.rise},"wtb");if(tread)quad([nu,y,v-.045],[nf-.03,y,v-.045],[nf-.03,y,v-STAIR.tread],[nu,y,v-STAIR.tread],{...rug,w:y},[0,0])});flight(STAIR.east,(u,y,tread)=>{quad([u,y-STAIR.rise,ef],[u,y-STAIR.rise,ev],[u,y-.03,ev],[u,y-.03,ef],{...paint,w:y-STAIR.rise},[0,0]);box2(u-.045,u+.012,y-.03,y,ev,ef-.03,{...nose,w:y-STAIR.rise},"stb");if(tread)quad([u-STAIR.tread,y,ef-.03],[u-.045,y,ef-.03],[u-.045,y,ev],[u-STAIR.tread,y,ev],{...rug,w:y},[0,0])});const top=STAIR.tread*STAIR.steps,slope=STAIR.rise/STAIR.tread;{const a=STAIR.north,z=a-top;quad([nf+.02,0,a],[nf+.02,0,z],[nf+.02,deck,z],[nf+.02,.24,a],paint,[0,0]);quad([nf-.03,0,z],[nf-.03,0,a],[nf-.03,.24,a],[nf-.03,deck+.08,z],paint,[0,0]);quad([nf+.02,.24,a],[nf+.02,deck,z],[nf-.03,deck,z],[nf-.03,.24,a],frame,[0,0]);quad([nf-.03,0,a],[nf+.02,0,a],[nf+.02,.24,a],[nf-.03,.24,a],paint,[0,0]);const b2=STAIR.east,y=b2-top;quad([y,0,ef+.02],[b2,0,ef+.02],[b2,.24,ef+.02],[y,deck,ef+.02],paint,[0,0]);quad([b2,0,ef-.03],[y,0,ef-.03],[y,deck+.08,ef-.03],[b2,.24,ef-.03],paint,[0,0]);quad([y,deck,ef+.02],[b2,.24,ef+.02],[b2,.24,ef-.03],[y,deck,ef-.03],frame,[0,0]);quad([b2,0,ef+.02],[b2,0,ef-.03],[b2,.24,ef-.03],[b2,.24,ef+.02],paint,[0,0])}const rail={c:[.02,.021,.024],k:KIND.steel},wood={c:[.075,.042,.026],k:KIND.steel};const crest=edgeLine(.02,.1);for(let i=1;i<crest.length;i++){const[a,c]=crest[i-1],[d,e]=crest[i];bar([a,2.72,c],[d,2.72,e],.05,.012,rail);if(i%4===1)bar([a,2.03,c],[d,2.03,e],.03,.01,rail)}crest.forEach(([a,c],i)=>{const post=i%12===0||i===crest.length-1;bar([a,1.96,c],[a,2.715,c],post?.032:.009,post?.032:.009,rail)});const climb2=(start,at)=>{const low=at(start-.02),high=at(start-top);bar([low[0],.16+.8,low[1]],[high[0],deck+.8,high[1]],.055,.018,wood);for(let i=0;i<=33;i++){const s=start-.02-(top-.02)*i/33,[x,y]=at(s),h2=.16+slope*(start-s),post=i%11===0;bar([x,h2+.06,y],[x,h2+.79,y],post?.03:.009,post?.03:.009,rail)}};climb2(STAIR.north,s=>[nf+0,s]);climb2(STAIR.east,s=>[s,ef]);const h=(a,c,w,d,o)=>{const up=Math.abs(c[1]-a[1])>.2&&Math.hypot(c[0]-a[0],c[2]-a[2])<.01;if(up){const side=o.side||"u",f2=.014;const[x,,y]=a,e=(p,q,r,s)=>box2(x+p,x+q,a[1],c[1],y+r,y+s,o,"nsew");if(side==="u"){e(-w/2,w/2,-d/2,-d/2+f2);e(-w/2,w/2,d/2-f2,d/2);e(-.006,.006,-d/2,d/2)}else{e(-d/2,-d/2+f2,-w/2,w/2);e(d/2-f2,d/2,-w/2,w/2);e(-d/2,d/2,-.006,.006)}return}const lift=(p,k)=>[p[0],p[1]+k,p[2]];bar(lift(a,d/2),lift(c,d/2),w,.016,o);bar(lift(a,-d/2),lift(c,-d/2),w,.016,o);bar(a,c,.012,d,o)};const line=nf-.06;h([line,4.35,west],[line,4.35,ef-.06],.2,.4,frame);h([line,4.35,ef-.06],[south,4.35,ef-.06],.2,.4,frame);for(const[v,x]of[[-8.1,"u"],[-10.9,"u"]])h([line,deck,v],[line,sky,v],.2,.2,{...frame,side:x});for(const u of[-7.13,-9.83])h([u,deck,ef-.06],[u,sky,ef-.06],.2,.2,{...frame,side:"v"});h([line,deck,ef-.06],[line,sky,ef-.06],.2,.2,{...frame,side:"u"});for(const v of[-8.1,-10.9])h([line,2.08,-9.45],[line,4.15,v+(v>-9?-.12:.12)],.12,.13,frame);for(const u of[-7.13,-9.83])h([-8.43,2.08,ef-.06],[u+(u>-8?-.12:.12),4.15,ef-.06],.12,.13,frame);box2(line-.17,line+.17,2,2.16,-9.62,-9.28,frame);box2(-8.6,-8.26,2,2.16,ef-.23,ef+.11,frame);box2(-11.09,-10.735,6.06,sky,-11.8,west,dark,"nb");box2(-10.9,-10.735,5.99,6.06,-11.8,west,frame,"nb");box2(-11.09,south,6.06,sky,-12.16,-11.805,dark,"enb");box2(-10.9,south,5.99,6.06,-11.97,-11.805,frame,"enb");box2(-10.84,-10.735,0,.075,-11.9,west,frame,"nt");box2(-10.84,south,0,.075,-11.91,-11.805,frame,"et");for(const v of[-8.3,-9.5,-11.2])quad([nf+.004,.13,v+.3],[nf+.004,.13,v-.3],[nf+.004,.65,v-.3],[nf+.004,.65,v+.3],{c:[.03,.033,.04],k:KIND.louver},[0,0]);quad([-12.62,sky-.006,-8.95],[-12.02,sky-.006,-8.95],[-12.02,sky-.006,-8.25],[-12.62,sky-.006,-8.25],{c:[.05,.054,.062],k:KIND.louver},[0,0]);const pipe={c:[.05,.053,.06],k:KIND.steel};tube([[-11.8,6,west],[-11.8,6,-12.9]],.024,8,pipe);tube([[-11.8,6,-12.9],[south,6,-12.9]],.024,8,pipe);for(const v of[-4.4,-7.2,-10,-12.4])tube([[-11.8,6,v],[-11.8,sky,v]],.009,5,pipe,false);for(const u of[-9.6,-7,-4.4])tube([[u,6,-12.9],[u,sky,-12.9]],.009,5,pipe,false);const speaker=(u,v,a)=>{const c=Math.cos(a),s=Math.sin(a),at=(x,y,z)=>[u+c*x-s*z,y,v+s*x+c*z],o={c:[.045,.047,.052],k:KIND.steel};bar(at(0,5.98,0),at(0,5.84,0),.03,.03,o);bar(at(0,5.76,-.13),at(0,5.7,.15),.2,.17,o);bar(at(0,5.704,.146),at(0,5.7,.156),.16,.13,{c:[.1,.105,.115],k:KIND.steel})};speaker(-11.8,-8.85,.2);speaker(-11.8,-11.6,.2);speaker(-8.4,-12.9,1.4);speaker(-5.2,-12.9,1.4);const spot=(u,v,y,z,e,r=.045)=>{const o=lens(z,e),n2=12;for(let i=0;i<n2;i++){const p=i/n2*Math.PI*2,q=(i+1)/n2*Math.PI*2,a=x=>[u+r*Math.cos(x),y-.004,v+r*Math.sin(x)],c=x=>[u+(r+.017)*Math.cos(x),y-.003,v+(r+.017)*Math.sin(x)];quad([u,y-.004,v],a(p),a(q),a(q),o);quad(a(p),c(p),c(q),a(q),{c:[.16,.16,.17],k:KIND.steel,z})}};for(const v of[-6.3,-9.35,-10.5])spot(-12.5,v,sky,0,.55);for(const u of[-8.9,-6.2,-3.4])spot(u,-13.6,sky,0,.55);return{b,spot}}function lobbies({b,spot}){const{box:box2,quad,bar}=b;const wall2={c:taupe,k:KIND.plaster,z:1},lid={c:[.62,.6,.585],k:KIND.plaster,z:1},rug={c:[.12,.115,.115],k:KIND.carpet,z:1};const dark={c:[.018,.018,.021],z:1},top=2.05,out=-.53,inn=-2.545;const[da,db]=[DOOR.west-DOOR.width/2,DOOR.west+DOOR.width/2];quad([da,0,out],[-13.09,0,out],[-13.09,top,out],[da,top,out],wall2,[-da,0]);quad([south,0,out],[db,0,out],[db,top,out],[south,top,out],wall2,[-south,0]);quad([db,2,out],[da,2,out],[da,top,out],[db,top,out],wall2,[0,2]);const jamb={c:[.022,.022,.025],k:KIND.door,z:1};quad([da,0,-.02],[da,0,out],[da,2,out],[da,2,-.02],jamb,[0,0]);quad([db,0,out],[db,0,-.02],[db,2,-.02],[db,2,out],jamb,[0,0]);quad([da,2,out],[db,2,out],[db,2,-.02],[da,2,-.02],jamb,[0,0]);quad([da,0,-.02],[db,0,-.02],[db,0,out],[da,0,out],rug,[da,0]);quad([da,-.034,.24],[db,-.034,.24],[db,0,-.02],[da,0,-.02],{c:[.05,.05,.053],k:KIND.nose,z:1},[0,0]);quad([-10.81,0,inn],[-7.06,0,inn],[-7.06,top,inn],[-10.81,top,inn],wall2,[-10.81,0]);quad([-5.05,0,inn],[south,0,inn],[south,top,inn],[-5.05,top,inn],wall2,[-5.05,0]);quad([-10.81,0,west],[-10.81,0,inn],[-10.81,top,inn],[-10.81,top,west],wall2,[0,0]);quad([-13.09,0,out],[-13.09,0,west],[-13.09,top,west],[-13.09,top,out],wall2,[-out,0]);quad([south,0,inn],[south,0,out],[south,top,out],[south,top,inn],wall2,[inn,0]);quad([-10.81,top,inn],[south,top,inn],[south,top,out],[-10.81,top,out],lid,[-10.81,inn]);quad([-13.09,top,-2.45],[-10.81,top,-2.45],[-10.81,top,out],[-13.09,top,out],lid,[-13.09,-2.45]);quad([-13.09,0,out],[south,0,out],[south,0,inn],[-13.09,0,inn],rug,[-13.09,-out]);quad([-13.09,0,inn],[-10.81,0,inn],[-10.81,0,west],[-13.09,0,west],rug,[-13.09,-inn]);const a=-7.06,c=-5.05,p=DOOR.room-DOOR.roomWidth/2,q=DOOR.room+DOOR.roomWidth/2,back=-2.93,hi=DOOR.roomTop;quad([a,0,inn],[a,0,back],[a,top,back],[a,top,inn],dark,[0,0]);quad([c,0,back],[c,0,inn],[c,top,inn],[c,top,back],dark,[0,0]);quad([a,top,back],[c,top,back],[c,top,inn],[a,top,inn],dark,[0,0]);quad([a,0,back],[p,0,back],[p,top,back],[a,top,back],dark,[0,0]);quad([q,0,back],[c,0,back],[c,top,back],[q,top,back],dark,[0,0]);quad([a,0,inn],[c,0,inn],[c,0,west],[a,0,west],rug,[a,-inn]);const casing={c:[.02,.021,.024],k:KIND.steel,z:1};quad([p,0,back],[p,0,west],[p,hi,west],[p,hi,back],casing,[0,0]);quad([q,0,west],[q,0,back],[q,hi,back],[q,hi,west],casing,[0,0]);quad([q,top,west+.03],[p,top,west+.03],[p,hi,west+.03],[q,hi,west+.03],dark,[0,0]);for(const u of[-12.1,-10.2,-8.2,-6.05,-4.07,-2.7])spot(u,-1.55,top,1,.9,.05);const lid2=2.78,E=-14.09,W=-12.12,end=.5,[sa,sb]=[DOOR.south-DOOR.width/2,DOOR.south+DOOR.width/2];const slate={c:[.105,.102,.104],k:KIND.plaster,z:2},ink={c:[.02,.022,.04],k:KIND.cloth,z:2},mat={c:[.235,.22,.205],k:KIND.carpet,z:2},night={c:[.016,.016,.019],z:2};quad([south,0,E],[end,0,E],[end,lid2,E],[south,lid2,E],slate,[south,0]);quad([end,0,W],[south,0,W],[south,lid2,W],[end,lid2,W],{...night,k:KIND.plaster},[-end,0]);quad([south,lid2,E],[end,lid2,E],[end,lid2,W],[south,lid2,W],night,[south,E]);quad([south,0,W],[end,0,W],[end,0,E],[south,0,E],mat,[south,-W]);quad([end,0,sb],[end,0,W],[end,lid2,W],[end,lid2,sb],night,[0,0]);quad([end,0,E],[end,0,sa],[end,lid2,sa],[end,lid2,E],night,[0,0]);quad([end,2,sa],[end,2,sb],[end,lid2,sb],[end,lid2,sa],night,[0,2]);const gate={c:[.022,.022,.025],k:KIND.door,z:2};quad([end,0,sa],[.96,0,sa],[.96,2,sa],[end,2,sa],gate,[0,0]);quad([.96,0,sb],[end,0,sb],[end,2,sb],[.96,2,sb],gate,[0,0]);quad([end,2,sa],[.96,2,sa],[.96,2,sb],[end,2,sb],gate,[0,0]);quad([end,0,sb],[.96,0,sb],[.96,0,sa],[end,0,sa],mat,[end,-sb]);quad([.96,0,sb],[1.2,-.012,sb],[1.2,-.012,sa],[.96,0,sa],{c:[.05,.05,.053],k:KIND.nose,z:2},[0,0]);box2(-2,south,0,sky,-12.79,-11.8,{...ink,z:0},"ne");quad([-1.92,0,-11.8],[-1.92,0,-12.79],[-1.92,lid2,-12.79],[-1.92,lid2,-11.8],ink,[0,0]);for(const u of[-1.35,-.25])spot(u,-12.55,lid2,2,1.2,.05);leaf(b,[db+.03,0,.03],[db+.42,0,.95],1,1);leaf(b,[1.01,0,sa-.03],[1.995,0,sa-.204],-1,2)}function leaf(b,a,c,side,z){const{bar,quad}=b,d=[c[0]-a[0],0,c[2]-a[2]],l=Math.hypot(...d),x=d.map(q=>q/l),n2=[x[2]*side,0,-x[0]*side];const at=(s,y,k)=>[a[0]+x[0]*s+n2[0]*k,y,a[2]+x[2]*s+n2[2]*k];const o={c:[.028,.028,.031],k:KIND.door,z},seal={c:[.008,.008,.009],z},metal={c:[.3,.3,.31],k:KIND.nose,z};bar(at(0,1,0),at(l,1,0),.075,1.96,o);for(const k of[-.04,.04]){bar(at(.03,1,k),at(.055,1,k),.008,1.9,seal);bar(at(l-.055,1,k),at(l-.03,1,k),.008,1.9,seal);bar(at(l-.1,.88,k*2),at(l-.1,1.18,k*2),.022,.022,metal);for(const y of[.9,1.16])bar(at(l-.1,y,k),at(l-.1,y,k*2),.016,.016,metal)}for(const y of[.24,1,1.76])bar(at(-.012,y-.06,.03),at(-.012,y+.06,.03),.03,.03,metal)}function roomLeaves(b){const{box:box2}=b,{room,roomWidth,roomTop,leaf:w}=DOOR;for(const s of[-1,1]){const u=room+s*(roomWidth/2+.03);const pale={c:[.56,.53,.52],k:KIND.plaster,z:3},edge={c:[.012,.012,.014],k:KIND.door,z:3};box2(u-.03,u+.03,.012,roomTop-.012,west-w,west+0,edge,"ewtb");const inner=s<0?"s":"n",o=u-s*.031;if(inner==="s")b.quad([o,.012,west],[o,.012,west-w],[o,roomTop-.012,west-w],[o,roomTop-.012,west],pale,[0,0]);else b.quad([o,.012,west-w],[o,.012,west],[o,roomTop-.012,west],[o,roomTop-.012,west-w],pale,[0,0]);for(const y of[.35,1.25,2.12])box2(u-s*.05-.012,u-s*.05+.012,y-.07,y+.07,west-w+.03,west-w+.08,{c:[.22,.22,.23],k:KIND.nose,z:3})}}import*as T2 from"./lib/three.module.min.js";var f=x=>{const s=String(+x.toFixed(6));return s.includes(".")||s.includes("e")?s:s+"."};var SURFACE={floor:0,ceil:1,mirror:2,glass:3,slab:4,skirt:5,cube:6};var CUBE=.75;var PLACE=`
uniform float captureFloor;
vec3 hall(vec3 p){
  vec2 a=vec2(p.x-(${f(ORIGIN[0])}),p.z-(${f(ORIGIN[1])}));
  return vec3(-${f(TURN[0])}*a.x+${f(TURN[1])}*a.y,p.y-${f(LEVEL)},-${f(TURN[1])}*a.x-${f(TURN[0])}*a.y);
}
`;var NOISE=`
float hash(vec2 p){
  vec3 q=fract(vec3(p.x,p.y,p.x)*.1031);
  q+=dot(q,vec3(q.y,q.z,q.x)+33.33);
  return fract((q.x+q.y)*q.z);
}
`;var BEND=NOISE+`
vec2 warp(float a,float y,float id){
  float c=(a+${f(ROOM.half)})/${f(ROOM.cell)},i=floor(c),k=y>${f(ROOM.glass)}?7.:0.;
  float j=hash(vec2(i+id*13.,k+1.)),l=hash(vec2(i+id*13.,k+5.));
  return vec2((j-.5)*.0052+(c-i-.5)*(.0058+.004*l),(l-.5)*.0040+(fract(y/3.015)-.5)*.0024*(j-.2));
}
`;var VERTEX=PLACE+`
attribute vec4 spec;
varying vec3 P;
varying vec3 L;
varying vec3 N;
varying vec3 tone;
varying vec4 kind;
varying vec2 U;
uniform mat4 place;
#ifdef LINKS
uniform mat4 links[LINKS];
#endif
#ifdef ECHO
uniform vec4 pane;
varying vec3 I;
`+BEND+`
#endif
void main(){
  mat4 own=place;
  #ifdef LINKS
  own=place*links[int(spec.w+.5)];
  #endif
  vec4 at=own*vec4(position,1.);
  L=at.xyz;
  N=mat3(own)*normal;
  tone=color;kind=spec;U=uv;
  vec4 world=modelMatrix*at;
  P=world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
  #ifdef ECHO
  // 鏡に映る腕。鏡像の位置へ投影し、奥行きだけを鏡の面へ置く。前後の順は面の手前のごく薄い層で保つ。
  vec3 eye=hall(cameraPosition);
  float e=dot(pane.xyz,eye)-pane.w,s=dot(pane.xyz,L)-pane.w,t=e/max(e+s,.0001);
  vec3 image=L-2.*s*pane.xyz,on=mix(eye,image,t)-vec3(${f(ROOM.u)},0.,${f(ROOM.v)});
  if(abs(pane.y)<.5){
    // 面のたわみで像がずれる分を、壁の計算と同じ式で加える。
    bool ns=abs(pane.x)>.5;
    vec2 bend=warp(ns?on.z:on.x,on.y,ns?(pane.x<0.?1.:2.):(pane.z<0.?3.:4.));
    float slip=2.*s;
    image.y-=bend.y*slip;
    if(ns)image.z-=bend.x*slip;else image.x-=bend.x*slip;
  }
  I=image;
  vec4 far=projectionMatrix*viewMatrix*modelMatrix*vec4(image,1.),near=projectionMatrix*viewMatrix*modelMatrix*vec4(mix(eye,image,t*.994),1.);
  float a=near.z/near.w,b=far.z/far.w;
  gl_Position=e>.02?vec4(far.xy,(a+.0055*(b-a))*far.w,far.w):vec4(2.,2.,2.,1.);
  #endif
  // 外装の鏡膜は自分を隠して周囲を写す。その視点では館内も写さない。
  vec3 probe=cameraPosition-vec3(-31.56,4.19,158.43);
  if(dot(probe,probe)<.0004)gl_Position=vec4(2.,2.,2.,1.);
}`;var FILM=`
vec3 film(vec3 c){
  c=pow(max(c,vec3(0.)),vec3(.4545));
  // .7までは変えず、LEDの白が飽和する手前でなだらかに頭打ちにする。
  vec3 over=max(c-.7,vec3(0.));
  return min(c,vec3(.7))+.3*(1.-exp(-over/.3));
}
`;var H=f(ROOM.half);var CELL=f(ROOM.cell);var TOP=f(ROOM.top);var GLASS=f(ROOM.glass);var AT=f(POST.at);var MIRROR="vec3(.880,.872,.846)";var PANE="vec3(.588,.583,.565)";var FILMED="vec3(.945,.955,.930)";var CLEAR="vec3(.36,.40,.405)";var box=(c,h)=>`block(o,v,vec3(${c.map(f)}),vec3(${h.map(f)}))`;var BLACK=`
// 腕の黒い塗装。上下のLEDの明るさを鈍く返し、面の向きで稜線が見える。
vec3 paintBlack(vec3 at,vec3 n,vec3 ray,vec3 base){
  vec2 c=vec2(at.x-(${f(ROOM.u)}),at.z-(${f(ROOM.v)}));
  vec3 up=textureLod(ceilMap,clamp((c+vec2(n.x,n.z)*3.)/8.66+.5,0.,1.),7.).rgb*power.y;
  vec3 low=textureLod(floorMap,clamp((c+vec2(n.x,n.z)*4.)/8.61+.5,0.,1.),7.).rgb*power.x*.6+up*.22;
  vec3 lit=mix(low,up,.5+.5*n.y)*.8+.10*(up+low);
  vec3 r=reflect(ray,n),sheen=mix(low,up,smoothstep(-.35,.35,r.y));
  float g=.045+.50*pow(1.-min(1.,abs(dot(ray,n))),5.);
  return base*lit+sheen*g*.5;
}
`;var TRACE=`
uniform sampler2D floorMap,ceilMap,sideMap,slabMap;
uniform vec4 slabPose;
uniform vec3 cubeAt;
uniform mat3 cubeTurn;
uniform vec4 arm[11];
uniform vec4 power;
uniform float porch;

float seam(float x,float thin,float soft){
  float a=abs(fract(x/${CELL}+.5)-.5)*${CELL};
  return (1.-smoothstep(thin*.5,thin*.5+soft*.8+.0004,a))*min(1.,1.4*thin/(soft+.0004));
}
// 床はLEDの上のハーフミラー。浅い角度ほど映り込みが勝ち、下のLEDは見えなくなる。
float skim(float y){
  float g=1.-min(1.,abs(y));
  return .52+.45*g*g*g*g*g;
}
vec3 floorLight(vec2 p,vec3 d,float w){
  vec2 h=vec2(d.x,d.z)/max(length(vec2(d.x,d.z)),.0001);
  float s=w/max(abs(d.y),.04);
  vec2 a=vec2(-h.y,h.x)*w,b=h*s;
  vec2 uv=p/${f(LAMP.floor*2)}+.5;
  vec3 c=textureGrad(floorMap,uv,a/${f(LAMP.floor*2)},b/${f(LAMP.floor*2)}).rgb;
  vec2 soft=abs(a)+abs(b);
  c*=1.-.86*max(seam(p.x+${H},.006,soft.x),seam(p.y+${H},.006,soft.y));
  float edge=max(abs(p.x),abs(p.y));
  c*=1.-smoothstep(${f(LAMP.floor)}-.002,${f(LAMP.floor)}+.002+max(soft.x,soft.y)*.5,edge);
  return c*power.x*(1.-skim(d.y))*2.083;
}
// 床の縁の黒い枠は映り込まない。
float floorEdge(vec2 p,float soft){
  return 1.-.96*smoothstep(${f(LAMP.floor)}-.002,${f(LAMP.floor)}+.002+soft*.5,max(abs(p.x),abs(p.y)));
}
vec3 ceilLight(vec2 p,vec3 d,float w){
  vec2 h=vec2(d.x,d.z)/max(length(vec2(d.x,d.z)),.0001);
  float s=w/max(abs(d.y),.04);
  vec2 a=vec2(-h.y,h.x)*w,b=h*s;
  vec2 uv=p/${f(LAMP.ceil*2)}+.5;
  vec3 c=textureGrad(ceilMap,uv,a/${f(LAMP.ceil*2)},b/${f(LAMP.ceil*2)}).rgb;
  vec2 soft=abs(a)+abs(b);
  c*=1.-.8*max(seam(p.x+${H},.004,soft.x),seam(p.y+${H},.004,soft.y));
  float edge=max(abs(p.x),abs(p.y));
  c*=1.-smoothstep(${f(LAMP.ceil)}-.002,${f(LAMP.ceil)}+.002+max(soft.x,soft.y)*.5,edge);
  // 腕を吊る天井の開口。
  vec2 q=abs(p-vec2(${f(POST.hole)}));
  c*=smoothstep(${f(POST.open)}-.004,${f(POST.open)}+.004+w,max(q.x,q.y));
  // LEDは真下より斜めの方がわずかに暗い。
  return c*power.y*(.80+.20*abs(d.y));
}
vec3 slabLight(vec2 p,float along,float w){
  vec2 uv=vec2(p.x/${f(SLAB.wide)}+.5,(p.y-${f(SLAB.low)})/${f(SLAB.high-SLAB.low)});
  vec3 c=textureGrad(slabMap,uv,vec2(w/max(along,.08),0.)/${f(SLAB.wide)},vec2(0.,w)/${f(SLAB.high-SLAB.low)}).rgb;
  vec2 rim=vec2(${f(SLAB.wide/2)}-abs(p.x),min(p.y-${f(SLAB.low)},${f(SLAB.high)}-p.y));
  return c*power.z*smoothstep(.004,.009+w,min(rim.x,rim.y));
}
// 回廊のLED面。北の壁の西端から北東の隅を回り、東の壁の南端まで一枚の帯として持つ。
vec3 sideLight(float s,float y,float w){
  vec2 uv=vec2(s,(y-2.21)/2.25);
  vec3 c=textureGrad(sideMap,uv,vec2(w/25.09,0.),vec2(0.,w/2.25)).rgb;
  vec2 rim=vec2(min(s,1.-s)*25.09,min(y-2.21,4.46-y));
  return c*power.w*smoothstep(-.004-w,.004+w,min(rim.x,rim.y));
}
// ガラスの向こう。LED面、ステージと階段の縁、暗い壁までを平面で解く。p は室の中心を原点とする。
vec3 beyond(vec3 p,vec3 d,float w,float cone,vec3 mist){
  bool east=abs(p.z)>abs(p.x);
  float go=max(.0001,east?-d.z:-d.x),side=east?p.x:p.z,run=east?d.x:d.z;
  float t=3.84/go,y=p.y+d.y*t,a=side+run*t;
  float near=p.y+d.y*2.41/go,bars=side+run*2.41/go;
  // ステージの縁の高さ。二つの階段は西と南の端へ向かって下がる。
  float deck=1.92*clamp((2.86-bars)/3.31,0.,1.);
  float s=east?.5+(a+8.245)/25.08:.5*(4.295-a)/12.55;
  w+=t*cone;
  // 艶のない濃紺の壁。展示の光が届いてもほとんど黒い。
  vec3 c=vec3(.0085,.0115,.0165)*mist*(.4+.6*smoothstep(.5,5.,y))*(near<deck?.45:1.);
  float open=smoothstep(deck+.05,deck+.09+w,near);
  c=mix(c,sideLight(s,y,w/max(go,.12)),open*step(2.2,y)*step(y,4.47)*step(0.,s)*step(s,1.));
  // 手すりの縦桟と笠木、柱。遠くでは平均の明るさになる。
  float rail=smoothstep(deck+.06,deck+.08,near)*(1.-smoothstep(deck+.79,deck+.81+w,near))*step(.02,deck);
  float fine=smoothstep(.05,.02,w);
  float bar=1.-smoothstep(.004,.006+w,abs(fract(bars*10.)-.5)*.1);
  c*=1.-rail*mix(.13,bar,fine)*.92;
  c*=1.-.9*smoothstep(.03+w,.01,abs(near-deck-.80))*step(.02,deck);
  vec2 post=abs(vec2(bars+.705,bars-2.095));
  float dark=1.-smoothstep(.1,.105+w,min(post.x,post.y));
  c*=1.-.95*dark*step(deck+.08,near);
  // V字の筋交い。
  float lean=abs(abs(bars-.65)-1.38*clamp((near-2.08)/2.07,0.,1.));
  c*=1.-.93*(1.-smoothstep(.065,.07+w,lean))*step(2.05,near)*step(near,4.15);
  c*=1.-.9*(1.-smoothstep(.2,.205+w,abs(near-4.35)));
  return c;
}
float capsule(vec3 o,vec3 d,vec3 a,vec3 b,float r){
  vec3 ba=b-a,oa=o-a;
  float A=dot(ba,ba),bd=dot(ba,d),bo=dot(ba,oa),od=dot(d,oa),oo=dot(oa,oa);
  float k=A-bd*bd,m=A*od-bo*bd,c=A*oo-bo*bo-r*r*A,h=m*m-k*c;
  if(h<0.)return 1000.;
  float t=(-m-sqrt(h))/max(k,.000001),y=bo+t*bd;
  if(y>0.&&y<A)return t>.0005?t:1000.;
  vec3 e=y<=0.?oa:o-b;
  m=dot(d,e);c=dot(e,e)-r*r;h=m*m-c;
  if(h<0.)return 1000.;
  t=-m-sqrt(h);
  return t>.0005?t:1000.;
}
float block(vec3 o,vec3 v,vec3 c,vec3 h){
  vec3 a=(c-o)/v,b=h/abs(v),lo=a-b,hi=a+b;
  float n=max(max(lo.x,lo.y),lo.z),m=min(min(hi.x,hi.y),hi.z);
  return n<m&&n>.0005?n:1000.;
}
// 天井から下がる腕。二度目以降の反射では、太さの違う棒の連なりで十分に区別できる。
float machine(vec3 o,vec3 d){
  // 先に全体を囲む球で外れる光線を捨てる。
  vec3 q=o-vec3(1.45,6.4,1.45);
  float b=dot(q,d),h=b*b-dot(q,q)+3.4;
  if(h<0.||(b>0.&&dot(q,q)>3.4))return 1000.;
  float t=capsule(o,d,arm[0].xyz,arm[1].xyz,arm[0].w);
  t=min(t,capsule(o,d,arm[1].xyz,arm[2].xyz,arm[1].w));
  t=min(t,capsule(o,d,arm[2].xyz,arm[3].xyz,arm[2].w));
  t=min(t,capsule(o,d,arm[3].xyz,arm[4].xyz,arm[3].w));
  t=min(t,capsule(o,d,arm[4].xyz,arm[5].xyz,arm[4].w));
  t=min(t,capsule(o,d,arm[5].xyz,arm[6].xyz,arm[5].w));
  t=min(t,capsule(o,d,arm[7].xyz,arm[8].xyz,arm[7].w));
  t=min(t,capsule(o,d,arm[9].xyz,arm[10].xyz,arm[9].w));
  return t;
}
// own：0なら最初の反射から腕を数える。1なら最初の一回だけ省く（形状から直接描いた鏡像を重ねるため）。
vec3 inside(vec3 o,vec3 d,float far,float cone,vec3 mist,int own){
  vec3 sum=vec3(0.),pass=vec3(1.);
  bool alive=true;
  vec2 mono=vec2(slabPose.x,slabPose.y);
  for(int i=0;i<STEPS;i++){
    vec3 v=vec3(abs(d.x)<.00001?.00001:d.x,abs(d.y)<.00001?.00001:d.y,abs(d.z)<.00001?.00001:d.z);
    float tx=((v.x>0.?${H}:-${H})-o.x)/v.x,tz=((v.z>0.?${H}:-${H})-o.z)/v.z;
    float ty=((v.y>0.?${TOP}:0.)-o.y)/v.y;
    float t=min(max(0.,min(tx,tz)),max(0.,ty));
    int hit=ty<=tx&&ty<=tz?(v.y>0.?1:0):(tx<tz?2:3);
    float high=max(o.y,o.y+v.y*t);
    // モノリス。
    vec3 a=vec3(mono.x*o.x+mono.y*o.z,o.y-${f(SLAB.high/2)},mono.x*o.z-mono.y*o.x);
    vec3 b=vec3(mono.x*v.x+mono.y*v.z,v.y,mono.x*v.z-mono.y*v.x);
    b=vec3(abs(b.x)<.00001?.00001:b.x,b.y,abs(b.z)<.00001?.00001:b.z);
    vec3 half_=vec3(${f(SLAB.wide/2)},${f(SLAB.high/2)},${f(SLAB.deep/2)});
    vec3 e=-a/b,g=half_/abs(b),lo=e-g,hi=e+g;
    float enter=max(max(lo.x,lo.y),lo.z),leave=min(min(hi.x,hi.y),hi.z);
    if(enter>.0005&&enter<leave&&enter<t){t=enter;hit=4;}
    // 宙のミラーキューブ。
    vec3 m=cubeTurn*(o-cubeAt),n=cubeTurn*v;
    n=vec3(abs(n.x)<.00001?.00001:n.x,abs(n.y)<.00001?.00001:n.y,abs(n.z)<.00001?.00001:n.z);
    vec3 e2=-m/n,g2=vec3(${f(CUBE)})/abs(n),lo2=e2-g2,hi2=e2+g2;
    float enter2=max(max(lo2.x,lo2.y),lo2.z),leave2=min(min(hi2.x,hi2.y),hi2.z);
    if(enter2>.0005&&enter2<leave2&&enter2<t){t=enter2;hit=5;}
    if(high>5.1&&(i>0||own==0)){
      float r=machine(o,v);
      if(r<t){t=r;hit=6;}
    }
    if(high>${f(POST.low)}){
      float r=${box([POST.at,(POST.low+POST.mid)/2,POST.at],[POST.cap,(POST.mid-POST.low)/2,POST.cap])};
      if(r<t){t=r;hit=7;}
      r=${box([POST.at,(POST.mid+POST.high)/2,POST.at],[POST.half,(POST.high-POST.mid)/2,POST.half])};
      if(r<t){t=r;hit=8;}
    }
    vec3 p=o+v*t;
    far+=t;
    float w=far*cone;
    if(hit==1){sum+=pass*ceilLight(vec2(p.x,p.z),v,w);alive=false;break;}
    if(hit==0){
      sum+=pass*floorLight(vec2(p.x,p.z),v,w);
      pass*=vec3(1.,.995,.975)*skim(v.y)*floorEdge(vec2(p.x,p.z),w/max(abs(v.y),.04));
      d=vec3(v.x,abs(v.y),v.z);
      o=vec3(p.x,.0002,p.z);
    }else if(hit==2||hit==3){
      bool ns=hit==2;
      float s=ns?p.z:p.x,side=ns?v.x:v.z;
      float soft=w/max(abs(side),.05);
      vec2 bend=warp(s,p.y,ns?(side>0.?1.:2.):(side>0.?3.:4.));
      float joint=seam(s+${H},.007,soft);
      vec3 keep=${MIRROR};
      if(side<0.){
        // ガラスの上端に載る細長い箱。下面は黒く、手前の面は鏡。
        float yb=p.y-v.y*${f(SLIM.deep)}/max(-side,.05);
        if(max(yb,p.y)>${f(SLIM.low)}&&min(yb,p.y)<${f(SLIM.high)}){
          float c=(s+${H})/${CELL},i0=floor(c);
          if(abs(c-i0-.5)<.48&&(ns?i0<.5||i0>4.5:i0>3.5)){
            if(yb<${f(SLIM.low)}){sum+=pass*mist*.03;alive=false;break;}
            keep*=.86;joint=0.;
          }
        }
        if(p.y<${GLASS}){
          // 合わせガラス。透けた回廊を足して、半分ほどを返す。
          sum+=pass*${CLEAR}*(1.-joint)*beyond(p,v,w,cone,mist);
          keep=${PANE};
        }
      }
      // 展示室の入口。開いた扉の間から、灯の付いた西の回廊の壁が見える。
      if(!ns&&side>0.&&abs(p.x-(${f(DOOR.room-ROOM.u)}))<.5&&p.y<${f(DOOR.roomTop)}){
        float y=p.y+v.y*2.4/max(v.z,.05);
        sum+=pass*(p.y>2.05-.2*v.y?vec3(.004):y>2.05?vec3(.42,.38,.35)*porch:vec3(.20,.175,.165)*porch*(.55+.45*smoothstep(-.2,1.9,y)));
        alive=false;break;
      }
      pass*=keep*(1.-.93*joint);
      pass*=1.-.93*(1.-smoothstep(.012,.014+soft,abs(p.y-${GLASS})))*min(1.,.03/(soft+.0001))*(side<0.?1.:0.);
      if(ns)d=vec3(-v.x,v.y+2.*bend.y*abs(v.x),v.z+2.*bend.x*abs(v.x));
      else d=vec3(v.x+2.*bend.x*abs(v.z),v.y+2.*bend.y*abs(v.z),-v.z);
      d=normalize(d);
      o=vec3(clamp(p.x,-${H}+.0002,${H}-.0002),p.y,clamp(p.z,-${H}+.0002,${H}-.0002));
    }else if(hit==4){
      vec3 q=a+b*t;
      if(lo.z>=lo.x&&lo.z>=lo.y&&q.y+${f(SLAB.high/2)}>${f(SLAB.low)}){
        sum+=pass*slabLight(vec2(q.x,q.y+${f(SLAB.high/2)}),abs(b.z),w);
        alive=false;break;
      }
      // 側面と下端の裾は暗い鏡。
      vec3 c=b;
      if(lo.z>=lo.x&&lo.z>=lo.y)c=vec3(b.x,b.y,-b.z);
      else if(lo.x>=lo.y)c=vec3(-b.x,b.y,b.z);
      else c=vec3(b.x,-b.y,b.z);
      pass*=lo.y>lo.x&&lo.y>lo.z?vec3(.12):vec3(.54,.54,.52);
      d=normalize(vec3(mono.x*c.x-mono.y*c.z,c.y,mono.y*c.x+mono.x*c.z));
      o=p+d*.001;
    }else if(hit==5){
      vec3 c=n;
      if(lo2.x>=lo2.y&&lo2.x>=lo2.z)c=vec3(-n.x,n.y,n.z);
      else if(lo2.y>=lo2.z)c=vec3(n.x,-n.y,n.z);
      else c=vec3(n.x,n.y,-n.z);
      pass*=${FILMED};
      d=normalize(c*cubeTurn);
      o=p+d*.001;
    }else if(hit==6){
      sum+=pass*mist*vec3(.0135,.0135,.0145);
      alive=false;break;
    }else{
      // 支柱と箱は鏡張り。箱の下面だけが黒い。
      if(hit==7&&v.y>0.&&p.y<${f(POST.low)}+.002){sum+=pass*mist*.012;alive=false;break;}
      vec3 c=abs(p-vec3(${AT},${f((POST.low+POST.mid)/2)},${AT}));
      if(p.y>${f(POST.mid)}-.002&&v.y<0.&&hit==7)d=vec3(v.x,-v.y,v.z);
      else if(c.x>c.z)d=vec3(-v.x,v.y,v.z);
      else d=vec3(v.x,v.y,-v.z);
      pass*=${MIRROR}*.94;
      o=p+d*.001;
    }
    if(max(pass.x,max(pass.y,pass.z))<.006){alive=false;break;}
  }
  if(alive){
    // 回数を使い切った光線は、折り返しを展開した式で一度に天井か床まで届かせる。
    float dy=abs(d.y)<.004?.004:d.y,t=((dy>0.?${TOP}:0.)-o.y)/dy;
    vec2 q=vec2(o.x,o.z)+vec2(d.x,d.z)*t,turns=floor((abs(q)+${H})/${f(ROOM.half*2)});
    pass*=pow(vec3(.714,.705,.675),vec3(min(14.,turns.x+turns.y)));
    vec2 p=${H}-abs(mod(q+${H},${f(ROOM.half*4)})-${f(ROOM.half*2)});
    far+=t;
    if(dy>0.)sum+=pass*ceilLight(p,d,far*cone);
    else sum+=pass*(floorLight(p,d,far*cone)+.25*mist);
  }
  return sum;
}
`;function roomMaterials(shared,mobile){const defines={STEPS:mobile?6:11};const head=`varying vec3 P;varying vec3 L;varying vec3 N;varying vec3 tone;varying vec4 kind;varying vec2 U;`+PLACE+BEND+FILM+TRACE+BLACK+`
// 天井と床の全体の明るさ。腕や回廊の壁が受ける光に使う。
vec3 glowOf(){
  return .5*(textureLod(ceilMap,vec2(.5),9.).rgb*power.y+textureLod(floorMap,vec2(.5),9.).rgb*power.x);
}
`;const opaque=place=>new T2.ShaderMaterial({defines,uniforms:{...shared,place:{value:place}},vertexColors:true,vertexShader:VERTEX,fragmentShader:head+`
    float cloth(vec2 p){
      vec2 i=floor(p),q=p-i;
      q=q*q*(3.-2.*q);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),q.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),q.x),q.y);
    }
    void main(){
      vec3 eye=hall(cameraPosition),ray=L-eye;
      float far=length(ray);
      ray/=max(far,.0001);
      // 画素一つ分の光線の開き。以後の細かさはすべてこの値と距離から決める。
      vec3 rx=dFdx(ray),ry=dFdy(ray);
      float cone=clamp(sqrt(.5*(dot(rx,rx)+dot(ry,ry))),.0002,.02);
      if(P.y<captureFloor)discard;
      vec3 p=L-vec3(${f(ROOM.u)},0.,${f(ROOM.v)}),d=ray,n=normalize(N);
      float w=far*cone;
      int k=int(kind.x+.5),own=0;
      vec3 mist=glowOf(),give=vec3(0.),keep=vec3(0.),o=p;
      if(k==0){
        give=floorLight(vec2(p.x,p.z),d,w);
        keep=vec3(1.,.995,.975)*skim(d.y)*floorEdge(vec2(p.x,p.z),w/max(abs(d.y),.04));
        d=vec3(d.x,abs(d.y),d.z);o.y=.0002;own=1;
      }else if(k==1){
        give=ceilLight(vec2(p.x,p.z),d,w);
        keep=vec3(.03);
        d=vec3(d.x,-abs(d.y),d.z);o.y-=.0002;
      }else if(k==2){
        bool ns=abs(n.x)>.5;
        float s=ns?p.z:p.x,side=ns?d.x:d.z,soft=w/max(abs(side),.05);
        vec2 bend=warp(s,p.y,ns?(side>0.?1.:2.):(side>0.?3.:4.));
        float joint=seam(s+${H},.007,soft);
        keep=${MIRROR}*(1.-.93*joint);
        d=reflect(d,n);
        if(ns)d.z+=2.*bend.x*abs(side);else d.x+=2.*bend.x*abs(side);
        d.y+=2.*bend.y*abs(side);
        d=normalize(d);o+=n*.0002;own=1;
      }else if(k==4){
        // 表裏ともLED。裏から見ても左右が反転しないよう面ごとに向きを変える。
        vec2 q=vec2(U.x,U.y);
        give=slabLight(q,abs(dot(d,n)),w);
        keep=vec3(.02);
        d=reflect(d,n);o+=n*.0005;
      }else if(k==8){
        give=mist*.010;
        d=reflect(d,n);o+=n*.0005;
      }else if(k==5||k==7){
        // 裾と側面、天井の支柱と箱。支柱の鏡は壁の鏡と同じ明るさ。
        keep=k==7?${MIRROR}*.94:kind.y>.5?vec3(.12):vec3(.54,.54,.52);
        // 裾の中央に付く小さな黒い機器。
        if(k==5&&kind.z>.5&&abs(U.x)<.055&&abs(U.y-.085)<.055)keep=vec3(.01);
        d=reflect(d,n);o+=n*.0005;
      }else{
        // 薄い膜を張った箱。縁は細い枠。ゆるいたわみに、細かなしわが重なる。
        vec2 q=U/${f(CUBE)},s=U*31.+kind.y*17.;
        float bend=sin(q.x*3.1+kind.y*2.)*cos(q.y*2.6-kind.y)*.0032,near=1.-smoothstep(.004,.02,w);
        vec2 crease=(vec2(cloth(s),cloth(s+41.))-.5)*.0075*near+(vec2(cloth(s*.31+7.),cloth(s*.31+23.))-.5)*.0055;
        vec3 along=normalize(vec3(n.y,n.z,-n.x)+.0001),cross_=cross(n,along);
        vec3 bent=normalize(n+along*(bend+crease.x)+cross_*(bend*.7+crease.y));
        keep=${FILMED};
        float rim=${f(CUBE)}-max(abs(U.x),abs(U.y));
        keep*=.14+.86*smoothstep(.004,.009+w,rim);
        // 膜を留める小さな鋲。四隅と辺の中央。
        vec2 pin=min(abs(abs(U)-vec2(${f(CUBE-.028)})),abs(U));
        float stud=length(vec2(pin.x,abs(abs(U.y)-${f(CUBE-.028)})));
        stud=min(stud,length(vec2(abs(abs(U.x)-${f(CUBE-.028)}),pin.y)));
        keep*=.25+.75*smoothstep(.007,.010+w,stud);
        d=reflect(d,bent);o+=n*.001;
      }
      vec3 c=give+keep*inside(o,d,far,cone,mist,own);
      gl_FragColor=vec4(film(c),1.);
    }`});const glass=new T2.ShaderMaterial({defines,uniforms:shared,vertexColors:true,vertexShader:VERTEX,side:T2.DoubleSide,transparent:true,depthWrite:false,fragmentShader:head+`
    void main(){
      vec3 eye=hall(cameraPosition),ray=L-eye;
      float far=length(ray);
      ray/=max(far,.0001);
      vec3 rx=dFdx(ray),ry=dFdy(ray);
      float cone=clamp(sqrt(.5*(dot(rx,rx)+dot(ry,ry))),.0002,.02);
      if(P.y<captureFloor)discard;
      vec3 p=L-vec3(${f(ROOM.u)},0.,${f(ROOM.v)}),n=normalize(N);
      bool ns=abs(n.x)>.5;
      float w=far*cone,s=ns?p.z:p.x,side=ns?ray.x:ray.z,soft=w/max(abs(side),.05);
      float joint=seam(s+${H},.010,soft);
      vec3 mist=glowOf();
      float grazing=1.-min(1.,abs(side)),edge=grazing*grazing*grazing*grazing*grazing;
      vec3 c,back;
      if(side<0.){
        vec2 bend=warp(s,p.y,ns?2.:4.);
        vec3 d=ray;
        if(ns)d=vec3(-ray.x,ray.y+2.*bend.y*abs(ray.x),ray.z+2.*bend.x*abs(ray.x));
        else d=vec3(ray.x+2.*bend.x*abs(ray.z),ray.y+2.*bend.y*abs(ray.z),-ray.z);
        d=normalize(d);
        vec3 o=vec3(max(p.x,-${H}+.0002),p.y,max(p.z,-${H}+.0002));
        c=(${PANE}+.35*edge)*inside(o,d,far,cone,mist,1);
        back=beyond(p,ray,w,cone,mist);
      }else{
        // 回廊の側。外のLED面と暗い壁だけが薄く映る。
        vec3 d=ns?vec3(-ray.x,ray.y,ray.z):vec3(ray.x,ray.y,-ray.z);
        c=(vec3(.10,.11,.115)+.5*edge)*beyond(p,d,w,cone,mist);
        back=vec3(.18)*mist+.02;
      }
      float clear=mix(side<0.?.62:.86,.25,edge)*(1.-joint);
      c*=1.-.9*joint;
      // 描画先は表示寄りの値なので、透けた背景との和が線形の和に近づく透過率にする。
      float lit=dot(back,vec3(.2,.7,.1)),mine=dot(c,vec3(.2,.7,.1));
      float base=sqrt(lit*clear*clear+mine)-sqrt(mine);
      float pass=lit>.0001?clamp(base/sqrt(lit),clear*.06,clear):clear;
      gl_FragColor=vec4(film(c),pass);
    }`});glass.blending=T2.CustomBlending;glass.blendSrc=T2.OneFactor;glass.blendDst=T2.SrcAlphaFactor;glass.blendSrcAlpha=T2.ZeroFactor;glass.blendDstAlpha=T2.OneFactor;const echo=pane=>{const m=new T2.ShaderMaterial({defines:{...defines,LINKS:5,ECHO:1},uniforms:{...shared,place:{value:new T2.Matrix4},pane:{value:pane}},vertexColors:true,vertexShader:VERTEX,side:T2.BackSide,transparent:true,fragmentShader:"uniform vec4 pane;varying vec3 I;"+head+`
      void main(){
        vec3 eye=hall(cameraPosition),ray=I-eye;
        float far=length(ray);
        ray/=max(far,.0001);
        vec3 rx=dFdx(ray),ry=dFdy(ray);
        float cone=clamp(sqrt(.5*(dot(rx,rx)+dot(ry,ry))),.0002,.02);
        if(P.y<captureFloor)discard;
        float side=dot(pane.xyz,ray),t=(dot(pane.xyz,eye)-pane.w)/max(.0001,-side);
        vec3 p=eye+ray*t-vec3(${f(ROOM.u)},0.,${f(ROOM.v)});
        float w=t*cone;
        bool flat_=abs(pane.y)>.5,ns=abs(pane.x)>.5;
        float s=ns?p.z:p.x;
        // 面の外と、入口の開口、床の黒い縁には映らない。
        if(flat_?max(abs(p.x),abs(p.z))>${f(LAMP.floor)}:p.y<0.||p.y>${TOP}||abs(s)>${H})discard;
        if(!flat_&&!ns&&pane.z<0.&&abs(p.x-(${f(DOOR.room-ROOM.u)}))<.5&&p.y<${f(DOOR.roomTop)})discard;
        // 面から腕までの間に、箱やモノリスがあれば隠れる。
        vec3 q=L-vec3(${f(ROOM.u)},0.,${f(ROOM.v)}),v=q-p;
        float reach=length(v);
        v/=max(reach,.0001);
        v=vec3(abs(v.x)<.00001?.00001:v.x,abs(v.y)<.00001?.00001:v.y,abs(v.z)<.00001?.00001:v.z);
        vec3 a=cubeTurn*(p-cubeAt),b=cubeTurn*v;
        b=vec3(abs(b.x)<.00001?.00001:b.x,abs(b.y)<.00001?.00001:b.y,abs(b.z)<.00001?.00001:b.z);
        if(block(a,b,vec3(0.),vec3(${f(CUBE)}))<reach-.03)discard;
        a=vec3(slabPose.x*p.x+slabPose.y*p.z,p.y,slabPose.x*p.z-slabPose.y*p.x);
        b=vec3(slabPose.x*v.x+slabPose.y*v.z,v.y,slabPose.x*v.z-slabPose.y*v.x);
        b=vec3(abs(b.x)<.00001?.00001:b.x,b.y,abs(b.z)<.00001?.00001:b.z);
        if(block(a,b,vec3(0.,${f(SLAB.high/2)},0.),vec3(${f(SLAB.wide/2)},${f(SLAB.high/2)},${f(SLAB.deep/2)}))<reach-.03)discard;
        vec3 mist=glowOf(),c=paintBlack(L,normalize(N),v,tone);
        if(flat_)c=c*vec3(1.,.995,.975)*skim(ray.y)+floorLight(vec2(p.x,p.z),ray,w);
        else{
          float soft=w/max(abs(side),.05),joint=seam(s+${H},.007,soft);
          bool clear=(ns?pane.x>0.:pane.z>0.)&&p.y<${GLASS};
          c*=clear?${PANE}:${MIRROR};
          if(clear)c+=${CLEAR}*beyond(p,ray,w,cone,mist);
          c*=1.-.93*joint;
          if(ns?pane.x>0.:pane.z>0.)c*=1.-.93*(1.-smoothstep(.012,.014+soft,abs(p.y-${GLASS})))*min(1.,.03/(soft+.0001));
        }
        gl_FragColor=vec4(film(c),1.);
      }`});m.blending=T2.NoBlending;return m};return{opaque,glass,echo}}var PANES=[[-1,0,0,-(ROOM.u+ROOM.half)],[0,0,-1,-(ROOM.v+ROOM.half)],[0,1,0,0],[1,0,0,ROOM.u-ROOM.half],[0,0,1,ROOM.v-ROOM.half]];function roomShell(){const b=builder(),{quad}=b,o=k=>({c:[1,1,1],k}),{u,v,half:h,top,glass}=ROOM;const u0=u-h,u1=u+h,v0=v-h,v1=v+h,p=DOOR.room-DOOR.roomWidth/2,q=DOOR.room+DOOR.roomWidth/2,y=DOOR.roomTop;quad([u0,0,v1],[u1,0,v1],[u1,0,v0],[u0,0,v0],o(SURFACE.floor));quad([u0,top,v0],[u1,top,v0],[u1,top,v1],[u0,top,v1],o(SURFACE.ceil));const m=o(SURFACE.mirror);quad([u1,0,v0],[u1,0,v1],[u1,top,v1],[u1,top,v0],m);quad([p,0,v1],[u0,0,v1],[u0,top,v1],[p,top,v1],m);quad([u1,0,v1],[q,0,v1],[q,top,v1],[u1,top,v1],m);quad([q,y,v1],[p,y,v1],[p,top,v1],[q,top,v1],m);quad([u0,glass,v1],[u0,glass,v0],[u0,top,v0],[u0,top,v1],m);quad([u0,glass,v0],[u1,glass,v0],[u1,top,v0],[u0,top,v0],m);const w=DOOR.leaf,a=DOOR.room-.5-.061,c=DOOR.room+.5+.061;quad([a,.012,v1-w],[a,.012,v1],[a,y-.012,v1],[a,y-.012,v1-w],m);quad([c,.012,v1],[c,.012,v1-w],[c,y-.012,v1-w],[c,y-.012,v1],m);return b.geometry()}function panes(){const{u,v,half:h,glass}=ROOM,u0=u-h,u1=u+h,v0=v-h,v1=v+h;return["north","east"].map(side=>{const b=builder(),o={c:[1,1,1],k:SURFACE.glass};if(side==="north")b.quad([u0,.02,v1],[u0,.02,v0],[u0,glass,v0],[u0,glass,v1],o);else b.quad([u0,.02,v0],[u1,.02,v0],[u1,glass,v0],[u0,glass,v0],o);return b.geometry()})}function slabShape(){const b=builder(),{quad}=b,a=SLAB.wide/2,d=SLAB.deep/2,lo=SLAB.low,hi=SLAB.high;const led={c:[1,1,1],k:SURFACE.slab},skirt={c:[1,1,1],k:SURFACE.skirt,w:1},side={c:[1,1,1],k:SURFACE.skirt},top={...side,z:1};quad([-a,lo,d],[a,lo,d],[a,hi,d],[-a,hi,d],led,[-a,lo]);quad([a,lo,-d],[-a,lo,-d],[-a,hi,-d],[a,hi,-d],led,[-a,lo]);quad([-a,.004,d],[a,.004,d],[a,lo,d],[-a,lo,d],skirt,[-a,0]);quad([a,.004,-d],[-a,.004,-d],[-a,lo,-d],[a,lo,-d],skirt,[-a,0]);quad([a,.004,d],[a,.004,-d],[a,hi,-d],[a,hi,d],side,[-d,0]);quad([-a,.004,-d],[-a,.004,d],[-a,hi,d],[-a,hi,-d],side,[-d,0]);quad([-a,hi,d],[a,hi,d],[a,hi,-d],[-a,hi,-d],top,[-a,-d]);const g=b.geometry(),q=g.attributes.uv;for(let i=4;i<8;i++)q.setX(i,-q.getX(i));return g}function cubeShape(){const b=builder(),{quad}=b,a=CUBE,o=z=>({c:[1,1,1],k:SURFACE.cube,z});quad([-a,-a,a],[a,-a,a],[a,a,a],[-a,a,a],o(0),[-a,-a]);quad([a,-a,-a],[-a,-a,-a],[-a,a,-a],[a,a,-a],o(1),[-a,-a]);quad([a,-a,a],[a,-a,-a],[a,a,-a],[a,a,a],o(2),[-a,-a]);quad([-a,-a,-a],[-a,-a,a],[-a,a,a],[-a,a,-a],o(3),[-a,-a]);quad([-a,a,a],[a,a,a],[a,a,-a],[-a,a,-a],o(4),[-a,-a]);quad([-a,-a,-a],[a,-a,-a],[a,-a,a],[-a,-a,a],o(5),[-a,-a]);return b.geometry()}var ROOM_BOUNDS={stage:STAGE.high};import*as T3 from"./lib/three.module.min.js";var BASE=[ROOM.u+POST.at,ROOM.v+POST.at];var SHOULDER=[.36,6.8];var ELBOW=[.2,5.5];var WRIST=[1.25,5.855];var HOLD=[2.57,5.97];var UPPER=Math.hypot(SHOULDER[0]-ELBOW[0],SHOULDER[1]-ELBOW[1]);var FORE=Math.hypot(WRIST[0]-ELBOW[0],WRIST[1]-ELBOW[1]);var M=()=>new T3.Matrix4;var V=(...a)=>new T3.Vector3(...a);function armShape(fine=1){const b=builder(),{box:box2,bar,tube,quad,tri}=b;const ink=e=>({c:[.021,.021,.023],e}),rub=e=>({c:[.009,.009,.01],e}),metal=e=>({c:[.21,.21,.21],e});const n2=k=>Math.max(6,Math.round(k*fine));const rod=(p,q,r,o2,k=14)=>tube([p,q],r,n2(k),o2);const hose=(points,r,e)=>{const c=new T3.CatmullRomCurve3(points.map(p=>V(...p))),k=Math.round(points.length*9*fine);tube(c.getPoints(k).map(p=>p.toArray()),Array.from({length:k+1},(_,i)=>r*(i%2?.84:1.08)),n2(8),rub(e))};const cast=(line,half,cut,o2,z=0)=>{const m=line.length,inner=line.map((p,i)=>{const a=line[(i+m-1)%m],c=line[(i+1)%m];const f3=(x,y)=>{const l2=Math.hypot(y[0]-x[0],y[1]-x[1]);return[(x[1]-y[1])/l2,(y[0]-x[0])/l2]};const g=f3(a,p),h2=f3(p,c),k=1+g[0]*h2[0]+g[1]*h2[1],s2=cut/Math.max(.45,k);return[p[0]+(g[0]+h2[0])*s2,p[1]+(g[1]+h2[1])*s2]});const rows=[[inner,z-half],[line,z-half+cut],[line,z+half-cut],[inner,z+half]];for(let k=0;k<3;k++)for(let i=0;i<m;i++){const j=(i+1)%m,[A,p]=rows[k],[B,q]=rows[k+1];quad([...A[i],p],[...A[j],p],[...B[j],q],[...B[i],q],o2)}const pts=inner.map(p=>new T3.Vector2(...p));for(const[i,j,k]of T3.ShapeUtils.triangulateShape(pts,[])){const P=(q,w)=>[...inner[q],w],front=(pts[j].x-pts[i].x)*(pts[k].y-pts[i].y)-(pts[k].x-pts[i].x)*(pts[j].y-pts[i].y)>0;const[a,c]=front?[j,k]:[k,j];tri(P(i,z+half),P(a,z+half),P(c,z+half),o2);tri(P(i,z-half),P(c,z-half),P(a,z-half),o2)}};const f2=ink(4),t=.365,l=.29,y1=POST.low-.004,y0=7.5;quad([-l,y0,l],[l,y0,l],[t,y1,t],[-t,y1,t],f2);quad([l,y0,-l],[-l,y0,-l],[-t,y1,-t],[t,y1,-t],f2);quad([l,y0,l],[l,y0,-l],[t,y1,-t],[t,y1,t],f2);quad([-l,y0,-l],[-l,y0,l],[-t,y1,t],[-t,y1,-t],f2);for(const x of[-.2,.2])for(const z of[-.31,.31])box2(x-.012,x+.012,7.52,7.62,z-.012,z+.012,metal(4));const o=ink(0);rod([0,7.52,0],[0,7.455,0],.335,o,28);tube([[0,7.46,0],[0,7.44,0],[0,7.385,0],[0,7.365,0]],[.41,.445,.445,.4],n2(30),o);cast([[-.02,6.74],[.1,6.62],[.3,6.6],[.46,6.68],[.55,6.63],[.7,6.62],[.75,6.74],[.7,6.88],[.67,7],[.61,7.13],[.53,7.26],[.42,7.375],[-.33,7.375],[-.355,7.08],[-.31,6.88],[-.07,6.87]],.23,.07,o);rod([SHOULDER[0],SHOULDER[1],-.29],[SHOULDER[0],SHOULDER[1],.29],.205,o,24);rod([.55,6.565,.02],[.86,6.515,.02],.088,o,16);rod([.85,6.516,.02],[.905,6.51,.02],.062,o,14);rod([-.17,7.24,0],[-.47,6.63,0],.088,o,16);rod([-.46,6.65,0],[-.625,6.315,0],.066,metal(0),14);rod([-.625,6.315,-.09],[-.625,6.315,.09],.05,o,12);box2(-.6,-.4,7.44,7.62,-.13,.13,o);rod([-.58,7.55,.06],[-.72,7.56,.06],.045,o,12);rod([-.58,7.5,-.06],[-.69,7.5,-.06],.04,o,12);hose([[-.7,7.56,.06],[-.8,7.68,.12],[-.9,7.76,.18],[-.84,7.84,.2],[-.74,7.76,.15],[-.66,7.62,.05]],.017,0);hose([[-.52,7.6,-.08],[-.6,7.67,-.1],[-.68,7.58,-.12],[-.655,7.2,-.12],[-.6,6.8,-.11],[-.47,6.56,-.11],[-.36,6.62,-.11],[-.27,6.88,-.1]],.024,0);hose([[-.18,6.9,-.17],[-.18,6.7,-.19],[-.11,6.64,-.2],[-.03,6.7,-.2],[.08,6.66,-.21]],.02,0);const u=ink(1);cast([[.1,5.58],[.5,5.58],[.525,5.77],[.6,6.02],[.625,6.3],[.595,6.56],[.5,6.76],[.36,6.84],[.2,6.78],[.135,6.6],[.12,5.92]],.19,.085,u);rod([ELBOW[0]+.02,ELBOW[1]+.02,-.26],[ELBOW[0]+.02,ELBOW[1]+.02,.26],.15,u,22);rod([.015,6.7,.03],[-.035,5.56,.03],.05,u,14);rod([.015,6.68,-.05],[.015,6.68,.11],.072,u,14);rod([-.035,5.6,-.05],[-.035,5.6,.11],.068,u,14);bar([.015,6.68,.03],[.24,6.76,.03],.09,.1,u);hose([[.1,6.58,-.13],[.095,6.32,-.15],[.115,6.06,-.15],[.05,5.9,-.13],[-.09,5.79,-.11],[-.07,5.66,-.09]],.021,1);hose([[.46,6.44,.21],[.58,6.44,.3],[.66,6.3,.32],[.58,6.14,.3],[.47,6.1,.23],[.47,5.86,.22],[.42,5.62,.2]],.02,1);hose([[-.22,6.92,.18],[-.24,6.66,.2],[-.12,6.44,.21],[.1,6.24,.2]],.019,1);const s=ink(2);cast([[-.15,5.34],[.06,5.21],[.32,5.3],[.42,5.43],[.45,5.68],[.34,5.78],[.04,5.78],[-.15,5.72],[-.28,5.52]],.25,.1,s);rod([-.12,5.7,.1],[-.25,5.7,.1],.05,s,12);rod([-.1,5.72,-.1],[-.21,5.74,-.1],.042,s,12);tube([[.34,5.55,0],[.52,5.62,0],[.8,5.72,0],[1.06,5.812,0],[1.13,5.84,0]],[.135,.108,.098,.092,.1],n2(18),s);for(const z of[-1,1]){const a=[.6,5.665],c=[.88,5.765],q=z*.1065,g={c:[.1,.072,.028],e:2},h2=.018;z>0?quad([a[0],a[1]-h2,q],[c[0],c[1]-h2,q],[c[0],c[1]+h2,q],[a[0],a[1]+h2,q],g):quad([c[0],c[1]-h2,q],[a[0],a[1]-h2,q],[a[0],a[1]+h2,q],[c[0],c[1]+h2,q],g)}hose([[.36,5.37,.05],[.55,5.46,.05],[.73,5.55,.04],[.92,5.655,.03],[1.03,5.67,.03],[1.13,5.58,.03],[1.24,5.35,.02],[1.36,5.14,.01],[1.48,5.08,0],[1.61,5.15,0],[1.71,5.32,0],[1.78,5.52,0]],.021,2);const h=ink(3),[wx,wy]=WRIST;tube([[1.09,wy,0],[1.12,wy,0],[1.19,wy,0],[1.21,wy,0],[1.29,wy,0],[1.31,wy,0],[1.385,wy,0],[1.4,wy,0]],[.095,.125,.127,.112,.112,.127,.127,.1],n2(20),h);rod([1.39,wy,0],[1.79,wy,0],.074,h,18);rod([1.74,wy,0],[1.792,wy,0],.14,h,20);box2(1.788,HOLD[0]-CUBE-.002,HOLD[1]-.33,HOLD[1]+.33,-.33,.33,metal(3));return b.geometry()}function housings(){const b=builder(),{box:box2,quad}=b,[u,v]=BASE,o={c:[1,1,1],k:7},dark={c:[1,1,1],k:8},{half:a,cap:h,low,mid,high}=POST;box2(u-a,u+a,mid,high,v-a,v+a,o,"nsewt");box2(u-h,u+h,low,mid,v-h,v+h,o,"nsewt");quad([u-h,low,v-h],[u+h,low,v-h],[u+h,low,v+h],[u-h,low,v+h],dark);box2(u-.09,u+.02,high,ROOM.top+.02,v-.09,v+.02,dark,"nsew");const c=ROOM.cell,g=ROOM.u-ROOM.half,e=ROOM.v-ROOM.half;const frame=(p,q,r,s,y,m)=>{const face=(a2,b2,c2,d,o2)=>quad([a2,y,c2],[b2,y,c2],[b2,y,d],[a2,y,d],o2);face(p,q,r,r+m,o);face(p,q,s-m,s,o);face(p,p+m,r+m,s-m,o);face(q-m,q,r+m,s-m,o);face(p+m,q-m,r+m,s-m,dark)};const slim=(a0,a1,side)=>{const{low:lo,high:hi,deep:d}=SLIM;if(side==="n"){box2(g,g+d,lo,hi,e+a0,e+a1,o,"sewt");frame(g,g+d,e+a0,e+a1,lo,.035)}else{box2(g+a0,g+a1,lo,hi,e,e+d,o,"nswt");frame(g+a0,g+a1,e,e+d,lo,.035)}};slim(.03,c-.03,"n");slim(5*c+.03,6*c-.03,"n");slim(4*c+.03,5*c-.03,"e");slim(5*c+.03,6*c-.03,"e");return b.geometry()}function armPose(){const links=[M(),M(),M(),M(),M()],cube=M(),turn=new T3.Matrix3,at=V(0,0,0),arm=Array.from({length:11},()=>new T3.Vector4);const root=M(),step=M(),p=V(0,0,0);links[4].makeTranslation(BASE[0],0,BASE[1]);const local=(m,x,y,z,out,r)=>{p.set(x,y,z).applyMatrix4(m);out.set(p.x-ROOM.u,p.y,p.z-ROOM.v,r)};const swing=(m,a,b,t)=>m.copy(root).multiply(step.makeRotationZ(t).setPosition(b[0],b[1],0)).multiply(step.makeTranslation(-a[0],-a[1],0));const rest=[Math.atan2(ELBOW[1]-SHOULDER[1],ELBOW[0]-SHOULDER[0]),Math.atan2(WRIST[1]-ELBOW[1],WRIST[0]-ELBOW[0])];function set(seconds,move){const w=(k,a2)=>Math.sin(seconds*k+a2)*move;const heading=.34*w(.113,.2),r=WRIST[0]+.13*w(.071,1.1),y=WRIST[1]+.2*w(.093,.5),pitch=.24*w(.083,2),roll=.62*w(.061,.9),yaw=.12*w(.052,3.1);root.makeRotationY(Math.PI*.75+heading).setPosition(BASE[0],0,BASE[1]);const dx=r-SHOULDER[0],dy=y-SHOULDER[1],D=Math.min(UPPER+FORE-.01,Math.hypot(dx,dy));const down=Math.atan2(-dy,dx),bend=Math.acos((UPPER**2+D*D-FORE**2)/(2*UPPER*D)),upper=-(down+bend);const e=[SHOULDER[0]+UPPER*Math.cos(upper),SHOULDER[1]+UPPER*Math.sin(upper)],fore=Math.atan2(y-e[1],r-e[0]);links[0].copy(root);swing(links[1],SHOULDER,SHOULDER,upper-rest[0]);swing(links[2],ELBOW,e,fore-rest[1]);links[3].copy(root).multiply(step.makeRotationZ(pitch).setPosition(r,y,0)).multiply(step.makeRotationX(roll)).multiply(step.makeRotationY(yaw)).multiply(step.makeTranslation(-WRIST[0],-WRIST[1],0));cube.copy(links[3]).multiply(step.makeTranslation(HOLD[0],HOLD[1],0));at.setFromMatrixPosition(cube);turn.setFromMatrix4(cube).transpose();const[a,b,c,d]=links;local(a,0,7.6,0,arm[0],.36);local(a,.06,7.28,0,arm[1],.29);local(a,.42,6.74,0,arm[2],.205);local(b,.36,5.8,0,arm[3],.21);local(c,.08,5.49,0,arm[4],.112);local(c,1.1,5.83,0,arm[5],.105);local(d,1.8,WRIST[1],0,arm[6],0);local(b,.015,6.68,.03,arm[7],.052);local(b,-.035,5.6,.03,arm[8],0);local(a,-.17,7.24,0,arm[9],.08);local(a,-.625,6.315,0,arm[10],0);at.set(at.x-ROOM.u,at.y,at.z-ROOM.v)}set(0,0);return{set,links,cube,turn,at,arm}}import*as T4 from"./lib/three.module.min.js";var LIGHT=`
uniform sampler2D floorMap,ceilMap,sideMap;
uniform vec4 power;
uniform float porch,night,after,dusk;
vec3 edge(vec3 a,vec3 b){
  vec3 k=cross(a,b);
  float l=length(k);
  return l<.00001?vec3(0.):k/l*acos(clamp(dot(a,b),-1.,1.));
}
// 四角い光源からの照度の向きと強さ。半球をすべて覆うと長さが1になる。
vec3 beam(vec3 p,vec3 a,vec3 b,vec3 c,vec3 d){
  vec3 A=normalize(a-p),B=normalize(b-p),C=normalize(c-p),D=normalize(d-p);
  vec3 f=edge(A,B)+edge(B,C)+edge(C,D)+edge(D,A);
  return f*(dot(f,A+B+C+D)<0.?-1.:1.)/6.2832;
}
vec3 band(float s){
  s=clamp(s,.02,.98);
  return (textureLod(sideMap,vec2(s,.5),6.).rgb*.5+(textureLod(sideMap,vec2(max(.02,s-.07),.5),7.).rgb+textureLod(sideMap,vec2(min(.98,s+.07),.5),7.).rgb)*.25)*power.w;
}
vec3 chamber(){
  return .5*(textureLod(ceilMap,vec2(.5),9.).rgb*power.y+textureLod(floorMap,vec2(.5),9.).rgb*power.x*.6);
}
// 吹抜けの回廊。ステージの縁より低い場所からは、LED面の下側が見えない。
vec3 aisle(vec3 p,vec3 n){
  vec3 sum=vec3(0.),room=chamber()*.8;
  if(p.x>-14.5){
    float low=2.21,far=-3.1;
    if(p.x>-13.14&&p.y<1.96)low=clamp(p.y+(1.96-p.y)*(p.x+14.5)/(p.x+13.12),2.21,4.46);
    if(p.x>-10.73)far=clamp(p.z+(-11.8-p.z)*(p.x+14.5)/(p.x+10.72),-15.5,-3.1);
    if(low<4.45&&far>-15.4){
      vec3 f=beam(p,vec3(-14.5,low,-15.6),vec3(-14.5,low,far),vec3(-14.5,4.46,far),vec3(-14.5,4.46,-15.6));
      sum+=max(0.,dot(f,n))*band((-3.1-clamp(p.z,-15.6,far))/25.1);
    }
  }
  if(p.z>-15.58){
    float low=2.21,far=-2.03;
    if(p.z>-14.22&&p.y<1.96)low=clamp(p.y+(1.96-p.y)*(p.z+15.58)/(p.z+14.20),2.21,4.46);
    if(p.z>-11.8)far=clamp(p.x+(-10.73-p.x)*(p.z+15.58)/(p.z+11.79),-14.4,-2.03);
    if(low<4.45&&far>-14.3){
      vec3 f=beam(p,vec3(-14.5,low,-15.58),vec3(far,low,-15.58),vec3(far,4.46,-15.58),vec3(-14.5,4.46,-15.58));
      sum+=max(0.,dot(f,n))*band(.5+(clamp(p.x,-14.5,far)+14.57)/25.08);
    }
  }
  if(p.x<-10.74){
    vec3 f=beam(p,vec3(-10.73,.03,-11.8),vec3(-10.73,.03,-2.99),vec3(-10.73,6.03,-2.99),vec3(-10.73,6.03,-11.8));
    sum+=max(0.,dot(f,n))*room;
  }
  if(p.z<-11.81){
    vec3 f=beam(p,vec3(-10.73,.03,-11.8),vec3(-1.92,.03,-11.8),vec3(-1.92,6.03,-11.8),vec3(-10.73,6.03,-11.8));
    sum+=max(0.,dot(f,n))*room;
  }
  // 天井の小さな灯と、暗がりの中の照り返し。
  sum+=vec3(.0075,.0070,.0065)*max(0.,.3+.7*n.y)+vec3(.016,.024,.034)*(band(.25)+band(.75))+vec3(.045,.060,.068)*room;
  return sum;
}
vec3 lampAt(vec3 p,vec3 n,vec3 q,vec3 aim,float tight,float strength){
  vec3 d=q-p;
  float r=max(.05,dot(d,d));
  d/=sqrt(r);
  return vec3(1.,.80,.62)*strength*max(0.,dot(d,n))*pow(max(0.,-dot(d,aim)),tight)/r;
}
// 扉の外の明るさ。昼は空と舗装、夜は会場の灯。
vec3 outside(){
  float on=max(night,after);
  return mix(mix(vec3(.62,.70,.78),vec3(.60,.42,.36),dusk*.7),vec3(.050,.044,.052),on);
}
vec3 west(vec3 p,vec3 n){
  vec3 sum=vec3(0.),down=vec3(0.,-1.,0.);
  for(int i=0;i<6;i++){
    float u=i==0?-12.1:i==1?-10.2:i==2?-8.2:i==3?-6.05:i==4?-4.07:-2.7;
    sum+=lampAt(p,n,vec3(u,2.04,-1.55),down,2.2,.40)*porch;
  }
  // 一覧の掲示へ向けた灯。
  vec3 q=vec3(-12.1,2.02,-1.76);
  sum+=lampAt(p,n,q,normalize(vec3(-.99,-.85,0.)),9.,.75)*porch;
  vec3 f=beam(p,vec3(-4.594,0.,-.05),vec3(-3.544,0.,-.05),vec3(-3.544,2.,-.05),vec3(-4.594,2.,-.05));
  if(p.z<-.06)sum+=max(0.,dot(f,n))*outside();
  if(p.z>-2.98){
    vec3 g=beam(p,vec3(-13.09,0.,-2.99),vec3(-10.81,0.,-2.99),vec3(-10.81,2.05,-2.99),vec3(-13.09,2.05,-2.99));
    sum+=max(0.,dot(g,n))*(chamber()*.10+band(.1)*.06);
  }
  // 狭い通路の中の照り返し。
  sum+=vec3(.034,.028,.024)*porch+outside()*.045*exp(-1.1*length(p-vec3(-4.07,1.,-.9)));
  return sum;
}
vec3 leave(vec3 p,vec3 n){
  vec3 sum=vec3(.012,.0105,.009);
  sum+=lampAt(p,n,vec3(-1.35,2.76,-12.55),normalize(vec3(-.12,-.86,-1.)),5.,1.35);
  sum+=lampAt(p,n,vec3(-.25,2.76,-12.55),normalize(vec3(-.18,-.86,-1.)),5.,.95);
  if(p.x<.95){
    vec3 f=beam(p,vec3(.97,0.,-13.555),vec3(.97,0.,-12.505),vec3(.97,2.,-12.505),vec3(.97,2.,-13.555));
    sum+=max(0.,dot(f,n))*outside()*.8;
  }
  // 照らされた壁から向かいの面へ戻る光。
  vec3 g=beam(p,vec3(-1.9,.3,-14.08),vec3(.3,.3,-14.08),vec3(.3,2.4,-14.08),vec3(-1.9,2.4,-14.08));
  sum+=max(0.,dot(g,n))*vec3(.050,.040,.031);
  return sum;
}
// 金属と扉に映る周囲。LED面の帯とガラスの明るさだけを見る。
vec3 mirrorAisle(vec3 p,vec3 d,float blur){
  vec3 c=vec3(.004,.005,.007);
  float t=1000.,s=-1.,y=0.;
  if(d.x<-.001&&p.x>-14.45){t=(-14.5-p.x)/d.x;s=(-3.1-p.z-d.z*t)/25.1;}
  if(d.z<-.001&&p.z>-15.5){float k=(-15.58-p.z)/d.z;if(k<t){t=k;s=.5+(p.x+d.x*k+14.57)/25.08;}}
  y=p.y+d.y*t;
  if(s>0.&&s<1.&&t<30.)c+=textureLod(sideMap,vec2(s,clamp((y-2.21)/2.25,.05,.95)),blur).rgb*power.w*smoothstep(2.05,2.35,y)*smoothstep(4.62,4.32,y);
  if(d.x>.001&&p.x<-10.75){float k=(-10.73-p.x)/d.x;y=p.y+d.y*k;if(y>0.&&y<6.03&&p.z+d.z*k>-11.8&&p.z+d.z*k<-3.)c+=chamber()*.6;}
  if(d.z>.001&&p.z<-11.82){float k=(-11.8-p.z)/d.z;y=p.y+d.y*k;if(y>0.&&y<6.03&&p.x+d.x*k>-10.73&&p.x+d.x*k<-1.92)c+=chamber()*.6;}
  return c;
}
`;function paintMaterials(shared){const head="varying vec3 P;varying vec3 L;varying vec3 N;varying vec3 tone;varying vec4 kind;varying vec2 U;"+PLACE+NOISE+FILM+LIGHT;const make=print=>new T4.ShaderMaterial({defines:print?{PRINT:1}:{},uniforms:shared,vertexColors:true,vertexShader:VERTEX,fragmentShader:head+`
    uniform sampler2D printMap;
    void main(){
      vec3 eye=hall(cameraPosition),ray=L-eye;
      float far=length(ray);
      ray/=max(far,.0001);
      #ifdef PRINT
      vec4 page=texture2D(printMap,U);
      #endif
      if(P.y<captureFloor)discard;
      vec3 n=normalize(N),base=tone;
      int k=int(kind.x+.5),zone=int(kind.y+.5);
      vec3 p=L+n*.004;
      float gloss=.0,blur=5.;
      if(k==4){gl_FragColor=vec4(film(tone*kind.w*(zone==1?porch*1.6:1.)*1.5),1.);return;}
      if(k==1){
        // 50cm角の敷物。目の向きを一枚ごとに変えて張る。
        vec2 q=vec2(L.x,L.z)/.5,i=floor(q),f=fract(q);
        float turnTile=mod(i.x+i.y,2.),view=turnTile<.5?abs(ray.x):abs(ray.z);
        base*=.80+.44*view*view+.10*(hash(i)-.5);
        float near=1.-smoothstep(1.6,4.5,far);
        vec2 g=vec2(L.x,L.z)*(turnTile<.5?vec2(420.,150.):vec2(150.,420.));
        base*=1.+.55*near*(hash(floor(g))-.5)+.14*(hash(floor(vec2(L.x,L.z)*46.))-.5);
        vec2 e=min(f,1.-f);
        base*=1.-.22*(1.-smoothstep(.004,.012,min(e.x,e.y)))*near;
      }else if(k==2){gloss=.045;blur=4.;}
      else if(k==3){gloss=.60;blur=4.;base*=.86+.28*hash(floor(vec2(dot(U,vec2(900.,900.)),3.)));}
      else if(k==5){
        float s=fract(U.y/.033);
        base*=s<.42?.10:.75+.9*(s-.42);
        if(min(U.x,.6-U.x)<.022||min(U.y,.52-U.y)<.022)base=tone*1.25;
        gloss=.03;
      }else if(k==6)base*=.97+.05*hash(floor(U*220.))*(1.-smoothstep(1.5,4.,far));
      else if(k==7)base*=.86+.28*hash(floor(U*vec2(700.,240.)))*(1.-smoothstep(1.,3.,far));
      else if(k==8){gloss=.07;blur=6.;}
      else if(k==0){gloss=.010;blur=6.;base*=.97+.06*hash(floor(U*170.))*(1.-smoothstep(1.2,3.5,far));}
      #ifdef PRINT
      base=mix(base,page.rgb*page.rgb,page.a);
      #endif
      vec3 lit=zone==1?west(p,n):zone==2?leave(p,n):zone==3?west(vec3(p.x,p.y,-2.5),n)*.8+chamber()*.75:aisle(p,n);
      // 床際と入隅の陰り。
      if(abs(n.y)<.5)lit*=.72+.28*smoothstep(kind.z,kind.z+.22,L.y);
      vec3 c=base*lit;
      #ifdef PRINT
      // 自ら光る掲示は、周囲が暗くても一定の明るさを保つ。
      c+=page.rgb*page.rgb*page.a*kind.w;
      #endif
      if(gloss>0.){
        vec3 r=reflect(ray,n);
        float f=gloss+(1.-gloss)*pow(1.-min(1.,abs(dot(ray,n))),5.)*(k==0?.05:.42);
        if(zone==0)c+=f*mirrorAisle(p,r,blur);
        else c+=f*lit*.35;
      }
      gl_FragColor=vec4(film(c),1.);
    }`});const led=new T4.ShaderMaterial({uniforms:shared,vertexColors:true,vertexShader:VERTEX,fragmentShader:head+`
    void main(){
      vec3 eye=hall(cameraPosition),ray=L-eye;
      float far=length(ray);
      ray/=max(far,.0001);
      vec3 c=texture2D(sideMap,U).rgb*power.w;
      if(P.y<captureFloor)discard;
      if(kind.y>.5){gl_FragColor=vec4(film(vec3(.006,.007,.010)+tone*aisle(L+N*.004,normalize(N))),1.);return;}
      vec2 g=vec2(U.x*25.09,U.y*2.25)/.0039;
      float fine=1.-smoothstep(.45,2.1,far);
      if(fine>.001){
        vec2 q=fract(g)-.5;
        float d=dot(q,q);
        c*=mix(1.,2.35*exp(-d*13.),fine*.8);
      }
      // 盤の継ぎ目は500mm角。点灯した面ではごく薄い。
      vec2 s=abs(fract(vec2(U.x*25.09,U.y*2.25+.125)/.5)-.5)*.5;
      c*=1.-.10*(1.-smoothstep(.001,.003,min(.25-s.x,.25-s.y)))*(1.-smoothstep(2.,6.,far));
      c*=.72+.28*smoothstep(.0,.45,abs(dot(ray,normalize(N))));
      gl_FragColor=vec4(film(c+vec3(.0025,.003,.0042)),1.);
    }`});const machine=new T4.ShaderMaterial({defines:{LINKS:5},uniforms:shared,vertexColors:true,vertexShader:VERTEX,fragmentShader:head+BLACK+`
    void main(){
      if(P.y<captureFloor)discard;
      gl_FragColor=vec4(film(paintBlack(L,normalize(N),normalize(L-hall(cameraPosition)),tone)),1.);
    }`});return{still:make(false),print:make(true),led,machine}}function bands(){const b=builder(),{quad}=b,lo=2.21,hi=4.46,u=-14.5,v=-15.58,frame={c:[.03,.032,.04],k:0,z:1};const s=x=>(-3.1-x)/25.1,r=x=>.5+(x+14.57)/25.08;const faces=[[[u,lo,-3.1],[u,lo,v],[u,hi,v],[u,hi,-3.1],s(-3.1),s(v)],[[u,lo,v],[-2.03,lo,v],[-2.03,hi,v],[u,hi,v],r(u),r(-2.03)]];for(const[a,c,d,e]of faces)quad(a,c,d,e,{c:[1,1,1],k:0});for(const[y,z,w]of[[lo,-.012,0],[hi,0,.012]]){quad([u-.07,y+z,-3.1],[u-.07,y+z,v],[u,y+z,v],[u,y+z,-3.1],frame);quad([u,y+z,-3.1],[u,y+z,v],[u,y+w,v],[u,y+w,-3.1],frame);quad([u,y+z,v-.07],[-2.03,y+z,v-.07],[-2.03,y+z,v],[u,y+z,v],frame);quad([u,y+z,v],[-2.03,y+z,v],[-2.03,y+w,v],[u,y+w,v],frame)}quad([u-.07,lo,-3.1],[u,lo,-3.1],[u,hi,-3.1],[u-.07,hi,-3.1],frame);quad([-2.03,lo,v],[-2.03,lo,v-.07],[-2.03,hi,v-.07],[-2.03,hi,v],frame);const g=b.geometry(),q=g.attributes.uv;for(let i=0;i<2;i++){const[,,,,a,c]=faces[i];for(const[j,x,y]of[[0,a,0],[1,c,0],[2,c,1],[3,a,1]])q.setXY(i*4+j,x,y)}return g}import*as T5 from"./lib/three.module.min.js";var WALL=[2.42,2.78];var STAFF=[.62,1.76];var TAG=[.297,.21];var rough=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1);seed^=seed+Math.imul(seed^seed>>>7,seed|61);return((seed^seed>>>14)>>>0)/4294967296};var GO='"Hiragino Kaku Gothic ProN","Noto Sans JP","Yu Gothic",Meiryo,sans-serif';var SANS='"Helvetica Neue",Helvetica,Arial,sans-serif';var SERIF='"Baskerville","Libre Baskerville","Times New Roman",Georgia,serif';function wall(g,k){const X=x=>x*k,Y=y=>(WALL[1]-y)*k,W=WALL[0];g.fillStyle="#57565a";g.fillRect(0,0,X(W),Y(0));const r=rough(97);for(let i=0;i<900;i++){g.fillStyle=r()<.5?"rgba(255,255,255,.012)":"rgba(0,0,0,.016)";g.fillRect(r()*X(W),r()*Y(0),(.05+r()*.3)*k,1+r()*2)}g.fillStyle="rgba(205,205,208,.35)";g.fillRect(0,Y(1.302),X(W),Math.max(1,.003*k));const write=(text,x,y,h,font,wide=0,color="#f1f0ee",weight="700",style="")=>{g.save();g.fillStyle=color;g.textAlign="center";g.textBaseline="alphabetic";g.font=`${style} ${weight} ${h/.72*k}px ${font}`;const w=g.measureText(text).width||1;g.translate(X(x),Y(y-h/2));g.scale(wide?wide*k/w:1,1);g.fillText(text,0,0);g.restore()};const line=(pts,w,color="#f1f0ee")=>{g.strokeStyle=color;g.lineWidth=w*k;g.lineCap="round";g.lineJoin="round";g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.stroke()};const fill=(pts,color="#f1f0ee")=>{g.fillStyle=color;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(X(x),Y(y)):g.moveTo(X(x),Y(y)));g.closePath();g.fill()};const ring=(x,y,a,b,w,from=0,to=Math.PI*2)=>{g.strokeStyle="#f1f0ee";g.lineWidth=w*k;g.beginPath();g.ellipse(X(x),Y(y),a*k,b*k,0,from,to);g.stroke()};const A=.74,B=1.41,C2=2.075;null2(g,X(B),Y(2.365),.115*k,"#dedcd8");g.fillStyle="#d6cfc4";g.fillRect(X(.42),Y(2.27),X(1.95),Math.max(2,.01*k));write("Asahi",A-.155,1.985,.105,SANS,.24);write("KASEI",A+.125,1.985,.118,SANS,.3,void 0,"800");write("旭化成ホームズ",A+.03,1.868,.056,GO,.44,void 0,"500");ring(B+.015,1.945,.115,.155,.03,-1.05,.35);ring(B-.02,1.945,.115,.155,.03,2,3.3);write("IBIDEN",B,1.945,.135,SANS,.5,void 0,"800");write("OLYMPUS",C2,1.965,.095,SANS,.5,void 0,"800");fill([[C2-.25,1.893],[C2+.25,1.879],[C2+.25,1.866],[C2-.05,1.878]]);write("Sustainable",A,1.468,.075,'"Chalkboard SE","Comic Neue",'+SANS,.44,void 0,"400");write("Pavilion 2025",A,1.352,.082,'"Chalkboard SE","Comic Neue",'+SANS,.52,void 0,"400");write("JTEKT",B,1.42,.165,'"Rockwell","Roboto Slab",'+SERIF,.52,void 0,"800");fill([[C2-.255,1.475],[C2-.165,1.475],[C2-.185,1.43],[C2-.135,1.43],[C2-.18,1.325],[C2-.225,1.325],[C2-.205,1.4],[C2-.262,1.4]]);g.fillStyle="#f1f0ee";g.beginPath();g.ellipse(X(C2-.122),Y(1.458),.026*k,.03*k,0,0,7);g.fill();write("TOYOTA",C2+.085,1.4,.085,SANS,.335,void 0,"500");write("FANUC",A,.925,.135,SANS,.58,void 0,"800");write("MIZUHO",B,1.045,.115,'"Optima","Gill Sans",'+SANS,.46,void 0,"700");g.strokeStyle="#f1f0ee";g.lineWidth=.018*k;g.beginPath();g.moveTo(X(B-.19),Y(.925));g.quadraticCurveTo(X(B+.05),Y(.985),X(B+.235),Y(.955));g.stroke();write("みずほ銀行",B,.8,.085,GO,.38,void 0,"700");ring(C2,.985,.135,.165,.02);g.beginPath();g.fillStyle="#f1f0ee";g.moveTo(X(C2-.115),Y(1.055));g.quadraticCurveTo(X(C2-.035),Y(1.035),X(C2),Y(.915));g.quadraticCurveTo(X(C2+.035),Y(1.035),X(C2+.115),Y(1.055));g.quadraticCurveTo(X(C2+.06),Y(1),X(C2),Y(.872));g.quadraticCurveTo(X(C2-.06),Y(1),X(C2-.115),Y(1.055));g.fill();write("mazda",C2,.735,.082,'"Eurostile","Michroma",'+SANS,.34,void 0,"800");ring(A-.2,.475,.05,.072,.014);line([[A-.285,.405],[A-.115,.545]],.016);write("トヨタ車体",A+.075,.505,.066,GO,.36,void 0,"800");write("TOYOTA AUTO BODY",A+.075,.43,.028,SANS,.36,void 0,"500");fill([[B-.235,.555],[B-.135,.555],[B-.145,.53],[B-.18,.53],[B-.205,.435],[B-.23,.435],[B-.205,.53],[B-.24,.53]]);ring(B-.155,.485,.03,.033,.014);write("トヨタ紡織",B+.08,.525,.058,GO,.31,void 0,"800");write("TOYOTA BOSHOKU",B+.08,.462,.024,SANS,.31,void 0,"500");write("accenture",C2,.455,.062,SANS,.37,void 0,"700");line([[C2+.03,.545],[C2+.062,.53],[C2+.03,.515]],.012);write("NEC",A+.02,.262,.095,SANS,.27,void 0,"800");write("\\Orchestrating a brighter world",A+.02,.18,.026,SANS,.42,void 0,"400");write("パビリオン協賛・移設パートナー募集中",B-.05,.12,.026,GO,.62,void 0,"500");write("We are accepting applications for sponsorship and relocation of the null² pavilion.",B-.05,.062,.022,"Menlo,Consolas,monospace",1.62,void 0,"400");const q=.092,qx=2.315,qy=.045;g.fillStyle="#e9e8e6";g.fillRect(X(qx),Y(qy+q),q*k,q*k);g.fillStyle="#4b4a4d";for(const[a,b]of[[0,.68],[.68,.68],[0,0]]){g.fillRect(X(qx+q*(.05+a*.92)),Y(qy+q*(.05+b*.92+.25)),q*.25*k,q*.25*k)}g.globalAlpha=.45;g.fillRect(X(qx+q*.36),Y(qy+q*.9),q*.26*k,q*.8*k);g.fillRect(X(qx+q*.08),Y(qy+q*.62),q*.84*k,q*.26*k);g.globalAlpha=1}function null2(g,x,y,h,color){g.save();g.translate(x,y);g.strokeStyle=color;g.lineWidth=h*.055;g.lineCap="round";g.lineJoin="round";const p=pts=>{g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a*h,-b*h):g.moveTo(a*h,-b*h));g.stroke()};p([[-.98,-.42],[-.98,.16]]);p([[-.98,.05],[-.8,.17],[-.7,.08],[-.7,-.42]]);p([[-.5,.15],[-.5,-.32],[-.38,-.43],[-.22,-.3]]);p([[-.2,.15],[-.2,-.42]]);p([[.06,.56],[.02,-.42]]);p([[.31,.56],[.27,-.42]]);p([[.5,.5],[.56,.58],[.66,.56],[.68,.46],[.5,.24],[.7,.24]]);g.restore()}function staff(g,k){const W=STAFF[0]*k,H2=STAFF[1]*k,y=m=>H2-(m-.22)*k;g.fillStyle="#4a4847";g.fillRect(0,0,W,H2);null2(g,W*.41,y(1.8),.052*k,"#e6e2dc");g.fillStyle="#e6e2dc";g.textAlign="left";g.textBaseline="alphabetic";g.font=`400 ${.062*k}px ${SERIF}`;g.fillText("Staff",W*.505,y(1.778));g.fillRect(W*.03,y(1.722),W*.94,Math.max(1,.004*k));const r=rough(20250413),row=(m,words,h)=>{let total=0;const w=Array.from({length:words},(_,i)=>{const a=(.022+.03*r())*k;total+=a+.007*k;return a});let x=(W-total)/2;for(const a of w){for(let p=0;p<a;p+=h*.42){g.globalAlpha=.42+.38*r();const tall=r()<.28?1.45:1;g.fillRect(x+p,y(m)-h*tall,h*(.2+.14*r()),h*tall)}g.globalAlpha=.4;g.fillRect(x,y(m)-h*.16,a,h*.16);g.fillRect(x,y(m)-h,a,h*.14);x+=a+.007*k}g.globalAlpha=1};row(1.592,2,.0095*k);for(let i=0;i<25;i++)row(1.512-i*.0525,7+Math.floor(r()*3),.0095*k)}function tag(g,k){const W=TAG[0]*k,H2=TAG[1]*k;g.fillStyle="#17151d";g.fillRect(0,0,W,H2);g.fillStyle="#8f8de0";g.textAlign="center";g.textBaseline="alphabetic";g.font=`400 ${.062*k}px ${SERIF}`;const w=g.measureText("#null2").width||1;g.save();g.translate(W/2,H2*.6);g.scale(.236*k/w,1);g.fillText("#null2",0,0);g.restore()}function prints(mobile){const k=mobile?300:560,gap=6;const canvas=document.createElement("canvas");const w=[WALL[0]*k,STAFF[0]*k,TAG[0]*k].map(Math.ceil),h=[WALL[1]*k,STAFF[1]*k,TAG[1]*k].map(Math.ceil);canvas.width=w[0]+gap+w[1];canvas.height=h[0];const g=canvas.getContext("2d");const slot=[[0,0,w[0],h[0]],[w[0]+gap,0,w[1],h[1]],[w[0]+gap,h[1]+gap,w[2],h[2]]];[wall,staff,tag].forEach((draw,i)=>{const[x,y2,a,b2]=slot[i];g.save();g.beginPath();g.rect(x,y2,a,b2);g.clip();g.translate(x,y2);draw(g,k);g.restore()});const map=new T5.CanvasTexture(canvas);map.colorSpace=T5.NoColorSpace;map.minFilter=T5.LinearMipmapLinearFilter;map.anisotropy=mobile?4:8;map.generateMipmaps=true;const b=builder(),put=(i,a,c2,d,e,o)=>{b.quad(a,c2,d,e,o);const[x,y2,p,q]=slot[i],u=v=>v/canvas.width,t=v=>1-v/canvas.height;corners.push([u(x+.5),t(y2+q-.5)],[u(x+p-.5),t(y2+q-.5)],[u(x+p-.5),t(y2+.5)],[u(x+.5),t(y2+.5)])};const corners=[],E=-14.09+.004;put(0,[-1.92,0,E],[.5,0,E],[.5,2.78,E],[-1.92,2.78,E],{c:[1,1,1],k:6,z:2});const s=-13.09+.006,m=-1.76;put(1,[s,.22,m+.31],[s,.22,m-.31],[s,1.98,m-.31],[s,1.98,m+.31],{c:[1,1,1],k:6,z:1,e:.02});const n2=-2-.004,c=-12.34,y=1.56;put(2,[n2,y-.105,c-.1485],[n2,y-.105,c+.1485],[n2,y+.105,c+.1485],[n2,y+.105,c-.1485],{c:[1,1,1],k:6,z:0,e:.28});const geometry=b.geometry(),uv=geometry.attributes.uv;corners.forEach(([x,q],i)=>uv.setXY(i,x,q));return{map,geometry}}import*as T6 from"./lib/three.module.min.js";var COLOR={ceil:`
vec3 idle(vec2 p){
  float X=p.x+4.375,Y=p.y+4.355,drift=t*.011;
  float mid=4.33+.16*sin(Y*1.7+.4)+.22*(fbm(vec2(Y*2.1,drift))-.5),side=X-mid;
  float v=threads(Y*1.2+.010*sin(X*.8+drift*3.)+.004*X),w=threads(Y*.62+9.+.006*X),fine=threads(Y*3.1+.03*n2(vec2(X*.6,Y*2.))+4.);
  float low=smoothstep(.3,3.,Y);
  // 割れ目の北側。上ほど濃い青で、半透明の面が重なる。
  vec3 a=mix(vec3(.02,.24,.70),vec3(.07,.58,.93),smoothstep(.36,.58,v+.20*low));
  a=mix(a,vec3(.005,.07,.36),smoothstep(.54,.38,w)*(1.-.75*low));
  a=mix(a,vec3(.40,.84,.97),smoothstep(.56,.74,v)*(.30+.55*low));
  a=mix(a,vec3(.22,.76,.96),.55*smoothstep(1.9,3.1,Y));
  vec4 o=cells(p*vec2(.95,.8)+vec2(3.+drift,1.)+.5*vec2(fbm(p*.9)-.5,fbm(p*.8+4.)-.5),1.);
  float leaf=hash(vec2(o.z,o.w)),haze=smoothstep(2.7,1.2,Y)*smoothstep(-.5,-1.,side);
  a=mix(a,leaf<.40?vec3(.02,.20,.31):leaf<.6?a*1.18+vec3(.02,.07,.08):a,haze*smoothstep(.0,.05,o.y)*.55);
  a+=vec3(.70,.84,.88)*haze*smoothstep(.62,.80,fbm(turn(p,.9)*vec2(1.6,4.2)))*.5;
  // 南側。橙の光から乳白、白と水色の縞へ抜ける。
  float r=max(side,0.);
  vec3 b=mix(vec3(.06,.60,.90),vec3(.42,.87,.98),smoothstep(.36,.60,v+.10*low));
  b=mix(b,vec3(.93,.98,1.),smoothstep(.57,.70,v)*(1.-.65*smoothstep(2.4,3.6,Y))*.85);
  b=mix(b,vec3(.03,.34,.72),smoothstep(.40,.30,fine)*(1.-.6*low)*.7);
  float deep=exp(-pow((Y-.24)/.12,2.))+exp(-pow((Y-.86)/.15,2.))+.7*exp(-pow((Y-1.52)/.06,2.));
  b=mix(b,mix(vec3(.02,.12,.52),vec3(.05,.34,.80),fine),min(1.,deep)*smoothstep(.70,.40,v)*smoothstep(.2,1.,r));
  float under=smoothstep(4.15,4.5,Y+.25*(v-.5))*smoothstep(.9,2.6,r+.5*(w-.5));
  b=mix(b,mix(vec3(.01,.12,.48),vec3(.08,.45,.84),smoothstep(.35,.7,v)),under);
  float cream=exp(-pow((Y-.52)/.20,2.))+.55*exp(-r*1.3)*smoothstep(2.6,.8,Y);
  b=mix(b,vec3(1.,.95,.89),min(1.,cream)*.9);
  vec2 sun=vec2(side-.32,(Y-.30)*1.15);
  b=mix(b,mix(vec3(1.,.44,.24),vec3(1.,.74,.60),smoothstep(.25,.75,length(sun))),(1.-smoothstep(.30,.95,length(sun)+.3*(v-.5)))*.95);
  vec3 c=mix(a,b,smoothstep(-.12,.12,side+.2*(v-.5)));
  c*=.70+.55*fine;
  // 割れ目。横へ伸びた破片が黒い輪郭で詰まる。
  float hw=.50-.24*smoothstep(1.2,2.7,Y),crack=(1.-smoothstep(hw-.10,hw+.06,abs(side+.5*(fbm(p*3.1)-.5))))*(1.-smoothstep(2.4,3.,Y));
  vec4 k=cells(vec2(X*4.6,Y*25.)+2.4*vec2(fbm(p*5.)-.5,fbm(p*5.+3.)-.5),1.);
  float id=hash(vec2(k.z,k.w));
  vec3 shard=id<.42?vec3(.58,.07,.10):id<.56?vec3(.92,.40,.32):id<.76?vec3(.03,.17,.24):id<.90?vec3(.32,.64,.74):vec3(.94,.88,.82);
  c=mix(c,shard*(.20+1.1*n2(vec2(X*5.,Y*62.)))*smoothstep(.02,.20,k.y),crack*(.80+.20*step(.25,n2(vec2(X*7.,Y*30.)))));
  // 乳白の塊。縁は溶けて入り組む。
  float cx=4.22+.13*(Y-3.)+.12*sin(Y*2.1),wide=mix(-.10,.70,smoothstep(2.4,3.7,Y))*(1.-.30*smoothstep(4.8,6.4,Y));
  float blob=wide-abs(X-cx)+.75*(fbm(p*1.9+vec2(3.,drift))-.5)+.20*(n2(p*7.)-.5);
  // 塊の周りの黒い輪郭の網。中は明るい水色か乳白。
  float ring=smoothstep(-1.35,-.15,blob)*smoothstep(2.3,3.1,Y)*(1.-smoothstep(5.6,6.4,Y));
  vec4 h=cells(p*3.3+1.1*vec2(fbm(p*2.3)-.5,fbm(p*2.1+5.)-.5),.95);
  float on=step(hash(vec2(h.z+3.,h.w)),ring*.95),line=max(1.-smoothstep(.02,.05+.13*n2(p*6.),h.y),.9*curl(p*3.1,7.)*step(.55,n2(p*2.6+8.)));
  float tint=hash(vec2(h.w,h.z+7.));
  vec3 fill=tint<.45?vec3(.58,.88,.95):tint<.75?vec3(.93,.95,.96):tint<.88?vec3(.55,.78,.80):mix(vec3(.9,.5,.8),vec3(.5,.9,.7),fract(h.x*3.));
  c=mix(c,mix(fill,vec3(.015,.05,.07),line),on*(.45+.55*line));
  // 塊から離れた暗い一帯。色の破片が横に並ぶ。
  float gloom=smoothstep(4.75,5.55,Y+1.3*(fbm(p*1.05+vec2(7.,drift))-.5)+.25*smoothstep(1.,3.,abs(X-4.3)))*(1.-smoothstep(-.12,.10,blob));
  vec4 g=cells(vec2(X*2.4,Y*4.4)+1.7*vec2(fbm(p*1.7)-.5,fbm(p*1.6+4.)-.5),.95);
  float pick=hash(vec2(g.z+3.,g.w+8.)),far=smoothstep(6.0,6.8,Y);
  vec3 night=mix(vec3(.006,.040,.055),vec3(.03,.24,.27),n2(p*1.9+3.)*n2(p*4.3)*(.7+.9*far));
  vec3 rock=pick<.10?vec3(.96,.38,.17):pick<.17?vec3(.72,.09,.12):pick<.27?vec3(.42,.80,.86):pick<.34?vec3(.10,.27,.76):pick<.42?vec3(.95,.86,.76):pick<.47?vec3(.72,.52,.82):vec3(.04,.20,.23);
  // 色の破片は群れになり、間は暗いまま。どれも横へ刷毛で引いたような筋が入る。
  float herd=smoothstep(.44,.60,fbm(vec2(X*.9,Y*1.5)+11.))*(1.-.35*far),brush=n2(vec2(X*2.2,Y*26.)+pick*9.);
  rock=mix(vec3(.03,.17,.20),rock,herd)*(.30+1.0*brush);
  c=mix(c,mix(night*(.6+.8*brush),rock,smoothstep(.03,.22,g.y+.10*(brush-.5))),gloom);
  c+=vec3(.62,.80,.82)*curl(vec2(X*1.5,Y*2.6),6.)*gloom*.55*step(.5,n2(p*1.7+2.));
  // 西寄りの大きな淡い破片。
  vec2 q=turn(vec2(X-2.6,Y-7.25),.35);
  float e=abs(q.x)/.80+abs(q.y)/.62+.35*(fbm(p*2.7)-.5);
  c=mix(c,vec3(.40,.78,.80)*(.72+.42*fbm(p*5.)),(1.-smoothstep(.96,1.02,e))*gloom);
  c=mix(c,vec3(1.,.93,.86)*(.90+.12*n2(p*4.))*(1.-.85*(1.-smoothstep(.05,.09,length(fract(p*3.7+.4*n2(p*9.))-.5)))*step(.80,hash(floor(p*3.7)))),smoothstep(-.02,.05,blob));
  return c;
}`,floor:`
vec3 idle(vec2 p){
  float drift=t*.013;
  vec2 q=turn(p,.42);
  q=q+vec2(0.,.62*sin(q.x*.62+.6+drift)+.95*(fbm(q*.55+vec2(drift,3.))-.5));
  float v=threads(q.y*1.15),h=n1(q.y*2.3+1.);
  float thin=smoothstep(.57,.72,v)*(.25+.9*n2(q*vec2(.55,3.)));
  vec3 c=mix(vec3(.004,.014,.020),mix(ink(fract(h*3.1+.42)),vec3(.16,.52,.62),.45),clamp(thin,0.,1.)*.62);
  c+=vec3(.01,.12,.15)*smoothstep(.35,.7,n2(q*vec2(.4,1.9)+5.));
  c+=vec3(.04,.07,.40)*smoothstep(.70,.90,n1(q.y*5.3+8.))*smoothstep(.3,.8,n2(q*vec2(.3,1.)+2.));
  // 塊は縁に沿って同じ流線が密になる。
  for(int i=0;i<5;i++){
    vec2 m=i==0?vec2(-2.2,1.55):i==1?vec2(.35,2.75):i==2?vec2(2.55,-.35):i==3?vec2(-.75,-1.05):vec2(-2.9,-2.75);
    vec2 r=i==0?vec2(1.45,.50):i==1?vec2(1.05,.34):i==2?vec2(1.05,.44):i==3?vec2(.30,.18):vec2(.85,.34);
    vec2 g=turn(p-m-.06*vec2(sin(drift*3.+float(i)),cos(drift*2.+float(i)*2.)),i==0?.12:i==1?-.15:i==2?.62:i==3?-.4:.25);
    float e=length(g/r)-1.-.55*(fbm(g*1.9+float(i)*5.)-.5);
    vec3 dye=i==0?mix(vec3(.97,.72,.58),vec3(.90,.66,.74),smoothstep(-.6,.6,g.x)):i==1?mix(vec3(.80,.70,.88),vec3(.50,.82,.88),smoothstep(-.5,.7,g.x)):i==2?vec3(.36,.80,.86):i==3?vec3(.86,.14,.14):vec3(.96,.90,.80);
    float ring=smoothstep(.0,.75,e),band=.5+.5*sin(e*46.+2.*n2(p*2.));
    c=mix(c,mix(vec3(.06,.42,.48),vec3(.010),smoothstep(.2,.9,band)),(1.-ring)*step(0.,e)*.85*(i==3?.3:1.));
    c=mix(c,dye*(.84+.20*n2(p*3.)),1.-smoothstep(-.02,.015,e));
  }
  // 縞の束。西の端は細く閉じる。
  float along=smoothstep(-1.75,-2.35,p.y),x=(p.x-1.2)/(.30+.24*along);
  float s=threads(p.x*2.6+.02*sin(p.y*2.));
  vec3 dye=x<-.35?mix(vec3(.05,.25,.72),vec3(.25,.70,.92),s):x<.15?mix(vec3(.10,.20,.62),vec3(.88,.86,.96),smoothstep(.45,.65,s)):x<.55?mix(vec3(.55,.12,.45),vec3(.92,.45,.62),s):mix(vec3(.04,.20,.55),vec3(.30,.60,.88),s);
  c=mix(c,dye*(.45+.8*smoothstep(.36,.62,s)),along*(1.-smoothstep(.85,1.05,abs(x)))*.92);
  // 白い飛沫。
  float field=smoothstep(.50,.74,fbm(q*vec2(.8,1.7)+11.));
  c+=vec3(.86,.94,.96)*max(grain(p,.052,.26*field,0.),grain(p+3.1,.031,.30*field,1.))*.9;
  return c;
}`,slab:`
vec3 idle(vec2 p){
  float drift=t*.02;
  // 糸の流れ。上半分は右へ寄りながら石へ集まる。
  float fall=clamp((2.24-p.y)/1.05,0.,1.),xi=p.x-.52*fall*sqrt(fall)+.05*(fbm(p*2.3+drift)-.5);
  float v=threads(xi*2.9+.02*p.y),h=n1(xi*8.+3.);
  vec3 c=vec3(.006,.016,.024);
  vec3 silk=xi<-.24?mix(vec3(.50,.80,.95),vec3(.88,.86,.98),smoothstep(-.52,-.30,xi)):xi<.02?mix(vec3(.04,.18,.60),vec3(.30,.66,.94),v):ink(fract(h*2.7+.1));
  float lay=xi<-.24?smoothstep(-.60,-.50,xi)*(.78+.3*v):xi<.02?.35+.85*smoothstep(.40,.60,v):smoothstep(.57,.66,v)*(xi<.30?.95:.55)*smoothstep(1.,.5,xi);
  lay*=1.-smoothstep(.0,.10,abs(xi+.23)-.45)*0.;
  c=mix(c,silk,clamp(lay,0.,1.)*smoothstep(1.02,1.30,p.y));
  c=mix(c,vec3(.80,.12,.14),smoothstep(.05,.0,abs(xi+.13)-.012)*smoothstep(1.35,1.5,p.y)*(1.-smoothstep(1.75,1.9,p.y)));
  c=mix(c,vec3(.95,.90,.82),(1.-smoothstep(.006,.018,abs(xi-.36-.03*sin(p.y*9.))))*smoothstep(1.35,1.5,p.y));
  // 左上の水色の面と、縁の黒い切れ込み。
  float sky=(-.52-xi-.10*(fbm(p*3.)-.5))*2.;
  float cut=1.-smoothstep(.012,.03,abs(p.y-1.86-.35*(p.x+.75)+.12*sin(p.x*13.)));
  c=mix(c,mix(vec3(.12,.52,.88),vec3(.34,.82,.95),smoothstep(1.3,2.2,p.y+.3*p.x))*(1.-.85*cut),smoothstep(-.02,.05,sky)*smoothstep(1.36,1.46,p.y+.25*p.x));
  // 右上の暗い青緑。
  c=mix(c,vec3(.02,.17,.21)*(.5+n2(p*vec2(5.,2.))),smoothstep(.55,.70,p.x)*smoothstep(1.0,1.5,p.y));
  // 右下と左下へ抜ける糸の束。
  float low=smoothstep(.98,.72,p.y),bend=p.x-.78+.16*(1.-p.y)*(1.-p.y);
  float s=threads(bend*3.1+4.);
  vec3 dye=s<.5?vec3(.42,.06,.30):n1(bend*21.)<.4?vec3(.16,.34,.82):vec3(.96,.80,.88);
  c=mix(c,dye*(.35+.9*smoothstep(.38,.62,s)),low*(1.-smoothstep(.13,.20,abs(bend)))*.95);
  vec2 g=p-vec2(-.02,.72);
  float a=atan(g.x,-g.y),f=threads(a*1.5+7.);
  c=mix(c,ink(fract(n1(a*9.)*2.9+.3))*(.4+.8*f),smoothstep(.52,.64,f)*smoothstep(.55,.28,p.y)*step(p.x,.22)*.95);
  // 左下の青い陰と、白く細い筋の網。
  c+=vec3(.02,.09,.15)*smoothstep(.75,.2,length((p-vec2(-.35,.80))/vec2(1.,.8)))*(.4+n2(p*7.));
  float zone=smoothstep(1.30,1.05,p.y)*smoothstep(.12,.30,p.y);
  c+=vec3(.72,.82,.84)*max(curl(p*4.1+vec2(2.,drift),8.),curl(p*8.3,6.))*zone*.75;
  c+=vec3(.86,.90,.92)*max(grain(turn(p,.5),.027,.20*zone+.06,2.),grain(turn(p,1.1),.016,.16*zone+.05,3.))*.6;
  // 石。
  for(int i=0;i<14;i++){
    vec2 m=i==0?vec2(.16,1.22):i==1?vec2(.25,.82):i==2?vec2(.57,1.12):i==3?vec2(.50,.36):i==4?vec2(-.07,1.05):i==5?vec2(-.77,1.51):i==6?vec2(-.80,1.21):i==7?vec2(-.28,1.16):i==8?vec2(-.50,1.37):i==9?vec2(-.35,1.77):i==10?vec2(-.40,1.60):i==11?vec2(.14,.53):i==12?vec2(.17,.41):vec2(-.20,1.36);
    vec2 r=i==0?vec2(.225,.165):i==1?vec2(.185,.145):i==2?vec2(.095,.195):i==3?vec2(.31,.38):i==4?vec2(.085,.080):i==5?vec2(.20,.080):i==6?vec2(.165,.080):i==7?vec2(.11,.070):i==8?vec2(.09,.052):i==9?vec2(.11,.080):i==10?vec2(.055,.11):i==11?vec2(.07,.065):i==12?vec2(.065,.055):vec2(.10,.06);
    float k=i==0?.62:i==1?-.60:i==2?.42:i==3?.06:i==4?.7:i==5?-.62:i==6?-.52:i==7?.35:i==8?.5:i==9?-.3:i==10?.4:i==11?0.:i==12?.2:.6;
    vec2 e=abs(turn(p-m-.010*vec2(sin(drift*4.+float(i)*2.),cos(drift*3.+float(i))),k)),q=turn(p-m,k);
    if(i==3)e.x*=1.+.75*smoothstep(-.30,.38,q.y);
    e/=r;
    float z=pow(pow(e.x,3.4)+pow(e.y,3.4),.294)-1.;
    vec3 stone=i==0?mix(vec3(.22,.72,.92),vec3(.42,.84,.90),q.x*2.+.5):i==1?mix(vec3(.98,.72,.70),vec3(.70,.68,.96),q.y*3.4+.5):i==2?mix(vec3(1.,.80,.46),vec3(.99,.92,.74),q.y*2.5+.5):i==3?mix(vec3(1.,.90,.68),vec3(.97,.94,.90),q.y*1.5+.5):i==4?vec3(.18,.74,.88):i==5?vec3(.44,.06,.20):i==6?mix(vec3(.90,.10,.16),vec3(.52,.36,.86),q.x*2.6+.4):i==7?vec3(.90,.30,.28):i==8?vec3(.85,.10,.22):i==9?vec3(.99,.72,.56):i==10?vec3(.80,.76,.96):i==11?vec3(.98,.76,.34):i==12?vec3(.86,.18,.10):vec3(.62,.10,.30);
    float lo=min(r.x,r.y),edge=z*lo;
    c*=1.-.9*(1.-smoothstep(.004,.018,edge))*step(0.,edge);
    c=mix(c,stone*(.90+.12*n2(p*9.))+vec3(.12)*(1.-smoothstep(.0,.02,abs(edge+.012))),1.-smoothstep(-.006,.004,edge));
  }
  // 右の赤い石。横の割れ目で何枚にも分かれる。
  vec2 q=p-vec2(.84,1.0);
  float z=max(abs(q.x+.25*q.y)/.12,abs(q.y)/.24)+.30*(fbm(p*9.)-.5);
  c=mix(c,vec3(.95,.24,.13)*(.55+.6*smoothstep(.2,.4,abs(fract(p.y*14.+1.2*n2(p*8.))-.5))),1.-smoothstep(.92,1.,z));
  return c;
}`,side:`
vec3 petal(vec2 g,vec2 r,float warm){
  // 先の尖った花弁。芯は乳白、縁は橙から青へ変わる。
  float e=length(vec2(g.x/(r.x*(1.05-.62*smoothstep(-r.y,r.y,g.y))),g.y/r.y));
  vec3 c=mix(vec3(1.,.94,.86),mix(vec3(.99,.62,.46),vec3(.45,.86,.88),warm),smoothstep(.50,.90,e));
  c=mix(c,mix(vec3(.72,.10,.08),vec3(.10,.22,.62),warm),smoothstep(.86,1.02,e));
  return c*(1.-smoothstep(.98,1.12,e));
}
// 蝶の翅。付け根から広がる細い脈。
vec4 wing(vec2 g,vec2 r,vec3 vein,vec2 root){
  vec2 q=g-root;
  float a=atan(q.x,q.y),v=smoothstep(.38,.62,threads(a*1.7+7.)),l=length(q);
  float e=length(g/r)+.22*(fbm(g*3.)-.5)+.05*v;
  vec3 c=mix(vec3(.93,.98,1.),vec3(.36,.82,.90),smoothstep(.2,.95,e)*(.5+.6*v));
  c=mix(c,vein,v*.75*smoothstep(.1,.35,l)*(1.-smoothstep(.55,.95,e)));
  c=mix(c,vec3(.10,.22,.30),smoothstep(.84,1.,e)*.8);
  return vec4(c,1.-smoothstep(.95,1.03,e));
}
vec3 idle(vec2 p){
  float drift=t*.012;
  vec3 c=vec3(.003,.012,.020);
  float north=1.-smoothstep(12.45,12.55,p.x);
  // ぼけた光の粒。手前の大きなものほど柔らかい。
  float near=smoothstep(4.2,2.2,p.x)*north;
  for(int i=0;i<2;i++){
    float k=i==0?2.9:6.1;
    vec4 f=cells(p*k+vec2(drift*2.,float(i)*9.),.9);
    float id=hash(vec2(f.z,f.w+float(i)*5.));
    vec3 dye=id<.4?vec3(.20,.56,.62):id<.7?vec3(.30,.26,.62):id<.9?vec3(.10,.30,.66):vec3(.62,.80,.84);
    c+=dye*(1.-smoothstep(.05,.34+.26*near,f.x*(1.+.8*n2(p*5.))))*step(fract(id*7.),.62*near)*smoothstep(1.45,.75,p.y)*.9;
  }
  vec2 g=(p-vec2(.75,1.05))/vec2(.95,.72);
  c+=mix(vec3(.10,.40,.48),vec3(.66,.86,.88),smoothstep(.9,.1,length(g)))*(1.-smoothstep(.35,1.15,length(g)+.4*(fbm(p*1.7)-.5)))*.85;
  // 赤と青の波紋。
  float wave=sin((p.y+.22*sin(p.x*3.1)+.30*fbm(p*2.7+drift))*46.+4.*n2(p*3.)),band=exp(-pow((p.x-4.05-.35*(p.y-.7))/.52,2.))*smoothstep(1.55,1.0,p.y);
  c=mix(c,mix(vec3(.80,.06,.09),mix(vec3(.12,.16,.72),vec3(.92,.90,.95),n2(p*9.)),step(.52,n2(p*2.6+4.))),smoothstep(.15,.75,wave)*band*.95);
  // 白く桃色がかった網。泡の縁が途切れながらつながる。
  float web=smoothstep(4.1,5.0,p.x)*(1.-smoothstep(8.2,8.9,p.x))+smoothstep(20.3,20.9,p.x)*(1.-smoothstep(24.2,25.,p.x))*.7;
  vec4 h=cells(p*6.4+1.5*vec2(fbm(p*2.6+drift)-.5,fbm(p*2.4+7.)-.5),1.),m=cells(p*13.+2.*vec2(fbm(p*5.)-.5,fbm(p*5.+3.)-.5),1.);
  float cord=max(max(curl(p*2.3+vec2(drift,0.),9.),curl(p*4.7+5.,6.)*.9),(1.-smoothstep(.02,.085,h.y))*step(.62,n2(p*5.)));
  c+=mix(vec3(.92,.76,.72),vec3(.76,.80,.96),n2(p*3.))*cord*web*smoothstep(.36,.52,fbm(p*1.3+vec2(5.,0.)))*.9;
  // 水色の細胞。
  for(int i=0;i<6;i++){
    vec2 at=i==0?vec2(5.32,1.86):i==1?vec2(5.88,.84):i==2?vec2(7.22,1.78):i==3?vec2(6.85,1.22):i==4?vec2(22.55,1.30):vec2(23.85,.62);
    vec2 r=i==0?vec2(.62,.27):i==1?vec2(.54,.25):i==2?vec2(.44,.24):i==3?vec2(.18,.10):i==4?vec2(.42,.62):vec2(.50,.28);
    vec2 q=turn(p-at,i==1?.62:i==4?.3:.1);
    float e=pow(pow(abs(q.x)/r.x,2.6)+pow(abs(q.y)/r.y,2.6),.385)+.42*(fbm(p*3.4+float(i)*3.)-.5);
    c=mix(c,vec3(.01,.02,.03),1.-smoothstep(1.0,1.16,e));
    c=mix(c,(i==2||i==3?vec3(.30,.74,.76):mix(vec3(.34,.82,.90),vec3(.62,.93,.97),n2(p*2.3)))*(.88+.2*n2(p*8.)),1.-smoothstep(.93,.98,e));
  }
  // 下から立つ細い糸の幕。右ほど赤い。
  float lean=(p.x-7.25)/(1.+.42*p.y),hang=threads(lean*2.7);
  float curtain=smoothstep(-1.35,-1.0,lean)*(1.-smoothstep(.95,1.12,lean))*smoothstep(1.15,.55,p.y+.35*(n1(lean*9.)-.5));
  c=mix(c,mix(vec3(.90,.80,.84),lean>.45?vec3(.78,.14,.16):vec3(.52,.48,.74),n1(lean*31.))*(.4+.9*hang),smoothstep(.50,.62,hang)*curtain);
  // 花弁と、縞の入った尾。
  for(int i=0;i<3;i++){
    vec2 at=i==0?vec2(2.52,1.78):i==1?vec2(1.72,1.52):vec2(1.05,1.92);
    float a=i==0?2.75:i==1?2.35:2.6;
    vec3 b=petal(turn(p-at-.03*vec2(sin(drift*5.+float(i)),cos(drift*4.+float(i))),a),i==0?vec2(.40,.56):i==1?vec2(.13,.62):vec2(.24,.60),0.);
    c=mix(c,b,clamp(max(b.x,max(b.y,b.z))*3.,0.,1.));
  }
  vec2 tail=p-vec2(3.05,1.45);
  float bow=tail.y+.72*tail.x-.20*sin(tail.x*3.2),reach=smoothstep(-.10,.10,tail.x)*(1.-smoothstep(.85,1.05,tail.x)),half_=.05+.17*smoothstep(0.,.7,tail.x);
  c=mix(c,mix(mix(vec3(.62,.42,.34),vec3(.95,.90,.84),step(.5,fract(bow*17.))),vec3(.42,.34,.62),smoothstep(.4,.9,tail.x)*.7),reach*(1.-smoothstep(half_-.03,half_,abs(bow)))*.95);
  // 蝶。
  for(int i=0;i<2;i++){
    vec2 o=p-(i==0?vec2(9.75,1.0):vec2(21.35,1.12));
    if(i==1)o.x=-o.x;
    vec4 a=wing(turn(o-vec2(-.12,.62),.15),vec2(.52,.56),vec3(.55,.80,.86),vec2(.1,-.5)),b=wing(turn(o-vec2(-.64,-.06),-.15),vec2(.70,.56),vec3(.95,.40,.20),vec2(.62,.05)),d=wing(turn(o-vec2(.28,-.50),-.25),vec2(.74,.46),vec3(.70,.88,.92),vec2(-.3,.45));
    float show=i==0?1.:.8;
    c=mix(c,d.rgb,d.a*show);c=mix(c,a.rgb,a.a*show);c=mix(c,b.rgb,b.a*show);
  }
  // 桃色の細かな網の三角。
  float tip=1.-smoothstep(0.,.10,max((1.15-p.y)*.9+abs(p.x-11.75)*.95-.06,p.x-12.5));
  c=mix(c,mix(vec3(.62,.42,.50),vec3(.80,.78,.98),n2(p*4.))*(.25+.9*(1.-smoothstep(.03,.14,cells(p*vec2(9.,13.),1.).y))),tip*step(p.x,12.52)*.85);
  // 東の壁の扇の幕。白・水色・青の細い糸で、縁はほつれて粒になる。
  float a=(p.x-16.28)/(.87+.42*p.y),e=abs(a)+.16*(n1(a*47.+p.y*2.)-.5),s=threads(a*4.3),z=n1(a*41.+2.);
  vec3 veil=mix(vec3(.01,.05,.12),z<.44?vec3(.93,.97,.98):z<.70?vec3(.44,.82,.90):z<.82?vec3(.18,.42,.84):z<.95?vec3(.90,.76,.84):vec3(.80,.24,.20),smoothstep(.34,.52,s))*(.72+.45*n1(a*9.+5.));
  c=mix(c,veil,1.-smoothstep(.86,1.02,e));
  float fringe=smoothstep(1.55,1.02,e)*smoothstep(.92,1.02,e)*smoothstep(.55,1.6,p.y);
  c+=mix(vec3(.92,.94,.96),vec3(.22,.36,.92),step(.7,n2(p*5.)))*max(grain(p,.040,.62*fringe,3.),curl(p*5.,6.)*fringe);
  // 淡い水色の大きな面。
  vec2 q=(p-vec2(19.28,1.12))/vec2(.86,1.30);
  float pale=pow(pow(abs(q.x),5.)+pow(abs(q.y),5.),.2)+.34*(fbm(p*1.9)-.5);
  c=mix(c,vec3(.50,.80,.84)*(.92+.14*fbm(p*2.)),1.-smoothstep(.93,.97,pale));
  // 糸のほつれ。
  float loose=exp(-pow((p.x-20.65-.25*p.y)/.34,2.));
  c=mix(c,mix(vec3(.94,.82,.86),vec3(.55,.60,.92),z),smoothstep(.56,.64,threads((p.x-.25*p.y)*2.3))*loose*smoothstep(.2,1.4,p.y)*.9);
  return c;
}`};var NOISE2=`
varying vec2 st;
uniform float t;
uniform int act,next;
uniform float mixing;
float hash(vec2 p){
  vec3 q=fract(vec3(p.x,p.y,p.x)*.1031);
  q+=dot(q,vec3(q.y,q.z,q.x)+33.33);
  return fract((q.x+q.y)*q.z);
}
vec2 hash2(vec2 p){
  vec3 q=fract(vec3(p.x,p.y,p.x)*vec3(.1031,.1030,.0973));
  q+=dot(q,vec3(q.y,q.z,q.x)+33.33);
  return fract(vec2(q.x+q.y,q.x+q.z)*vec2(q.z,q.y));
}
float n1(float x){
  float i=floor(x),f=x-i;
  return mix(hash(vec2(i,7.3)),hash(vec2(i+1.,7.3)),f*f*(3.-2.*f));
}
float n2(vec2 p){
  vec2 i=floor(p),f=p-i;
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
}
float fbm(vec2 p){
  return .53*n2(p)+.27*n2(p*2.03+vec2(7.1,3.7))+.13*n2(p*4.11+vec2(1.9,9.2))+.07*n2(p*8.3+vec2(4.4,6.1));
}
vec2 turn(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,c*p.y-s*p.x);}
// 最も近い核までの距離、境界までの距離、核の番号。
vec4 cells(vec2 p,float jitter){
  vec2 i=floor(p),f=p-i,near=vec2(0.),id=vec2(0.);
  float d=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(float(x),float(y)),r=g+.5+jitter*(hash2(i+g)-.5)-f;
    float a=dot(r,r);
    if(a<d){d=a;near=r;id=i+g;}
  }
  float e=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(float(x),float(y)),r=g+.5+jitter*(hash2(i+g)-.5)-f;
    vec2 k=r-near;
    float l=dot(k,k);
    if(l>.0001)e=min(e,dot(.5*(near+r),k)/sqrt(l));
  }
  return vec4(sqrt(d),e,id.x,id.y);
}
// 光る粒。size は粒の間隔（m）、fill は点く割合。
float grain(vec2 p,float size,float fill,float beat){
  vec2 q=p/size,i=floor(q),f=q-i;
  vec2 r=hash2(i+beat*17.);
  float a=hash(i*1.7+beat*31.);
  float k=.22+.26*hash(i+5.1);
  vec2 c=mix(vec2(k),vec2(1.-k),r);
  return step(a,fill)*(1.-smoothstep(k*.62,k,length(f-c)))*(.55+.45*hash(i+9.7));
}
// 波長のそろった波の重ね合わせ。しきい値で切ると迷路状の縞になる。
float maze(vec2 p,float k,float drift){
  float s=0.;
  vec2 w=p+vec2(n2(p*k*.085+vec2(drift*.3,3.)),n2(p*k*.085+vec2(8.,drift*.3)))*7./k;
  for(int i=0;i<7;i++){
    float a=float(i)*.8976+.31*sin(float(i)*4.1);
    s+=cos(k*(w.x*cos(a)+w.y*sin(a))+float(i*i)*1.7+drift*(.6+.2*float(i))+5.*n2(p*k*.05+float(i)*3.1));
  }
  return s*.3780;
}
vec3 ink(float h){
  // 竣工写真のLED面から拾った色の並び。
  if(h<.17)return vec3(1.,.86,.70);
  if(h<.30)return vec3(.98,.66,.52);
  if(h<.40)return vec3(.93,.25,.13);
  if(h<.58)return vec3(.33,.79,.82);
  if(h<.74)return vec3(.42,.74,.96);
  if(h<.83)return vec3(.56,.40,.80);
  if(h<.91)return vec3(.10,.24,.72);
  return vec3(.95,.96,1.);
}
// 等高線のように縮れて重なる細い線。途切れ方にむらがある。
float curl(vec2 p,float k){
  float f=fbm(p)*k+.6*n2(p*7.3),w=abs(fract(f)-.5);
  return smoothstep(.40,.47,w)*step(.34,n2(p*4.1+17.));
}
// 一方向に引き伸ばされた縞。明暗だけを返す。
float threads(float x){
  return .40*n1(x*9.)+.30*n1(x*27.+3.)+.20*n1(x*83.+11.)+.10*n1(x*190.+5.);
}
`;var SHOW=`
float tooth(vec2 p,float k){vec2 g=abs(fract(p*k)-.5);return g.x+g.y;}
float scene(int m,vec2 p){
  float beat=floor(t*7.);
  if(m==1)return 1.;
  if(m==2){
    // 全面の細かい粒。濃淡の雲がゆっくり流れる。
    float f=smoothstep(.22,.72,fbm(p*.85+vec2(t*.05,-t*.03)));
    return max(max(grain(p,.030,.75*f+.08,mod(beat,64.)),grain(p+5.3,.019,.55*f+.05,mod(beat+9.,64.))),.9*grain(p*.5+2.,.030,.30*f,mod(floor(t*3.),64.)));
  }
  if(m==3){
    // 大きめの光の粒が群れになる。
    float f=smoothstep(.38,.66,fbm(p*.62+vec2(-t*.04,t*.06)));
    return max(max(grain(p+vec2(t*.04,0.),.075,.80*f,0.),grain(p-vec2(t*.03,0.),.042,.65*f+.04,1.)),grain(p,.024,.25,mod(beat,64.))*.6);
  }
  if(m==4){
    float f=smoothstep(.56,.76,fbm(p*.9+t*.02));
    return max(grain(p,.05,.05+.35*f,0.),grain(p+1.3,.028,.03,mod(beat,64.)));
  }
  if(m==5){
    // 粒の間に、白く抜けた楕円が浮かぶ。
    vec2 q=p*.86+vec2(t*.012,0.),i=floor(q);
    float r=.13+.15*hash(i+3.7);
    vec2 f=q-i-mix(vec2(r+.02),vec2(.98-r),hash2(i+1.9));
    float blob=step(hash(i),.60)*(1.-smoothstep(r-.02,r,length(f*vec2(1.,1.+.35*hash(i+6.)))));
    return max(blob,max(grain(p,.034,.42,mod(beat,64.)),grain(p+4.,.020,.30,mod(beat+5.,64.))));
  }
  if(m==6){
    // 白い細胞形に、黒い輪とかぎ形。
    vec4 f=cells(p*2.1+.4*vec2(fbm(p+t*.05)-.5,fbm(p+9.)-.5),.9);
    float id=hash(vec2(f.z,f.w)),body=smoothstep(.05,.075,f.y);
    float ring=smoothstep(.03,.05,abs(f.x-.24-.05*id))+step(.7,id);
    float hook=smoothstep(.02,.04,abs(length(f.x+vec2(id*.2-.1,.12))-.1));
    return body*min(1.,ring)*mix(1.,hook,step(id,.2));
  }
  if(m==7)return .30+.70*smoothstep(-.16,.12,maze(p,58.,t*.32));
  if(m==8){
    // 升目を白く抜き、ちぎれた黒い線を散らす。
    vec4 f=cells(p*vec2(1.1,4.6)+2.*vec2(fbm(p*1.7)-.5,fbm(p*1.3+3.)-.5),1.);
    float tear=smoothstep(.02,.06,f.y+.10*(n2(p*17.)-.35));
    vec2 g=abs(fract(p*17.)-.5);
    float dot_=1.-smoothstep(.30,.36,length(g)*(1.4-.8*n2(p*1.1+t*.1)));
    return mix(dot_*.85,tear,smoothstep(.44,.46,fbm(p*.62+floor(t*.5)*3.)));
  }
  if(m==9){
    // 床の中央の暗い穴を、同心の迷路が囲む。
    float r=length(p);
    float s=maze(p,46.,t*.25),c=cos(r*46.-t*1.6);
    float v=mix(c,s,smoothstep(.95,1.75,r+.3*(fbm(p*1.7)-.5)));
    return smoothstep(-.12,.14,v)*smoothstep(.40,.47,r);
  }
  if(m==10){
    float v=maze(p,40.,-t*.2);
    vec2 g=fract(turn(p,.785)*26.)-.5;
    float d=1.-smoothstep(.30+.12*v,.36+.12*v,length(g));
    return .28+.50*max(d,smoothstep(.1,.35,v));
  }
  if(m==11){
    // 光る細胞の輪郭。割れ目の中に小さな白い片。
    vec4 f=cells(p*1.35+vec2(t*.02,0.),.95),g=cells(p*6.2,.95);
    float big=1.-smoothstep(.008,.022,f.y),small=1.-smoothstep(.03,.07,g.y);
    float on=step(hash(vec2(f.z,f.w)),.62);
    float chip=step(hash(vec2(g.z,g.w)),.20)*smoothstep(.10,.13,g.y);
    float veil=.24*(1.-on)*step(.5,fract((p.x+p.y)*62.));
    return max(big,max(on*max(small*.62,chip),veil));
  }
  if(m==12){
    float a=p.y*24.+1.9*sin(p.x*1.5+t*.6)+2.2*(fbm(p*1.1+t*.05)-.5);
    float b=p.x*3.1+.4*(n2(p*.7)-.5);
    return max(1.-smoothstep(.07,.15,abs(fract(a)-.5)),.9*(1.-smoothstep(.012,.03,abs(fract(b)-.5))));
  }
  if(m==13){
    float f=smoothstep(.1,.75,sin(p.y*2.4+1.2*sin(p.x*.7+t*.3)-t*.5)+.6*(fbm(p*1.6)-.5));
    return max(grain(p,.032,.85*f,mod(beat,64.)),grain(p+2.,.020,.55*f+.02,mod(beat+3.,64.)));
  }
  if(m==14){
    float d=smoothstep(.02,.05,abs(tooth(p+vec2(0.,t*.03),1.25)-.5));
    float z=smoothstep(.05,.10,abs(fract(p.y*2.7+.42*abs(fract(p.x*1.9)-.5)*2.)-.5));
    float l=smoothstep(.035,.07,abs(fract(p.x*7.)-.5));
    return 1.-min(d,mix(z,l,step(.5,n2(floor(p*.8)+floor(t*.4)))));
  }
  if(m==15){
    float cut=step(.5,tooth(p+vec2(t*.03,0.),.82));
    return max(grain(p,.031,.80,mod(beat,64.)),grain(p+7.,.019,.6,mod(beat+3.,64.)))*cut;
  }
  if(m==16){
    float a=atan(p.y,p.x),r=length(p);
    float ray=smoothstep(.56,.66,threads(a*2.2+4.));
    float v=abs(fract(p.y*3.1+.35*sin(p.x*5.2+t*.7)+.2*sin(p.x*11.))-.5);
    return max(ray*smoothstep(.3,1.,r),1.-smoothstep(.03,.07,v));
  }
  if(m==17){
    vec4 f=cells(p*.95+vec2(0.,t*.015),.9);
    float cut=smoothstep(.10,.13,f.y);
    return max(grain(p,.031,.82,mod(beat,64.)),grain(p+7.,.019,.6,mod(beat+3.,64.)))*cut;
  }
  if(m==19){
    // 竣工写真の静かな状態。天井は淡い面の重なり、床はほぼ消灯、モノリスだけが白い。
#if defined(CEIL)
    vec4 f=cells(p*.62+.3*vec2(fbm(p*.7),fbm(p*.8+4.)),.95);
    return .60+.04*(hash(vec2(f.z,f.w))-.5)+.04*(fbm(p*1.3+t*.02)-.5);
#elif defined(SLAB)
    return 1.;
#elif defined(SIDE)
    return .30+.06*smoothstep(1.8,.2,p.y)+.03*(n2(p*.8)-.5);
#else
    return .37+.03*(fbm(p*1.1)-.5);
#endif
  }
#ifdef SLAB
  return 1.;
#else
  return 0.;
#endif
}
vec3 paint(int m,vec2 p){
  if(m==0){vec3 c=clamp(idle(p),0.,1.);return c*c*(.72+.28*c);}
#ifdef CEIL
  if(m!=9&&m!=16&&m!=19)p=vec2(3.7-p.y,p.x-2.9);
#endif
  float v=scene(m,p);
  vec3 c=v*v*mix(vec3(.93,.96,1.),vec3(1.),v)+vec3(.0012,.0016,.0022);
  // 面ごとの白の色味。天井と回廊はモノリスより青緑に寄る。
#if defined(CEIL)
  return c*vec3(.86,1.,1.03);
#elif defined(SIDE)
  return c*vec3(.80,.95,1.08);
#elif defined(FLOOR)
  return c*vec3(.93,1.,1.);
#else
  return c;
#endif
}
void main(){
  vec2 p=AREA;
  vec3 c=paint(act,p);
  if(mixing>.001){
    // 次の模様は、細かな升ごとに時間差で入れ替わる。
    float k=smoothstep(0.,1.,clamp(mixing*1.6-.6*hash(floor(p*3.4)),0.,1.));
    c=mix(c,paint(next,p),k);
  }
  gl_FragColor=vec4(c,1.);
}`;var CYCLE=581;var LIST=[[0,0],[103,1],[118,2],[178,3],[222,4],[252,2],[313,5],[328,6],[356,7],[372,8],[386,9],[402,10],[416,11],[432,2],[447,12],[462,13],[477,14],[492,15],[507,16],[522,17],[537,18],[549,1],[566,19]];var FADE=3.2;function moment(seconds){const t=(seconds%CYCLE+CYCLE)%CYCLE;let i=LIST.length-1;while(LIST[i][0]>t)i--;const end=(LIST[i+1]||[CYCLE])[0],next=(LIST[i+1]||LIST[0])[1];const mix=Math.max(0,1-(end-t)/FADE),act=LIST[i][1];const ease=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};return{t,act,next,mix,move:ease(4,26,t)*(1-ease(522,546,t))}}function screens(renderer,mobile){const type=renderer.extensions.has("EXT_color_buffer_float")||renderer.extensions.has("EXT_color_buffer_half_float")?T6.HalfFloatType:T6.UnsignedByteType;const k=mobile?.5:1;const spec={floor:[1408*k,1408*k,`(st-.5)*${(LAMP.floor*2).toFixed(4)}`],ceil:[1408*k,1408*k,`(st-.5)*${(LAMP.ceil*2).toFixed(4)}`],slab:[mobile?448:896,mobile?512:1024,`vec2((st.x-.5)*${SLAB.wide.toFixed(4)},st.y*${(SLAB.high-SLAB.low).toFixed(4)})`],side:[mobile?1536:3072,mobile?144:288,`vec2(st.x*25.09,st.y*2.25)`]};const scene=new T6.Scene,camera=new T6.Camera,plane=new T6.Mesh(new T6.PlaneGeometry(2,2));plane.frustumCulled=false;scene.add(plane);const common={t:{value:0},act:{value:0},next:{value:0},mixing:{value:0}},parts={};for(const[name,[w,h,area]]of Object.entries(spec)){const target=new T6.WebGLRenderTarget(w,h,{type,depthBuffer:false,generateMipmaps:true,minFilter:T6.LinearMipmapLinearFilter,magFilter:T6.LinearFilter,anisotropy:mobile?4:8});target.texture.name="null²　"+name;parts[name]={target,last:-9,key:"",material:new T6.ShaderMaterial({defines:{AREA:area,[name.toUpperCase()]:1},uniforms:common,depthTest:false,depthWrite:false,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:NOISE2+COLOR[name]+SHOW})}}const order=["floor","ceil","slab","side"];let turn=0;function draw(seconds,budget,rate){const m=moment(seconds),still=m.act===1&&m.mix===0;if((m.act===0||m.act===19)&&m.mix===0)rate=Math.max(rate,.12);common.act.value=m.act;common.next.value=m.next;common.mixing.value=m.mix;common.t.value=m.t;const key=still?"白":"動";const due=[];for(let i=0;i<4;i++){const q=parts[order[(turn+i)%4]];if(q.key!==key||!still&&Math.abs(seconds-q.last)>=rate)due.push(q)}if(!due.length)return m;const before=renderer.getRenderTarget();try{for(const q of due.slice(0,due.some(q2=>q2.last<-1)?4:budget)){plane.material=q.material;renderer.setRenderTarget(q.target);renderer.render(scene,camera);q.last=seconds;q.key=key;turn++}}finally{renderer.setRenderTarget(before)}return m}const first=plane.material;return{draw,textures:Object.fromEntries(order.map(n2=>[n2,parts[n2].target.texture])),dispose(){first.dispose();plane.geometry.dispose();for(const n2 of order){parts[n2].target.dispose();parts[n2].material.dispose()}}}}function installHall({meshes,light,renderer,mobile}){const show=screens(renderer,mobile),paper=prints(mobile),arm=armPose();const own=light?.uniforms||{},value=(k,v)=>own[k]||{value:v};const slab=new T7.Matrix4,slabPose=new T7.Vector4(1,0,0,0);const shared={captureFloor:value("captureFloor",-100),night:value("night",0),after:value("after",0),dusk:value("dusk",0),floorMap:{value:show.textures.floor},ceilMap:{value:show.textures.ceil},sideMap:{value:show.textures.side},slabMap:{value:show.textures.slab},printMap:{value:paper.map},slabPose:{value:slabPose},cubeAt:{value:arm.at},cubeTurn:{value:arm.turn},arm:{value:arm.arm},links:{value:arm.links},power:{value:new T7.Vector4(.5,2,1.7,1.25)},porch:{value:1},place:{value:new T7.Matrix4}};const{opaque,glass,echo}=roomMaterials(shared,mobile),{still,print,led,machine}=paintMaterials(shared);const body=aisles();lobbies(body);roomLeaves(body.b);const[north,east]=panes(),fixed=shared.place.value,shell=opaque(fixed);const made=[];function add(geometry,material,name,order=0){const m=new T7.Mesh(geometry,material);m.name="null²　"+name;m.position.set(ORIGIN[0],LEVEL,ORIGIN[1]);m.rotation.y=Math.atan2(-TURN[1],-TURN[0]);m.renderOrder=order;m.visible=false;m.castShadow=m.receiveShadow=false;m.updateMatrixWorld();made.push(m);meshes.push(m);return m}add(body.b.geometry(),still,"回廊と階段・扉");add(paper.geometry,print,"館内の掲示");add(bands(),led,"回廊のLED面");add(roomShell(),shell,"鏡の展示室");add(housings(),opaque(fixed),"天井の支柱と箱");const moving=(geometry,material,name,at,r)=>{geometry.boundingSphere=new T7.Sphere(new T7.Vector3(...at),r);return add(geometry,material,name)};moving(slabShape(),opaque(slab),"モノリス",[ROOM.u,1.2,ROOM.v],1.6);moving(cubeShape(),opaque(arm.cube),"ミラーキューブ",[ROOM.u,6.2,ROOM.v],3.2);const limbs=armShape(mobile?.6:1);moving(limbs,machine,"天井の腕",[ROOM.u+1.2,6.5,ROOM.v+1.2],2.6);const pane=[add(north,glass,"北の合わせガラス",3),add(east,glass,"東の合わせガラス",3)];const echoes=PANES.map((p,i)=>{const m=add(limbs,echo(new T7.Vector4(...p)),"鏡に映る腕"+(i+1),4);m.frustumCulled=false;return m});let gate,open=false;function find(){let scene=meshes[0];while(scene?.parent)scene=scene.parent;const group=scene?.getObjectByName?.("null²　入口のガラスと待機列");if(!group)return;gate=[];const m=new T7.Matrix4,box2=new T7.Box3,unit=new T7.Box3,q=new T7.Vector3;for(const layer of group.children)if(layer.isInstancedMesh){layer.geometry.computeBoundingBox();unit.copy(layer.geometry.boundingBox);const keep=[];for(let i=0;i<layer.count;i++){layer.getMatrixAt(i,m);box2.copy(unit).applyMatrix4(m);box2.getCenter(q);const west2=Math.abs(q.x-DOOR.west)<1.02&&q.z>-1.86&&q.z<.03&&box2.max.y<2.236&&box2.max.z<.1;const south2=Math.abs(q.z-DOOR.south)<1.02&&q.x>-.86&&q.x<1.01&&box2.max.y<2.236&&box2.max.x<1.09;if(west2||south2)keep.push([i,m.clone()])}if(keep.length)gate.push([layer,keep])}}const none=new T7.Matrix4().makeScale(0,0,0);function doors(on){if(on===open)return;if(!gate)find();if(!gate)return;open=on;for(const[layer,list]of gate){for(const[i,m]of list)layer.setMatrixAt(i,on?none:m);layer.instanceMatrix.needsUpdate=true}}let state=null;function update(camera,seconds){const p=camera.position,[u,v]=toLocal(p.x,p.z),y=p.y-LEVEL;const inside=u>-15.2&&u<1.05&&v>-16.3&&v<.05&&y>-1&&y<9.6;const seen=inside||y<40&&(v>-.05&&Math.hypot(u-DOOR.west,v)<55||u>.9&&Math.hypot(u-1,v-DOOR.south)<55);doors(seen);for(const m of made)m.visible=seen;if(!seen)return;PANES.forEach((q,i)=>{echoes[i].visible=(inside||i<3)&&q[0]*u+q[1]*y+q[2]*v-q[3]>.02});pane[0].renderOrder=u<PANES[3][3]?5:3;pane[1].renderOrder=v<PANES[4][3]?5:3;state=show.draw(seconds,inside&&!mobile?2:1,inside?mobile?.055:.034:.25);arm.set(state.t,state.move);const turn=Math.PI*115/180+.5*state.move*Math.sin(state.t*.043);slabPose.x=Math.cos(turn);slabPose.y=Math.sin(turn);slab.makeRotationY(-turn).setPosition(ROOM.u,0,ROOM.v)}function dispose(){doors(false);show.dispose();paper.map.dispose();gate=null}return{floor:floorAt,update,dispose}}export{installHall};
