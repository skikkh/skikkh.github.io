import{inside_type_default,pen}from"./piece-ZLAFKS4Y.js";import"./piece-A77SPRIR.js";import*as T7 from"./lib/three.module.min.js";var n=Math.hypot(.367,.93);var C=.367/n;var S=.93/n;var ORIGIN=[-16.434,150.559];var TURN=[C,S];var LEVEL=.24;var toLocal=(x,z)=>{const a=x-ORIGIN[0],b=z-ORIGIN[1];return[S*b-C*a,-S*a-C*b]};var ROOM={u:-6.325,v:-7.395,half:4.405,top:9,glass:6.03,cell:8.81/6};var LAMP={floor:4.305,ceil:4.29};var DOOR={west:-4.069,south:-13.03,width:1.05,room:-6.055,roomWidth:1,roomTop:2.46,leaf:.53};var STAGE={high:1.92,north:[-14.57,-13.14],east:[-15.65,-14.22],arc:[-10.77,-11.89,2.35]};var STAIR={tread:.301,rise:.16,north:-4.56,east:-3.44,steps:11};var POST={at:1.86,hole:1.718,open:.25,half:.2,cap:.38,low:7.66,mid:8.01,high:8.9};var SLIM={low:6.042,high:6.212,deep:.24};var SLAB={wide:1.92,low:.19,high:2.43,deep:.28};var within=(x,a,b)=>x>=a&&x<=b;function levelAt(u,v){if(v>-.74&&v<1&&within(u,-5.3,-2.8)){if(within(u,-4.43,v>.32?-3.8:-3.72))return 0;return v<.1?false:void 0}if(u>.5&&u<2.25&&within(v,-14.2,-11.9)){if(within(v,-13.38,-12.68))return 0;return u<1.1?false:void 0}if(u<-15.25||u>1.1||v<-16.3||v>.1)return;if(v>-2.36)return within(u,-12.88,-2.13)&&v<=-.73&&!(v<-1.96&&within(u,-5.08,-4.06))&&Math.hypot(u+12.75,v+1.08)>.34?0:false;if(v>-3.2){if(within(u,-12.88,-11.02))return 0;return within(u,-6.31,-5.8)?0:false}if(u>-10.72&&u<-1.93&&v>-11.79){if(!within(u,-10.48,-2.17)||v<-11.55)return false;if(v>-3.76&&(Math.abs(u+6.585)<.24||Math.abs(u+5.525)<.24))return false;if(v>-3.24)return within(u,-6.31,-5.8)?0:false;return Math.hypot(u-ROOM.u,v-ROOM.v)<1.17?false:0}if(u>-2.18){if(u<-1.72)return within(v,-13.88,-12.98)?0:v<-14.02&&u<-2.12&&v>-15.45?0:false;return within(v,-13.88,-12.33)&&u<=.5?0:false}if(u<-14.37||v<-15.45)return false;const[cu,cv,r]=STAGE.arc,{high}=STAGE;if(u<cu&&v<cv){const d=Math.hypot(u-cu,v-cv);return d<r-.2?0:d>r+.2?high:false}if(u<cu){if(within(u,-12.94,-10.95))return 0;if(v>STAIR.north+.06)return within(u,-14.37,-10.95)?0:false;if(u>-13.34)return false;return climb(STAIR.north-v)}if(within(v,-14.02,-12.02))return 0;if(u>STAIR.east+.06)return v<-12.02?0:false;if(v>-14.42)return false;return climb(STAIR.east-u)}function climb(run){if(run<=0)return 0;return STAIR.rise*Math.min(STAIR.steps+1,Math.floor(run/STAIR.tread)+1)}function floorAt(x,z){if(x<-19||x>5||z<135||z>160)return;const[u,v]=toLocal(x,z),h=levelAt(u,v);return typeof h==="number"?h+LEVEL:h}import*as T from"./lib/three.module.min.js";var KIND={paint:0,carpet:1,steel:2,nose:3,lens:4,louver:5,plaster:6,cloth:7,door:8};var navy=[.02,.04,.064];var black=[.01,.013,.018];var steel=[.03,.033,.042];var taupe=[.155,.144,.142];function builder(){const pos=[],nor=[],rgb=[],spec=[],uv=[],ix=[];function point(p,n2,o,a,b){pos.push(...p);nor.push(...n2);rgb.push(...o.c);spec.push(o.k||0,o.z||0,o.w||0,o.e||0);uv.push(a,b);return pos.length/3-1}function quad(a,b,c,d,o,at=[0,0]){const e=b.map((x2,i)=>x2-a[i]),f2=d.map((x2,i)=>x2-a[i]),g=c.map((x2,i)=>x2-a[i]);const m=[e[1]*g[2]-e[2]*g[1],e[2]*g[0]-e[0]*g[2],e[0]*g[1]-e[1]*g[0]];const l=Math.hypot(...m)||1,n2=m.map(x2=>x2/l),w=Math.hypot(...e)||1,x=e.map(q=>q/w);const along=q=>q[0]*x[0]+q[1]*x[1]+q[2]*x[2];const y=[n2[1]*x[2]-n2[2]*x[1],n2[2]*x[0]-n2[0]*x[2],n2[0]*x[1]-n2[1]*x[0]];const rise=q=>q[0]*y[0]+q[1]*y[1]+q[2]*y[2];const k=point(a,n2,o,at[0],at[1]);point(b,n2,o,at[0]+w,at[1]);point(c,n2,o,at[0]+along(g),at[1]+rise(g));point(d,n2,o,at[0]+along(f2),at[1]+rise(f2));ix.push(k,k+1,k+2,k,k+2,k+3)}function tri(a,b,c,o){const n2=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(new T.Vector3(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize().toArray();ix.push(point(a,n2,o,0,0),point(b,n2,o,1,0),point(c,n2,o,0,1))}function box2(u0,u1,y0,y1,v0,v1,o,faces="nsewtb"){const f2=x=>faces.includes(x);if(f2("s"))quad([u1,y0,v1],[u1,y0,v0],[u1,y1,v0],[u1,y1,v1],o,[-v1,y0]);if(f2("n"))quad([u0,y0,v0],[u0,y0,v1],[u0,y1,v1],[u0,y1,v0],o,[v0,y0]);if(f2("w"))quad([u0,y0,v1],[u1,y0,v1],[u1,y1,v1],[u0,y1,v1],o,[u0,y0]);if(f2("e"))quad([u1,y0,v0],[u0,y0,v0],[u0,y1,v0],[u1,y1,v0],o,[-u1,y0]);if(f2("t"))quad([u0,y1,v1],[u1,y1,v1],[u1,y1,v0],[u0,y1,v0],o,[u0,-v1]);if(f2("b"))quad([u0,y0,v0],[u1,y0,v0],[u1,y0,v1],[u0,y0,v1],o,[u0,v0])}function bar(a,b,w,h,o){const d=b.map((x2,i)=>x2-a[i]),l=Math.hypot(...d),x=d.map(q=>q/l);let s=Math.abs(x[1])>.98?[1,0,0]:[x[2],0,-x[0]];const m=Math.hypot(...s);s=s.map(q=>q/m);const t=[s[1]*x[2]-s[2]*x[1],s[2]*x[0]-s[0]*x[2],s[0]*x[1]-s[1]*x[0]].map(q=>-q);const at=(p,i,j)=>p.map((q,k)=>q+s[k]*w*.5*i+t[k]*h*.5*j);const A=[at(a,-1,-1),at(a,1,-1),at(a,1,1),at(a,-1,1)],B=[at(b,-1,-1),at(b,1,-1),at(b,1,1),at(b,-1,1)];const flip=(x[1]*s[2]-x[2]*s[1])*t[0]+(x[2]*s[0]-x[0]*s[2])*t[1]+(x[0]*s[1]-x[1]*s[0])*t[2]>0;for(let i=0;i<4;i++){const j=(i+1)%4;if(flip)quad(A[i],A[j],B[j],B[i],o);else quad(A[j],A[i],B[i],B[j],o)}if(flip){quad(A[3],A[2],A[1],A[0],o);quad(B[0],B[1],B[2],B[3],o)}else{quad(A[0],A[1],A[2],A[3],o);quad(B[3],B[2],B[1],B[0],o)}}function tube(path,r,sides,o,cap=true){const V2=q=>new T.Vector3(...q),pts=path.map(V2);let ref=new T.Vector3(0,1,0),last;pts.forEach((p,i)=>{const d=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize();if(!i&&Math.abs(d.y)>.9)ref.set(1,0,0);const a=ref.clone().addScaledVector(d,-ref.dot(d)).normalize(),b=d.clone().cross(a);ref=a.clone();const R=Array.isArray(r)?r[i]:r,row=[];for(let j=0;j<sides;j++){const t=j/sides*Math.PI*2,m=a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b,Math.sin(t));row.push(point(p.clone().addScaledVector(m,R).toArray(),m.toArray(),o,j/sides,i))}if(last)for(let j=0;j<sides;j++){const k=(j+1)%sides;ix.push(last[j],last[k],row[j],last[k],row[k],row[j])}if(cap&&(i===0||i===pts.length-1)){const n2=d.clone().multiplyScalar(i?1:-1).toArray(),c=point(p.toArray(),n2,o,.5,.5);const rim=row.map((_,j)=>point(pos.slice(row[j]*3,row[j]*3+3),n2,o,0,0));for(let j=0;j<sides;j++){const k=(j+1)%sides;i?ix.push(c,rim[j],rim[k]):ix.push(c,rim[k],rim[j])}}last=row})}function geometry(){const g=new T.BufferGeometry;g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(nor,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setAttribute("spec",new T.Float32BufferAttribute(spec,4));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(pos.length/3>65535?new T.Uint32BufferAttribute(ix,1):new T.Uint16BufferAttribute(ix,1));g.computeBoundingSphere();return g}return{quad,tri,box:box2,bar,tube,geometry,get size(){return ix.length/3}}}var RIM=2.46;var west=-2.99;var south=-1.92;var deck=STAGE.high;var sky=6.35;var arc=(t,r=STAGE.arc[2])=>[STAGE.arc[0]-r*Math.cos(t),STAGE.arc[1]-r*Math.sin(t)];function edgeLine(offset=0,step=.24){const out=[],r=STAGE.arc[2]+offset,n0=STAGE.north[1]-offset,e0=STAGE.east[1]-offset;const v0=STAIR.north-STAIR.tread*STAIR.steps,u0=STAIR.east-STAIR.tread*STAIR.steps;for(let v=v0;v>STAGE.arc[1]+.01;v-=step)out.push([n0,v]);const m=Math.ceil(r*Math.PI/2/step);for(let i=0;i<=m;i++)out.push(arc(i/m*Math.PI/2,r));const n2=Math.ceil((u0-STAGE.arc[0])/step);for(let i=1;i<=n2;i++)out.push([STAGE.arc[0]+(u0-STAGE.arc[0])*i/n2,e0]);return out}function aisles(){const b=builder(),{box:box2,quad,bar,tube}=b;const paint={c:navy},dark={c:black,k:KIND.cloth},frame={c:steel,k:KIND.steel},rug={c:[.06,.088,.105],k:KIND.carpet};const lens=(z=0,e=1)=>({c:[1,.93,.82],k:KIND.lens,z,e});const[nu,nf]=STAGE.north,[ev,ef]=STAGE.east;quad([nu,0,west],[nu,0,ev],[nu,sky,ev],[nu,sky,west],paint,[-west,0]);quad([nu,0,ev],[south,0,ev],[south,sky,ev],[nu,sky,ev],paint,[nu,0]);quad([-13.09,0,west],[nu,0,west],[nu,sky,west],[-13.09,sky,west],paint,[13.09,0]);const brow=-2.45;quad([-10.81,RIM,brow],[-13.09,RIM,brow],[-13.09,sky,brow],[-10.81,sky,brow],paint,[10.81,RIM]);quad([-13.09,RIM,brow],[-13.09,RIM,west],[-13.09,sky,west],[-13.09,sky,brow],paint,[-brow,RIM]);quad([-10.81,RIM,west],[-10.81,RIM,brow],[-10.81,sky,brow],[-10.81,sky,west],paint,[west,RIM]);quad([-10.73,0,west],[-10.81,0,west],[-10.81,sky,west],[-10.73,sky,west],paint,[10.73,0]);quad([-13.09,sky,west],[-10.81,sky,west],[-10.81,sky,brow],[-13.09,sky,brow],dark,[0,0]);quad([south,0,ev],[south,0,-14.09],[south,sky,-14.09],[south,sky,ev],paint,[ev,0]);quad([south,2.78,-14.09],[south,2.78,-11.8],[south,sky,-11.8],[south,sky,-14.09],paint,[-14.09,2.78]);quad([nu,sky,ev],[-10.73,sky,ev],[-10.73,sky,west],[nu,sky,west],dark,[0,0]);quad([-10.73,sky,ev],[south,sky,ev],[south,sky,-11.8],[-10.73,sky,-11.8],dark,[0,0]);quad([nu,0,west],[-10.735,0,west],[-10.735,0,ev],[nu,0,ev],rug,[nu,-west]);quad([-10.735,0,-11.805],[south,0,-11.805],[south,0,ev],[-10.735,0,ev],rug,[-10.735,11.805]);const rim=edgeLine(),lip=edgeLine(-.035);let run=0;for(let i=1;i<rim.length;i++){const[a,c]=rim[i-1],[d,e]=rim[i],l=Math.hypot(d-a,e-c);quad([a,0,c],[d,0,e],[d,1.68,e],[a,1.68,c],paint,[run,0]);const[f2,g]=lip[i-1],[h2,k]=lip[i];quad([f2,1.66,g],[h2,1.66,k],[h2,2,k],[f2,2,g],frame,[run,1.66]);quad([f2,2,g],[h2,2,k],[d,2,e],[a,2,c],frame,[run,0]);quad([a,1.66,c],[d,1.66,e],[h2,1.66,k],[f2,1.66,g],frame,[run,0]);quad([d,deck,e],[a,deck,c],[a,2,c],[d,2,e],frame,[run,0]);const north=i<=rim.findIndex(p=>p[1]<=STAGE.arc[1]),o={...rug,w:deck};const outer=([x,y])=>{if(y>STAGE.arc[1])return[nu,y];if(x>STAGE.arc[0])return[x,ev];const p=x-STAGE.arc[0],q=y-STAGE.arc[1],s=Math.min((nu-STAGE.arc[0])/Math.min(p,-1e-6),(ev-STAGE.arc[1])/Math.min(q,-1e-6));return[STAGE.arc[0]+p*s,STAGE.arc[1]+q*s]};const A=outer([a,c]),B=outer([d,e]);const flat=(p,q,r,s)=>{const k2=[p,q,r,s].map(([x,y])=>[x,deck,y]);quad(k2[0],k2[1],k2[2],k2[3],o,[0,0])};if(Math.abs(A[0]-nu)<1e-4&&Math.abs(B[1]-ev)<1e-4&&Math.abs(B[0]-nu)>1e-4){flat([a,c],[d,e],B,[nu,ev]);flat([a,c],[nu,ev],A,A)}else flat([a,c],[d,e],B,A);run+=l}run=0;for(let i=1,next=.3;i<lip.length;i++){const[a,c]=lip[i-1],[d,e]=lip[i],l=Math.hypot(d-a,e-c);while(next<=run+l){const t=(next-run)/l,x=a+(d-a)*t,y=c+(e-c)*t,m=[-(e-c)/l,(d-a)/l];bar([x,1.67,y],[x,1.98,y],.012,.07,frame);next+=.95}run+=l}const flight=(start,put)=>{for(let k=1;k<=STAIR.steps+1;k++){const s=start-STAIR.tread*(k-1),y=STAIR.rise*k;put(s,y,k<=STAIR.steps)}};const nose={c:[.46,.5,.53],k:KIND.nose};flight(STAIR.north,(v,y,tread)=>{quad([nu,y-STAIR.rise,v],[nf,y-STAIR.rise,v],[nf,y-.03,v],[nu,y-.03,v],{...paint,w:y-STAIR.rise},[0,0]);box2(nu,nf-.03,y-.03,y,v-.045,v+.012,{...nose,w:y-STAIR.rise},"wtb");if(tread)quad([nu,y,v-.045],[nf-.03,y,v-.045],[nf-.03,y,v-STAIR.tread],[nu,y,v-STAIR.tread],{...rug,w:y},[0,0])});flight(STAIR.east,(u,y,tread)=>{quad([u,y-STAIR.rise,ef],[u,y-STAIR.rise,ev],[u,y-.03,ev],[u,y-.03,ef],{...paint,w:y-STAIR.rise},[0,0]);box2(u-.045,u+.012,y-.03,y,ev,ef-.03,{...nose,w:y-STAIR.rise},"stb");if(tread)quad([u-STAIR.tread,y,ef-.03],[u-.045,y,ef-.03],[u-.045,y,ev],[u-STAIR.tread,y,ev],{...rug,w:y},[0,0])});const top=STAIR.tread*STAIR.steps,slope=STAIR.rise/STAIR.tread;{const a=STAIR.north,z=a-top;quad([nf+.02,0,a],[nf+.02,0,z],[nf+.02,deck,z],[nf+.02,.24,a],paint,[0,0]);quad([nf-.03,0,z],[nf-.03,0,a],[nf-.03,.24,a],[nf-.03,deck+.08,z],paint,[0,0]);quad([nf+.02,.24,a],[nf+.02,deck,z],[nf-.03,deck,z],[nf-.03,.24,a],frame,[0,0]);quad([nf-.03,0,a],[nf+.02,0,a],[nf+.02,.24,a],[nf-.03,.24,a],paint,[0,0]);const b2=STAIR.east,y=b2-top;quad([y,0,ef+.02],[b2,0,ef+.02],[b2,.24,ef+.02],[y,deck,ef+.02],paint,[0,0]);quad([b2,0,ef-.03],[y,0,ef-.03],[y,deck+.08,ef-.03],[b2,.24,ef-.03],paint,[0,0]);quad([y,deck,ef+.02],[b2,.24,ef+.02],[b2,.24,ef-.03],[y,deck,ef-.03],frame,[0,0]);quad([b2,0,ef+.02],[b2,0,ef-.03],[b2,.24,ef-.03],[b2,.24,ef+.02],paint,[0,0])}const rail={c:[.02,.021,.024],k:KIND.steel},wood={c:[.075,.042,.026],k:KIND.steel};const crest=edgeLine(.02,.1);for(let i=1;i<crest.length;i++){const[a,c]=crest[i-1],[d,e]=crest[i];bar([a,2.72,c],[d,2.72,e],.05,.012,rail);if(i%4===1)bar([a,2.03,c],[d,2.03,e],.03,.01,rail)}crest.forEach(([a,c],i)=>{const post=i%12===0||i===crest.length-1;bar([a,1.96,c],[a,2.715,c],post?.032:.009,post?.032:.009,rail)});const climb2=(start,at)=>{const low=at(start-.02),high=at(start-top);bar([low[0],.16+.8,low[1]],[high[0],deck+.8,high[1]],.055,.018,wood);for(let i=0;i<=33;i++){const s=start-.02-(top-.02)*i/33,[x,y]=at(s),h2=.16+slope*(start-s),post=i%11===0;bar([x,h2+.06,y],[x,h2+.79,y],post?.03:.009,post?.03:.009,rail)}};climb2(STAIR.north,s=>[nf+0,s]);climb2(STAIR.east,s=>[s,ef]);const h=(a,c,w,d,o)=>{const up=Math.abs(c[1]-a[1])>.2&&Math.hypot(c[0]-a[0],c[2]-a[2])<.01;if(up){const side=o.side||"u",f2=.014;const[x,,y]=a,e=(p,q,r,s)=>box2(x+p,x+q,a[1],c[1],y+r,y+s,o,"nsew");if(side==="u"){e(-w/2,w/2,-d/2,-d/2+f2);e(-w/2,w/2,d/2-f2,d/2);e(-.006,.006,-d/2,d/2)}else{e(-d/2,-d/2+f2,-w/2,w/2);e(d/2-f2,d/2,-w/2,w/2);e(-d/2,d/2,-.006,.006)}return}const lift=(p,k)=>[p[0],p[1]+k,p[2]];bar(lift(a,d/2),lift(c,d/2),w,.016,o);bar(lift(a,-d/2),lift(c,-d/2),w,.016,o);bar(a,c,.012,d,o)};const line=nf-.06;h([line,4.35,west],[line,4.35,ef-.06],.2,.4,frame);h([line,4.35,ef-.06],[south,4.35,ef-.06],.2,.4,frame);for(const[v,x]of[[-8.1,"u"],[-10.9,"u"]])h([line,deck,v],[line,sky,v],.2,.2,{...frame,side:x});for(const u of[-7.13,-9.83])h([u,deck,ef-.06],[u,sky,ef-.06],.2,.2,{...frame,side:"v"});h([line,deck,ef-.06],[line,sky,ef-.06],.2,.2,{...frame,side:"u"});for(const v of[-8.1,-10.9])h([line,2.08,-9.45],[line,4.15,v+(v>-9?-.12:.12)],.12,.13,frame);for(const u of[-7.13,-9.83])h([-8.43,2.08,ef-.06],[u+(u>-8?-.12:.12),4.15,ef-.06],.12,.13,frame);box2(line-.17,line+.17,2,2.16,-9.62,-9.28,frame);box2(-8.6,-8.26,2,2.16,ef-.23,ef+.11,frame);box2(-11.09,-10.735,6.06,sky,-11.8,west,dark,"nb");box2(-10.9,-10.735,5.99,6.06,-11.8,west,frame,"nb");box2(-11.09,south,6.06,sky,-12.16,-11.805,dark,"enb");box2(-10.9,south,5.99,6.06,-11.97,-11.805,frame,"enb");box2(-10.84,-10.735,0,.075,-11.9,west,frame,"nt");box2(-10.84,south,0,.075,-11.91,-11.805,frame,"et");for(const v of[-8.3,-9.5,-11.2])quad([nf+.004,.13,v+.3],[nf+.004,.13,v-.3],[nf+.004,.65,v-.3],[nf+.004,.65,v+.3],{c:[.03,.033,.04],k:KIND.louver},[0,0]);quad([-12.62,sky-.006,-8.95],[-12.02,sky-.006,-8.95],[-12.02,sky-.006,-8.25],[-12.62,sky-.006,-8.25],{c:[.05,.054,.062],k:KIND.louver},[0,0]);const pipe={c:[.05,.053,.06],k:KIND.steel};tube([[-11.8,6,west],[-11.8,6,-12.9]],.024,8,pipe);tube([[-11.8,6,-12.9],[south,6,-12.9]],.024,8,pipe);for(const v of[-4.4,-7.2,-10,-12.4])tube([[-11.8,6,v],[-11.8,sky,v]],.009,5,pipe,false);for(const u of[-9.6,-7,-4.4])tube([[u,6,-12.9],[u,sky,-12.9]],.009,5,pipe,false);const speaker=(u,v,a)=>{const c=Math.cos(a),s=Math.sin(a),at=(x,y,z)=>[u+c*x-s*z,y,v+s*x+c*z],o={c:[.045,.047,.052],k:KIND.steel};bar(at(0,5.98,0),at(0,5.84,0),.03,.03,o);bar(at(0,5.76,-.13),at(0,5.7,.15),.2,.17,o);bar(at(0,5.704,.146),at(0,5.7,.156),.16,.13,{c:[.1,.105,.115],k:KIND.steel})};speaker(-11.8,-8.85,.2);speaker(-11.8,-11.6,.2);speaker(-8.4,-12.9,1.4);speaker(-5.2,-12.9,1.4);const spot=(u,v,y,z,e,r=.045)=>{const o=lens(z,e),n2=12;for(let i=0;i<n2;i++){const p=i/n2*Math.PI*2,q=(i+1)/n2*Math.PI*2,a=x=>[u+r*Math.cos(x),y-.004,v+r*Math.sin(x)],c=x=>[u+(r+.017)*Math.cos(x),y-.003,v+(r+.017)*Math.sin(x)];quad([u,y-.004,v],a(p),a(q),a(q),o);quad(a(p),c(p),c(q),a(q),{c:[.16,.16,.17],k:KIND.steel,z})}};for(const v of[-6.3,-9.35,-10.5])spot(-12.5,v,sky,0,.55);for(const u of[-8.9,-6.2,-3.4])spot(u,-13.6,sky,0,.55);return{b,spot}}var LOGO=[-8.81,-11.23];var WASH=[-9.07,-9.79,-10.53,-11.24];function lobbies({b,spot}){const{box:box2,quad,bar}=b;const wall2={c:taupe,k:KIND.plaster,z:1},lid={c:[.62,.6,.585],k:KIND.plaster,z:1},rug={c:[.12,.115,.115],k:KIND.carpet,z:1};const dark={c:[.018,.018,.021],z:1},top=2.78,out=-.53,inn=-2.545,brow=-2.45,rim=RIM;const[da,db]=[DOOR.west-DOOR.width/2,DOOR.west+DOOR.width/2];const soot={...wall2,c:[.105,.102,.104]},[la,lb]=LOGO;quad([da,0,out],[la,0,out],[la,top,out],[da,top,out],soot,[-da,0]);quad([lb,0,out],[-13.09,0,out],[-13.09,top,out],[lb,top,out],soot,[-lb,0]);quad([south,0,out],[db,0,out],[db,top,out],[south,top,out],wall2,[-south,0]);quad([db,2,out],[da,2,out],[da,top,out],[db,top,out],wall2,[0,2]);const jamb={c:[.022,.022,.025],k:KIND.door,z:1};quad([da,0,-.02],[da,0,out],[da,2,out],[da,2,-.02],jamb,[0,0]);quad([db,0,out],[db,0,-.02],[db,2,-.02],[db,2,out],jamb,[0,0]);quad([da,2,out],[db,2,out],[db,2,-.02],[da,2,-.02],jamb,[0,0]);quad([da,0,-.02],[db,0,-.02],[db,0,out],[da,0,out],rug,[da,0]);quad([da,-.034,.24],[db,-.034,.24],[db,0,-.02],[da,0,-.02],{c:[.05,.05,.053],k:KIND.nose,z:1},[0,0]);quad([-10.81,0,inn],[-7.06,0,inn],[-7.06,top,inn],[-10.81,top,inn],wall2,[-10.81,0]);quad([-5.05,0,inn],[south,0,inn],[south,top,inn],[-5.05,top,inn],wall2,[-5.05,0]);quad([-10.81,0,west],[-10.81,0,inn],[-10.81,rim,inn],[-10.81,rim,west],wall2,[0,0]);quad([-13.09,0,out],[-13.09,0,brow],[-13.09,top,brow],[-13.09,top,out],wall2,[-out,0]);quad([-13.09,0,brow],[-13.09,0,west],[-13.09,rim,west],[-13.09,rim,brow],wall2,[-brow,0]);quad([-10.81,rim,brow+.004],[-10.81,rim,inn],[-10.81,top,inn],[-10.81,top,brow+.004],wall2,[0,rim]);quad([-13.09,rim,brow+.004],[-10.81,rim,brow+.004],[-10.81,top,brow+.004],[-13.09,top,brow+.004],wall2,[-13.09,rim]);quad([south,0,inn],[south,0,out],[south,top,out],[south,top,inn],wall2,[inn,0]);quad([-10.81,top,inn],[south,top,inn],[south,top,out],[-10.81,top,out],lid,[-10.81,inn]);quad([-13.09,top,brow],[-10.81,top,brow],[-10.81,top,out],[-13.09,top,out],lid,[-13.09,brow]);quad([-13.09,0,out],[south,0,out],[south,0,inn],[-13.09,0,inn],rug,[-13.09,-out]);quad([-13.09,0,inn],[-10.81,0,inn],[-10.81,0,west],[-13.09,0,west],rug,[-13.09,-inn]);const a=-7.06,c=-5.05,p=DOOR.room-DOOR.roomWidth/2,q=DOOR.room+DOOR.roomWidth/2,back=-2.93,hi=DOOR.roomTop;quad([a,0,inn],[a,0,back],[a,top,back],[a,top,inn],dark,[0,0]);quad([c,0,back],[c,0,inn],[c,top,inn],[c,top,back],dark,[0,0]);quad([a,top,back],[c,top,back],[c,top,inn],[a,top,inn],dark,[0,0]);quad([a,0,back],[p,0,back],[p,top,back],[a,top,back],dark,[0,0]);quad([q,0,back],[c,0,back],[c,top,back],[q,top,back],dark,[0,0]);quad([a,0,inn],[c,0,inn],[c,0,west],[a,0,west],rug,[a,-inn]);const casing={c:[.02,.021,.024],k:KIND.steel,z:1};quad([p,0,back],[p,0,west],[p,hi,west],[p,hi,back],casing,[0,0]);quad([q,0,west],[q,0,back],[q,hi,back],[q,hi,west],casing,[0,0]);quad([q,top,west+.03],[p,top,west+.03],[p,hi,west+.03],[q,hi,west+.03],dark,[0,0]);for(const u of[-12.1,-10.2,-8.2,-6.05,-4.07,-2.7])spot(u,-1.55,top,1,.9,.05);for(const u of WASH){bar([u,top,-.98],[u,top-.13,-.94],.075,.075,dark);spot(u,-.94,top-.135,1,1.2,.032)}const lid2=2.78,E=-14.09,W=-12.12,end=.5,[sa,sb]=[DOOR.south-DOOR.width/2,DOOR.south+DOOR.width/2];const slate={c:[.105,.102,.104],k:KIND.plaster,z:2},ink={c:[.02,.022,.04],k:KIND.cloth,z:2},mat={c:[.235,.22,.205],k:KIND.carpet,z:2},night={c:[.016,.016,.019],z:2};quad([south,0,E],[end,0,E],[end,lid2,E],[south,lid2,E],slate,[south,0]);quad([end,0,W],[south,0,W],[south,lid2,W],[end,lid2,W],{...night,k:KIND.plaster},[-end,0]);quad([south,lid2,E],[end,lid2,E],[end,lid2,W],[south,lid2,W],night,[south,E]);quad([south,0,W],[end,0,W],[end,0,E],[south,0,E],mat,[south,-W]);quad([end,0,sb],[end,0,W],[end,lid2,W],[end,lid2,sb],night,[0,0]);quad([end,0,E],[end,0,sa],[end,lid2,sa],[end,lid2,E],night,[0,0]);quad([end,2,sa],[end,2,sb],[end,lid2,sb],[end,lid2,sa],night,[0,2]);const gate={c:[.022,.022,.025],k:KIND.door,z:2};quad([end,0,sa],[.96,0,sa],[.96,2,sa],[end,2,sa],gate,[0,0]);quad([.96,0,sb],[end,0,sb],[end,2,sb],[.96,2,sb],gate,[0,0]);quad([end,2,sa],[.96,2,sa],[.96,2,sb],[end,2,sb],gate,[0,0]);quad([end,0,sb],[.96,0,sb],[.96,0,sa],[end,0,sa],mat,[end,-sb]);quad([.96,0,sb],[1.2,-.012,sb],[1.2,-.012,sa],[.96,0,sa],{c:[.05,.05,.053],k:KIND.nose,z:2},[0,0]);box2(-2,south,0,sky,-12.79,-11.8,{...ink,z:0},"ne");quad([-1.92,0,-11.8],[-1.92,0,-12.79],[-1.92,lid2,-12.79],[-1.92,lid2,-11.8],ink,[0,0]);for(const u of[-1.35,-.25])spot(u,-12.55,lid2,2,1.2,.05);leaf(b,[db+.03,0,.03],[db+.42,0,.95],1,1);leaf(b,[1.01,0,sa-.03],[1.995,0,sa-.204],-1,2)}var ROOMKEY={u:-1.926,v:[-2.25,-1.4],high:2.1};var CARE={u:-4.78,v:-2.33,y:1.1,size:[.21,.297]};function fittings({b}){const{box:box2,quad,bar,tube}=b,z=1;const ink={c:[.016,.016,.018],k:KIND.door,z},metal={c:[.1,.1,.105],k:KIND.nose,z},white2={c:[.8,.79,.76],k:KIND.plaster,z},lit={c:[.9,.88,.84],k:KIND.plaster,z,e:.32};const h=ROOMKEY.v[1]-.045,f2=ROOMKEY.u;bar([f2,.93,h],[f2-.055,.93,h],.018,.018,metal);bar([f2-.05,.93,h+.01],[f2-.05,.93,h-.16],.018,.018,metal);box2(f2-.014,f2,1.005,1.045,h-.02,h+.02,metal,"nsewtb");const{u,v,y,size:[w,t]}=CARE;box2(u-w/2-.006,u+w/2+.006,y-.006,y+t+.006,v-.012,v-.002,ink);box2(u-.02,u+.02,.02,y,v-.045,v-.012,ink);box2(u-.15,u+.15,0,.02,v-.15,v+.17,ink);box2(u-.12,u+.12,.875,.89,v-.012,v+.17,ink);const m=v+.075;tube([[u,.89,m],[u,1,m]],.037,12,white2);tube([[u,1,m],[u,1.025,m]],.02,10,white2);tube([[u,1.025,m],[u,1.065,m]],.008,8,white2);bar([u-.03,1.072,m],[u+.03,1.072,m],.02,.016,white2);for(const[p,q,a,c]of[[-4.4,-2.28,0,1],[-12.8,-1.08,1,0]]){const at=(s,k,e)=>[p+a*k+c*s,e,q+c*k-a*s],tilt=40*Math.PI/180,S2=Math.sin(tilt),C2=Math.cos(tilt),on=(s,l,k=0)=>at(s,-l*S2+k*C2,1.2+l*C2+k*S2);quad(on(-.15,-.18,.006),on(.15,-.18,.006),on(.15,.18,.006),on(-.15,.18,.006),lit);quad(on(.155,-.27),on(-.155,-.27),on(-.155,.185),on(.155,.185),ink);quad(on(-.155,-.27),on(.155,-.27),on(.155,.185),on(-.155,.185),ink);bar(at(0,-.02,.02),at(0,-.02,1.18),.035,.035,ink);bar(on(0,-.27,.03),on(0,0,.05),.022,.022,ink);bar(on(-.038,.012,.055),on(.038,.012,.055),.045,.03,ink);const arc2=[];for(let i=0;i<=10;i++){const r=Math.PI*i/10;arc2.push(at(.17*Math.cos(r),.17*Math.sin(r)-.02,.014))}tube(arc2,.013,6,ink);bar(at(-.17,-.02,.014),at(.17,-.02,.014),.026,.026,ink)}}function leaf(b,a,c,side,z){const{bar,quad}=b,d=[c[0]-a[0],0,c[2]-a[2]],l=Math.hypot(...d),x=d.map(q=>q/l),n2=[x[2]*side,0,-x[0]*side];const at=(s,y,k)=>[a[0]+x[0]*s+n2[0]*k,y,a[2]+x[2]*s+n2[2]*k];const o={c:[.028,.028,.031],k:KIND.door,z},seal={c:[.008,.008,.009],z},metal={c:[.3,.3,.31],k:KIND.nose,z};bar(at(0,1,0),at(l,1,0),.075,1.96,o);for(const k of[-.04,.04]){bar(at(.03,1,k),at(.055,1,k),.008,1.9,seal);bar(at(l-.055,1,k),at(l-.03,1,k),.008,1.9,seal);bar(at(l-.1,.88,k*2),at(l-.1,1.18,k*2),.022,.022,metal);for(const y of[.9,1.16])bar(at(l-.1,y,k),at(l-.1,y,k*2),.016,.016,metal)}for(const y of[.24,1,1.76])bar(at(-.012,y-.06,.03),at(-.012,y+.06,.03),.03,.03,metal)}function roomLeaves(b){const{box:box2}=b,{room,roomWidth,roomTop,leaf:w}=DOOR;for(const s of[-1,1]){const u=room+s*(roomWidth/2+.03);const pale={c:[.56,.53,.52],k:KIND.plaster,z:3},edge={c:[.012,.012,.014],k:KIND.door,z:3};box2(u-.03,u+.03,.012,roomTop-.012,west-w,west+0,edge,"ewtb");const inner=s<0?"s":"n",o=u-s*.031;if(inner==="s")b.quad([o,.012,west],[o,.012,west-w],[o,roomTop-.012,west-w],[o,roomTop-.012,west],pale,[0,0]);else b.quad([o,.012,west-w],[o,.012,west],[o,roomTop-.012,west],[o,roomTop-.012,west-w],pale,[0,0]);for(const y of[.35,1.25,2.12])box2(u-s*.05-.012,u-s*.05+.012,y-.07,y+.07,west-w+.03,west-w+.08,{c:[.22,.22,.23],k:KIND.nose,z:3})}}import*as T2 from"./lib/three.module.min.js";var f=x=>{const s=String(+x.toFixed(6));return s.includes(".")||s.includes("e")?s:s+"."};var SURFACE={floor:0,ceil:1,mirror:2,glass:3,slab:4,skirt:5,cube:6};var CUBE=.75;var PLACE=`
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
    sum+=lampAt(p,n,vec3(u,2.77,-1.55),down,2.2,.73)*porch;
  }
  // 入口の協賛の壁へ向けた四つの灯。
  for(int i=0;i<4;i++)sum+=lampAt(p,n,vec3(-9.07-.7233*float(i),2.63,-.94),normalize(vec3(0.,-1.,.42)),6.,.34)*porch;
  // 一覧の掲示へ向けた灯。
  vec3 q=vec3(-12.1,2.74,-1.76);
  sum+=lampAt(p,n,q,normalize(vec3(-.99,-1.0,0.)),9.,.9)*porch;
  vec3 f=beam(p,vec3(-4.594,0.,-.05),vec3(-3.544,0.,-.05),vec3(-3.544,2.,-.05),vec3(-4.594,2.,-.05));
  if(p.z<-.06)sum+=max(0.,dot(f,n))*outside();
  if(p.z>-2.98){
    vec3 g=beam(p,vec3(-13.09,0.,-2.99),vec3(-10.81,0.,-2.99),vec3(-10.81,2.46,-2.99),vec3(-13.09,2.46,-2.99));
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
    }`});return{still:make(false),print:make(true),led,machine}}function bands(){const b=builder(),{quad}=b,lo=2.21,hi=4.46,u=-14.5,v=-15.58,frame={c:[.03,.032,.04],k:0,z:1};const s=x=>(-3.1-x)/25.1,r=x=>.5+(x+14.57)/25.08;const faces=[[[u,lo,-3.1],[u,lo,v],[u,hi,v],[u,hi,-3.1],s(-3.1),s(v)],[[u,lo,v],[-2.03,lo,v],[-2.03,hi,v],[u,hi,v],r(u),r(-2.03)]];for(const[a,c,d,e]of faces)quad(a,c,d,e,{c:[1,1,1],k:0});for(const[y,z,w]of[[lo,-.012,0],[hi,0,.012]]){quad([u-.07,y+z,-3.1],[u-.07,y+z,v],[u,y+z,v],[u,y+z,-3.1],frame);quad([u,y+z,-3.1],[u,y+z,v],[u,y+w,v],[u,y+w,-3.1],frame);quad([u,y+z,v-.07],[-2.03,y+z,v-.07],[-2.03,y+z,v],[u,y+z,v],frame);quad([u,y+z,v],[-2.03,y+z,v],[-2.03,y+w,v],[u,y+w,v],frame)}quad([u-.07,lo,-3.1],[u,lo,-3.1],[u,hi,-3.1],[u-.07,hi,-3.1],frame);quad([-2.03,lo,v],[-2.03,lo,v-.07],[-2.03,hi,v-.07],[-2.03,hi,v],frame);const g=b.geometry(),q=g.attributes.uv;for(let i=0;i<2;i++){const[,,,,a,c]=faces[i];for(const[j,x,y]of[[0,a,0],[1,c,0],[2,c,1],[3,a,1]])q.setXY(i*4+j,x,y)}return g}import*as T5 from"./lib/three.module.min.js";var marks={asahi:"M7637 7839l199 3 21-7 8-15-10-817-4-15-14-11-209-3-17 7-6 12 11 806 5 26zM6886 7841l598 1 17-3 11-11 3-118-4-26-13-11-40-5-318 1-15-4-10-14-3-140 10-23 330-2 21-17 2-81-4-55-24-17-327-5-11-31 3-121 25-10 266 2 70-5 13-11 3-20 0-110-12-26-38-5-535-1-30 2-14 9-6 26 17 801 3 18zM6723 7000l-46-22-95-14-108-4-91 8-62 13-77 29-53 37-32 31-35 63-11 67 7 98 32 62 32 35 66 44 237 85 33 33 8 44-5 24-36 32-64 10-92-2-83-18-67-24-23 1-14 24-9 130-8 20-29-50-299-748-28-32-252-2-39 11-278 762-19-9-253-323-16-31 4-17 40-54 230-281 21-32-5-16-48-10-190 0-37 8-86 105-148 215-9-3-6-31 0-261-7-16-18-11-34-5-179 2-12 12-5 19 19 823 8 9 22 8 188 0 25-13 7-25-9-303 7-21 21 19 219 313 16 18 24 10 429-3 26-21 47-141 21-18 22-3 231 1 49 7 13 18 43 123 13 21 22 14 203 0 51-20 88 20 79 11 142 4 146-27 59-26 40-29 60-67 24-80 0-82-13-70-43-69-40-34-86-43-185-57-35-31-11-31 16-38 63-27 117-1 56 7 66 21 23-3 14-55 6-89zM4211 6982l-24-7-91-2-39 12-4 107 13 34 34 10 78 0 28-4 13-10 6-19-1-94zM5637 7197l7 4 15 39 71 220 0 19-28 11-151-3-7-17 3-15 77-240zM3342 6971l-15 9-5 29 19 776 13 46 22 13 82 2 25-5 13-13-6-288 14-116 27-57 31-27 47-26 55-6 26 7 35 19 37 60 17 169 5 262 11 15 16 7 105-6 14-9 5-18-8-375-17-98-31-63-71-63-103-30-71 1-48 9-82 42-13 0-8-21-5-226-14-13-23-7zM4104 7847l100-2 18-7 8-20-10-311 2-265-10-26-23-10-97-2-20 12-8 17 11 579 11 27zM1670 6962l-86-2-29 30-320 806-2 23 19 20 101 0 35-12 18-24 46-143 17-26 17-8 341 5 30 25 54 137 24 38 28 10 77 3 23-2 18-15-2-24-51-130-288-673-21-26zM3189 7839l12-29-17-427-18-63-36-60-39-34-44-23-104-22-121 8-87 29-33 18-12 19 2 63 20 42 18 2 48-29 62-21 99-2 31 9 29 20 22 29 13 44-3 13-16 8-119-1-94 16-47 18-73 47-32 43-20 75 5 69 27 67 50 50 49 27 42 9 67 6 65-3 115-45 26 26 14 5 69 3zM2488 7201l-75-20-71-5-61 8-84 34-51 54-22 46-7 46 8 57 26 51 57 55 154 83 26 28 11 33-15 35-27 17-35 10-62-5-84-31-27 1-11 25-3 73 28 35 107 27 95-1 68-19 39-21 43-34 21-29 23-72-8-86-17-35-24-30-54-42-136-69-25-22-12-30 8-33 33-25 63-5 97 23 20-3 10-22 6-68-7-19zM1653 7164l20 32 110 289-15 10-25 4-201-4-14-19 13-54 75-205 19-41zM3036 7558l9 30-14 65-17 33-33 26-35 15-35 7-63-6-29-17-28-35-6-28 9-35 25-25 38-21 45-12 95-7zM6008 8678l20 8 26-2 104-25 80-38 90-65 23 18 68 100 38 12 54-8 7-8-3-16-116-168-10-25 25-82 14-94 7-3 35 16 34-6 40 8 23-6 12-29-2-45-9-21-27-7-82 1-15 6-15 18-39-16-42-6-269 0-46 11-6 40 6 17 14 11 257 2 23 10 2 19-20 94-54 92-92 71-156 53-11 32zM5596 8180l-17 7-14 17-124 373-3 42 11 27 25 24 41 9 310-1 82-6 23-17 13-18 2-53-64-179-29-23-54 0-15 9-3 12 57 167-4 20-198 7-74-3-16-9 126-374-2-18-20-13zM4693 8697l35-8 15-19-5-293 6-47 24-9 153 1 26-14 5-28-4-20-19-14-182-5-17-55-16-12-17-2-44 14-9 44-12 13-160 2-28 12-10 23 8 32 16 10 159 2 28 9 6 16 2 314 13 26zM3805 8687l15 6 15-4 46-44 36-75-4-116 12-13 27-5 23 5 11 17-2 76-12 12-37 13-14 12-1 14 12 22 16 12 74 6 1 51 12 13 20 2 52-22 84-56 14 2 92 67 25 7 14-7 7-21-6-38-77-62-10-17 46-94 20-64 0-31-8-10-16-3-42 8-32 90-14 19-12-4-6-11-15-86 4-27 14-10 109 2 27-15 5-30-19-33 15-41-14-19-31-9-59 9-7 34 18 28-17 5-25-1-16-11-5-40-9-16-43-9-29 16-3 42-11 16-187 4-42 16-15 35 1 259-31 83zM3443 8184l-22 12-5 31 6 394 16 39 23 22 24 9 178 1 34-5 28-22 11-24 4-63-7-20-32-14-21 1-12 13-12 47-20 13-114-4-16-32 0-124 15-35 115-42 68-39 14-26 1-42-18-12-16 2-112 55-36 14-23 0-9-19-5-116-22-13zM3297 8703l33-13 8-21-4-285 45-161-7-31-22-10-35 1-16 11-49 140-85 106 1 38 11 14 23 0 36-23 19 4 1 197 9 22zM5406 8419l-13-19-31-6-313 1-42 13-8 37 13 27 24 9 332 0 20-5 12-12zM3078 8212l-31-11-144-2-42 8-24 19-2 256 11 46 19 18 21 6 175 8-21 50-12 7-175 2-25-8-12-14 1-188-12-96-15-20-14-7-77-12-20-81-45-8-21 7-9 16-3 56-13 12-34 9-14 28 13 31 46 22 9 87-11 109-57 85 5 32 10 17 18 0 43-25 27-25 31-53 17-85 1-133 14-19 17 7 5 21 5 232 27 50 52 23 106 6 131-3 35-6 20-15 17-32 2-40-13-21-35-27 21-38 3-63-3-198-3-20zM4847 8384l-20 12-7 19 2 123 12 53 23 41 27 25 41 21 39 6 15-17-1-38-61-71-10-157-18-14zM4052 8616l-9-4 17-30 6-69-4-105-13-21-24-12-106-12-8-12 3-16 21-13 131 0 14 5 10 14 20 120 30 87-25 32zM4542 8386l-32 1-22 18-8 153-56 66-1 39 17 18 32-2 42-23 36-36 16-34 8-38 0-131-7-19zM3013 8280l3 36-8 17-73 6-23-11-4-35 14-20 64-6zM2916 8479l-6-46 8-22 25-8 46 2 22 8 11 46-12 23-63 7z",ibiden:"M13198 6373l-9-13-17-7-105-13-169-4-105 7-135 20-146 28-107 28-172 57-229 97-207 106-161 94-159 109-182 135-77 70-2 23 31 10 173-7 218-160 191-111 198-96 220-85 194-49 126-21 177-9 158 12 245-71 23-16 8-14zM13848 7116l5-24-2-55-22-137-57-155-58-90-52-62-67-63-54-40-112-62-81-30-49-8-11 9-10 18-19 107-14 20-181 53-43 18-1 13 6 8 97 42 62 40 43 37 56 66 27 37 42 92 13 38 21 111 18 25 415 5zM13879 8436l25 12 250 1 19-7 11-16 120-855 10-16 8 5 6 16 90 391 124 469 24 15 375 3 16-3 12-9 8-11 12-65 162-1077 0-16-10-19-25-7-235-4-19 6-18 16-112 827-8 8-11-14-209-816-9-17-18-12-59-2-334-2-23 7-12 26-46 322-17 83-50 356-55 337-7 49zM12728 8434l34 8 820 3 56-1 24-11 8-19 29-179 0-14-9-13-73-9-507-3-7-6-1-17 28-188 7-25 15-7 535 6 33-5 12-8 11-24 26-168 0-21-10-14-58-5-512 0-10-5-3-14 11-82 19-117 14-21 550 6 28-6 15-13 5-17 26-179-7-20-24-9-279-3-591-5-36 9-13 34-170 1110-5 36zM11434 8433l62 7 457-1 137-14 91-21 87-29 113-66 76-62 71-87 36-61 29-68 42-139 18-114 0-139-22-117-48-101-55-61-40-34-65-37-68-26-107-22-151-11-215-5-237 0-30 10-15 25-43 320-121 761-10 70zM10875 8438l307 1 24-8 13-15 176-1137 2-35-14-16-311-6-19 5-18 18-178 1154 2 25zM9642 8426l37 12 309 2 263-2 157-13 91-20 45-19 68-39 60-53 44-61 30-69 13-91-10-92-30-63-37-38-39-28-99-34-10-4-2-10 73-26 68-38 59-53 50-84 20-95-7-71-28-69-51-60-44-30-42-20-74-21-110-13-589-1-32 9-13 25-9 105-161 1013-5 41zM9085 8437l305 2 26-9 13-17 178-1146 0-30-14-10-61-6-242 0-28 6-13 15-10 34-173 1116 2 32zM11827 8195l-7-15 112-706 22-9 132 7 55 12 59 23 43 37 31 43 15 40 12 68-11 161-17 73-31 81-68 91-78 53-106 31-112 12zM10096 7705l-6-12 32-210 7-20 11-11 222 2 55 19 34 34 11 41-7 66-25 40-43 34-54 15-57 7-164 1zM10016 8200l32-250 11-17 169-3 90 4 40 14 35 33 18 42-5 67-25 55-42 35-34 15-59 12-209 1zM13024 8561l-28-11-546 0-36 11-278 158-104 48-165 64-117 34-141 32-91 14-157 8-125-7-110-20-106-36-67-32-71-49-63-62-64-90-29-59-24-15-303-1-12 7-9 15 0 42 15 130 31 106 34 81 74 118 48 54 73 64 95 62 66 32 155 50 167 27 184 6 173-14 115-17 98-21 232-68 249-98 234-119 229-137 263-192 100-86 11-14z",olympus:"M17381 7633l-12-86-35-82-44-61-77-68-46-31-64-26-86-25-65-14-113-6-110 6-101 18-107 41-84 57-55 59-50 86-17 78-3 75 18 103 41 86 28 41 78 69 106 55 72 25 135 23 102 3 108-10 77-17 87-34 89-58 57-59 39-61 28-86zM17904 7278l3 21 140 200 182 275 6 37 2 198 7 20 24 10 255-1 24-7 6-18-5-137 5-108 296-461 4-17-4-11-27-6-275 1-23 25-124 237-15 11-13-9-104-188-49-75-275-7-27 2zM18889 7285l-5 18 8 705 4 18 11 12 19 5 201-1 34-9 4-16-9-336 2-18 7-10 13 13 144 349 18 22 25 6 111 1 34-11 90-217 39-112 18-32 13-12 8 3 3 25-3 281 4 68 19 9 211 0 32-10 5-20-11-336 3-343-3-42-8-13-23-4-268 0-28 8-106 247-73 188-16 16-13-11-73-177-105-228-25-42-52-4-236 0zM18171 8025l1-146-10-17-55-4-310 1-22-9-7-537-10-39-21-7-240 0-41 1-16 7-6 24 12 417 1 233 5 61 8 19 16 7 668 2 16-3zM20050 8037l18 8 249 3 30-8 6-19-5-239 12-16 346-2 97-25 59-32 54-62 28-90 1-53-6-35-23-67-13-21-43-42-51-33-108-26-625-3-41 10-6 16 13 399-1 316zM20991 7288l-4 17 9 140-2 297 8 102 30 81 47 53 79 47 127 37 98 10 132 1 125-15 77-20 88-38 63-53 32-47 13-44 9-67 3-482-4-25-8-12-267-3-36 7-15 13 8 289-2 225-33 68-48 31-43 7-66-5-43-19-34-37-16-34-2-492-6-40-47-8-240 3zM22895 7925l30-60 5-72-11-68-33-53-78-51-84-31-357-66-36-21-16-28 3-27 30-29 28-11 51-6 46 1 40 9 50 50 16 7 308-5 17-14 1-26-31-56-56-50-85-39-75-25-75-12-124-8-61 2-149 23-103 35-72 42-51 52-28 66-6 40 5 54 17 39 47 53 49 30 76 25 338 65 53 27 18 41-7 25-24 28-44 16-69 4-69-5-25-10-41-30-23-34-20-9-297 5-12 6-3 20 21 60 43 56 59 43 81 32 105 24 106 9 182-3 97-14 115-33 67-34zM16919 7418l47 27 26 25 41 69 18 94-5 109-30 67-32 37-26 19-22 12-54 12-40 0-58-9-49-27-38-34-34-62-18-106 9-100 30-65 42-46 30-17 46-15 37-2zM20347 7460l14-9 211 1 37 20 18 17 5 25-4 34-21 26-24 14-221 4-15-8-2-11zM16307 8379l13 24 47 8 976 26 979 28 1331 42 970-25 2313-65 18-8 16-20-23-21-52-5-791-12-1570-35-619-19-337-5-1525 28-1700 28-33 3-9 10z",sustainable:"M2084 11499l-99-2-88 26-145 62-113 76-31 33-33 105 7 80 27 87 111 121 68 51 60 34 39 48 9 65-14 42-35 52-113 85-138 57-116 5-74 34-10 41 26 44-18 38 28 32 32 18 85 14 36-5 215-105 48-30 82-69 67-83 58-149 5-91-8-45-42-78-57-66-125-87-46-44-23-65 4-19 39-45 161-93 104-47 41-34 5-61-11-22zM6233 12724l10-5 12-21 9-70 2-695-8-80-35-45-21-8-22 6-23 34-17 50-3 39 32 634-3 93 31 54 20 13zM5719 11820l-38 29-10 34 22 186 5 105 1 486 21 56 32 19 34-6 46-22 149-89 47-46 20-54 3-28-9-36-29-57-46-50-75-42-92-20-3-207-13-202-37-52zM4348 11883l-46-3-27 10-22 22-26 60-13 56 2 41 18 25 33 12 37 1 25-10 32-48 18-128-9-24zM3430 12753l28-11 39-53-19-39-54-50-9-24-9-77 4-155 10-18 79-12 33-20 21-24 5-34-9-22-23-13-89 2-20-9 7-159-14-25-29-9-39 33-20 40-21 131-24 12-60 6-38 15-24 22-4 26 7 15 17 12 97 18 15 10 5 24-16 271 26 43 51 53 42 21zM6600 12144l-49 5-34 15-55 51-30 45-32 116-14 82 0 86 10 55 60 93 23 18 95 27 68 3 77-7 48-17 50-42 2-25-18-37-23-10-26 0-116 26-55-3-29-15-21-20-16-23-9-36-3-36 22-29 168-14 47-26 11-14 1-91-21-69-35-54-37-33-25-15zM5415 12163l-24 1-36 16-76 58-89 101-55 89-32 95-2 83 13 42 17 23 49 28 47 5 76-18 108-73 52 62 36 23 63 4 21-13 19-22-4-43-23-19-43-17-24-25-8-23-1-51 37-114-4-93-24-39-57-65zM4577 12157l-31 31-11 33-27 368 1 32 10 22 51 55 31-2 43-26 17-45 24-245 24-25 60-10 25 22 21 52 22 101 8 130 61 70 43-4 51-53 2-46-47-185-53-143-57-59-49-28-53-2-101 33-11-11-12-50-20-15zM6536 12394l-9-26 14-48 39-62 20-6 21 19 27 52 1 46-27 15zM3890 12192l-48 4-39 17-68 55-34 47-48 93-15 48-17 89 3 50 44 72 43 27 41 1 42-11 62-38 30-32 16-4 73 74 32 12 53-1 34-36-17-57-30-29-49-23-17-22 2-31 33-105 0-65-47-101-30-21zM4287 12230l-24 10-14 37-10 355 8 39 56 25 24-6 23-20 22-67-19-90-8-250-19-24zM3026 12196l-88 0-56 18-54 46-28 44-15 64 15 62 51 38 75 27 22 21 4 12-11 25-40 26-52 13-101 14-14 12-9 12 3 15 34 58 26 12 61 2 121-20 58-31 45-50 6-48-11-61-15-25-47-34-91-36-26-25 6-19 44-40 84-26 37-27 8-18-7-33-14-19zM5396 12267l5 17-18 118-2 123-81 81-31 7-42-5-29-22-14-32 3-40 20-50 95-125 66-62 16-11zM2592 12711l41-35 3-14-19-134 10-206-11-28-17-26-18-10-24 5-33 22-17 20-36 138-35 40-82 60-29 7-20-15-14-28 3-78 76-180-15-29-36-1-24 15-56 64-23 41-32 87-9 92 29 77 55 60 45 12 77-1 83-49 21-1 60 91 23 8zM3906 12284l10 16-11 56-40 106-65 88-31 30-23 8-18-21 1-24 70-170 69-79zM5789 12618l-9-10 6-164 9-19 15-3 63 18 27 14 21 28 6 34-24 33zM7491 12881l-48 24-17 33-64 428 3 27 18 50 27 16 59 4 84-10 78 18 41 37 13 49-13 61-41 42-71 37-91 9-19 5-22 20-3 19 21 27 4 34 28 20 46 10 113-26 80-67 46-54 15-34 11-121-13-78-39-56-58-52-62-27-115-7-17-9 5-76 24-116 11-17 13-4 74 8 120 1 32-18 22-60-14-32-22-10-223 18-11-18-1-89-10-14zM2008 13847l20-3 24-16 16-39 2-357 8-38 20-11 127-28 129-65 85-68 23-33 26-63-1-84-23-87-41-54-44-36-81-38-140-10-128 6-61 34-17 24 9 68-4 473-25 264 9 116 37 33zM7329 13790l32-36 4-19-15-68-11-12-81-16-202-2-27-8 10-20 134-132 65-77 29-62 25-129-12-107-19-43-34-43-43-38-23-11-49-2-66 12-58 34-54 69-11 68 5 61 25 18 22-6 22-20 12-63 19-32 29-20 40-11 16 1 33 17 28 35 3 79-13 55-40 91-55 85-140 179-20 22-47 27-13 26 36 62 37 15 270 14 66 13zM6316 13794l68-57-62-69-18-10-44-6-109-4-15-16 18-33 157-201 58-93 30-62-6-101-35-76-71-59-35-16-61-14-68 1-56 27-65 71-28 50-13 45-2 39 13 35 26 13 27-15 9-19-4-55 24-59 45-47 27-10 52 9 59 25 36 37 17 30 2 50-12 28-47 63-233 254-66 98-3 23 38 67 27 21 37 15 147 18zM3928 13811l66-26 44-39-1-17-31-38-2-25 36-501 22-130-44-69-37-15-42-5-24 4-57 35-8 13 18 28 30 104-19 502 2 116 21 53zM6621 13793l45-9 57-44 36-41 57-136 22-108 8-87 3-77-12-79-21-69-69-104-31-26-38-8-47 6-37 14-83 58-2 20 13 56-35 150-18 119 0 142 17 90 25 68 55 58zM4313 13253l31-22 20-32 5-127-22-34-46-8-30 8-17 10-14 22-2 24 15 116 28 33zM2089 13253l-10-16-2-50 9-135 11-29 36-12 124 2 36 10 23 21 10 29-4 42-17 29-112 88-49 18zM3598 13276l42-30 13-29 8-148-15-19-26-4-62 15-21 16-8 21 24 148 18 24zM6604 13656l-13-4-19-21-16-54-12-164 9-103 15-54 14-18 52-7 49-27 14 5 4 9 0 77-24 222-28 81-29 48zM5156 13827l34 0 46-43 10-167 20-120 18-48 42-18 88 5 33 11 22 20 19 30 20 74 1 56-12 81 17 53 18 23 32 6 24-10 28-24 11-39 1-89-27-169-27-51-44-53-89-77-41-12-80 1-52 19-42 28-34-16-33 2-26 10-27 24-2 37 20 112 2 280 6 30zM4318 13296l-40 14-18 25-28 381 5 26 47 53 14 12 23 2 63-35 11-24-32-147-2-251-16-40zM4771 13814l80-30 49-40 29-41 31-63 18-98 1-57-27-78-57-60-65-31-77-3-39 6-72 25-69 57-42 80-18 98 13 94 15 41 21 28 68 44zM2638 13296l-37 5-36 22-68 56-56 67-58 93-38 86-5 57 6 43 16 35 31 36 52 22 49 3 49-11 110-72 14 3 60 61 35 12 39-2 35-22 7-31-9-24-65-36-32-44-1-40 21-126-8-129-35-50zM3604 13331l-39 21-16 28-29 357 11 32 26 32 24 20 14 2 26-9 38-37 4-14-17-77-14-330-12-20zM3397 13354l-34-13-30 16-222 262-11-1-11-14-30-62-38-46-38-94-45-57-26-6-18 19-10 18-1 26 46 96 77 202 28 55 44 42 52 4 29-18 176-225 71-156 2-26zM2613 13412l7 17-14 161-57 77-52 44-20 5-18-16-5-19 21-76 74-132 39-47zM4671 13707l-25-17-19-31-9-71 12-52 34-49 48-40 55-14 47 3 37 24 13 26 2 47-11 36-38 59-37 36-93 43z",jtekt:"M14393 13210l373-8 316 12 17-8 4-15-5-64-12-7-53-7-21-8-27-24-16-41-17-1004 8-14 33-4 121 5 78 20 46 27 20 24 21 37 16 56 9 13 25 7 58-3 6-16-17-173-11-240-6-15-18-5-42-1-1184-5-23 10 3 62-13 177-24 187 6 16 35 6 53-6 12-17 26-86 33-36 40-25 62-13 59-4 97-1 17 10 11 1006-10 34-24 34-27 12-52 7-12 9 1 67zM14139 13209l5-11 0-68-12-10-63-16-30-20-53-51-362-712 1-10 269-405 34-36 34-23 84-22 4-40-5-41-16-6-258 13-330-15-14 3-10 19 2 62 12 9 45 14 26 31 4 37-21 58-85 137-217 290-20 19-7-14 3-519 10-24 16-14 55-14 13-9 0-77-21-8-202 12-181-1-240-11-21 7-1 73 10 10 54 14 23 21 12 24 5 80 14 1085-7 28-15 21-75 28-3 62 8 20 349-9 284 14 23-6 4-12-3-70-51-11-23-11-16-23-8-25-16-583 7-15 24 31 103 198 173 355 75 168 13 4 278-15 167 3 123 11zM10819 12441l0 9 8 6 176 46 338 66 3 473-7 24-26 25-64 19-3 72 12 16 1188 2 27-3 7-8 24-383-3-43-12-9-42-1-25 8-16 74-19 46-46 49-42 18-74 12-387 0-16-4-5-19-4-332 8-17 229-18 221-33 243-55 83-27-6-12-20-10-254-63-237-40-258-23-16-7-5-310 12-15 387 2 52 7 53 25 17 20 35 62 15 56 48 6 24-7 5-26-14-181-4-166-1-13-11-10-1150-4-34 4-9 15 5 70 13 9 39 7 20 10 25 32 10 429-18 10-157 22-171 36-106 28zM10819 13208l7-18-1-64-13-11-50-6-35-16-27-27-8-34-16-1008 9-11 82 2 73 3 55 11 51 26 24 21 22 36 34 84 47 6 42-8 5-14-22-236-9-188-32-10-172 0-1044 2-23 4-11 19-16 244-20 163 7 23 72 2 21-9 35-93 26-35 40-29 47-13 62-6 107-3 14 2 9 11 7 994-9 44-23 32-19 10-54 7-16 9-3 80 19 7 333-13zM8840 13583l22 4 73-15 167-49 178-81 98-66 82-76 43-51 50-92 31-95 14-91-9-1066 7-35 22-24 67-23 5-63-12-24-333 13-337-13-20 4-7 8-3 44 5 33 59 19 34 21 25 42 11 48 12 1200-20 100-58 101-102 82-136 62-1 24z",toyota:"M18268 12053l-104-55-86-18-77-2-58 8-76 28-75 49-47 43-50 71-27 69-13 60-2 83 12 74 31 80 55 78 59 57 66 40 75 29 72 11 78-4 74-19 87-43 53-43 53-64 40-76 17-70 6-61-13-106-20-54-36-65-34-44zM16575 12012l-9 18-91 307-107 328 2 12 40 7 638 8-1 16-24 66-152 502-21 49-2 13 9 16 676 5 10-17 204-627 1-18-11-9-56-3-593 1-24-5 141-452 66-187-2-19-38-8zM19960 12434l-62-26-84-8-72 3-86 19-64 27-87 59-69 68-48 60-42 75-60 151-22 152 3 92 18 82 41 72 64 60 64 33 93 19 101-2 76-15 102-45 58-40 50-54 41-61 48-90 43-112 28-140 6-99-5-68-25-94-41-63-26-26zM21511 12444l-74-30-51-8-86 2-90 15-67 26-91 57-86 87-45 57-68 132-42 146-11 88 2 107 19 65 29 61 74 76 71 34 71 17 103 2 88-17 69-25 83-51 68-66 28-40 67-126 19-48 43-160 10-90-7-98-25-97-39-65zM21743 13371l114 2 22-25 247-795 22-12 272 1 14-9 18-45 12-47-5-9-26-6-683-4-11 1-18 17-20 68-1 14 10 15 27 6 239-6 20 6 8 15-40 98-54 176-165 475-12 50zM18683 13361l115-1 18-16 244-802 20-11 275 2 18-16 23-78-5-19-19-5-673-1-24 2-11 9-25 76 4 26 274-1 17 5 6 11-25 56-83 263-156 457-5 34zM22824 12432l-74-2-35 31-363 528-244 343-12 22 8 19 114 1 21-8 129-204 22-10 399 4 13 18 9 174 6 18 15 6 78 4 36-11-98-857-9-58zM20216 13361l110-1 20-14 88-299 16-38 473-555 1-21-114-5-38 8-332 411-20 15-13-11-21-86-98-327-13-9-58-4-43 1-15 9 0 32 71 212 94 321-1 19-28 86-85 235-1 14zM19904 12537l25 18 23 29 28 55 11 103-6 50-26 107-67 166-67 97-49 41-53 30-68 24-72 10-43-5-54-19-44-38-26-42-22-84-4-57 8-121 13-56 25-75 38-71 51-66 41-41 66-46 47-21 77-16 43 0 58 8zM21453 12549l34 33 28 48 15 103-6 73-14 66-61 163-38 73-50 60-54 51-64 29-62 17-66 7-34-3-59-23-51-48-20-40-20-64-5-63-1-57 10-71 27-96 32-71 53-78 57-59 48-36 56-28 54-13 74-4 52 6zM22738 12636l12 16 6 121 31 250-3 18-29 7-260 1-27-6-6-11 13-21 183-264 57-96z",fanuc:"M1429 18192l294 2 39-16 6-28-9-431 9-24 625-7 18-4 15-16 3-162-12-36-78-7-565 3-17-26 5-144 20-6 726-1 18-8 9-20-1-181-11-26-24-6-1052 3-35 13-7 15-3 92 7 993zM3702 18175l0-37-490-1067-38-24-308 6-15 15-38 80-325 737-12 43-109 234 4 22 209 6 117-8 22-20 73-185 18-15 450-4 16 3 11 16 88 204 35 6 259-1zM3815 17054l-15 32 2 390 11 662 9 41 36 8 251-2 27-5 15-13-7-659 7-19 570 684 42 9 313-2 17-7 10-23 0-52-9-431-1-597-9-18-47-10-230-1-35 3-14 14 7 706-14 13-606-723-22-7-174-2-107 0zM5312 17049l-6 21 13 790 18 64 21 38 98 97 87 50 144 55 222 32 174-9 137-24 146-55 50-25 62-44 76-76 42-71 19-86-4-739-6-24-58-8-177 2-89 3-19 10-4 352 7 184-7 228-27 61-51 45-97 37-98 13-89-5-102-25-55-30-37-30-35-58-9-120-8-648-14-11-42-3-240 1zM6828 17305l-34 83-27 131 2 157 27 138 33 82 81 110 53 46 129 64 124 41 165 27 218 3 184-28 127-38 91-47 66-52 61-60 48-68 35-74 29-100-6-17-18-6-335 2-33 6-13 13-12 60-29 75-55 64-44 30-67 33-106 21-122-14-88-36-76-74-57-100-21-84-9-103 5-87 22-104 39-83 55-63 41-32 70-29 85-13 63 0 106 20 49 25 33 24 44 54 40 74 28 86 16 16 332 2 55-5 7-29-23-81-43-95-25-40-100-95-114-65-149-46-220-24-217 9-141 23-118 36-94 53-114 106zM3028 17434l19 14 74 181 56 107-5 24-249 7-31-5 0-25 38-96 83-190z",mizuho:"M10847 17024l-2-61-70-531-30-298-5-119-9-21-15-5-292 2-28 7-210 525-8 5-12-11-227-519-27-8-378 0-20 5-14 12 4 20 50 23 26 28 9 45-37 463-51 427 3 19 127 3 17-7 8-11 28-430 31-304 9-4 10 16 239 528 73 181 20 29 23 3 22-5 17-26 158-396 148-342 14-16 53 471 24 298 11 12 19 3 265-5zM11307 17029l9-16-13-187-5-501 5-231-24-7-351 2-10 14 5 18 53 18 27 27 11 28 8 362-3 469 31 9zM12318 17026l7-20-1-72-3-14-9-5-490 7-12-1-5-9 462-783 9-24-2-10-20-9-788 1-19 5-10 22 0 145 12 25 33-4 25-54 44-27 325-4 10 2 5 11-437 733-32 57 0 26 15 6 39 1 821 1zM12313 16096l-1 19 59 27 24 46 6 470 6 97 13 54 24 60 22 33 33 40 57 43 54 23 50 13 146 19 292 2 220-14 12-18-9-96-3-303 20-7 304 2 27 5 4 10-5 405 18 6 249-1 26-9-13-436-2-261 9-228-11-14-340 4-22 10 3 21 46 15 17 13 16 33 9 299-2 13-16 6-325 1-13-7-4-308 6-78-8-19-305-1-57 6-6 10 2 13 46 17 17 13 19 28 4 23 13 724-11 9-66 4-123-4-58-11-44-27-39-53-17-72-7-407 4-266-16-6-322-1-18 1zM15147 16438l-31-87-51-81-68-70-45-33-95-48-122-36-100-11-125 4-109 25-111 49-82 53-69 76-40 66-32 83-13 93 5 111 29 107 51 91 77 79 117 76 88 32 136 22 59 4 142-17 104-34 87-46 80-62 60-70 43-87 25-97 2-98zM14585 16180l99 14 80 43 36 41 27 42 27 58 21 94 6 86-10 127-29 85-33 59-47 52-28 19-54 22-75 8-60-7-50-20-54-37-26-29-39-63-24-65-18-99-3-53 14-138 14-47 37-78 39-51 44-32 55-21zM10008 17565l10 17 28 3 738-60 805-30 471-3 654 13 726 36 651 50 845 98 571 87 52 2 12-13-3-13-26-14-393-105-432-99-362-72-322-53-497-64-390-34-309-17-401-11-343 4-329 12-410 30-487 55-443 72-383 74-25 14zM11799 18446l-31-10-237-1-7-18 0-99-26-7-65-1-18 2-13 21 6 89-16 16-411-3-31 9-7 21 0 52 4 13 16 9 427-2 15 3 5 10 4 33-9 12-87-10-85 16-51 33-44 61-12 47-1 69 23 75 29 36 45 29 73 19 64-3 51-23 15 4-5 13-43 44-51 27-66 21-127 8-14 29 6 76 20 6 74-5 81-13 92-34 84-62 52-80 20-89 0-75-19-88-3-179 11-11 252 1 12-19zM10085 18375l-8 17-1 49 3 24 8 9 36 5 214-3 14 2 6 20-13 156-6 13-94 18-96 35-56 39-27 27-41 75-9 88 8 56 24 51 52 46 52 21 50 4 64-14 59-36 41-51 21-40 28-70 27-117 18-16 179 28 17 13-34 131-34 88-48 85-1 13 12 11 105 0 26-18 53-134 36-141 20 0 79 41 32-4 6-24-6-90-14-12-84-26-12-14 16-259-9-25-101 0-17 8-5 23 0 213-4 11-21 5-182-34-3-14 31-261-10-27-384-1zM12937 19181l107-18 144-37 97-26 11-14-4-68-20-2-72 19-12 0-5-10-2-220 17-10 76-4 12-11 2-24-7-44-97-10-4-59 10-12 68-7 9-15-1-55 22-6 5-12-6-121-113-103-74-2-19 5-53 88-109 113 0 83 5 18 19-1 47-29 5 37 82 8 5 54-11 20-123 1-15 7-8 12-1 51 11 17 129 0 16 8 3 12 0 236-16 10-128 19-11 15-3 61 0 13zM11976 18352l-14 4-11 15-11 219-1 274 13 259 19 28 95-2 15-10 2-12-21-172-6-275 4-120 19-194-16-14zM13907 18631l21 0 43-29 112-107 71-105 30-58 0-18-16-5-77 2-25 13-44 77-32 39-87 82-2 98zM12178 18379l-5 80 16 18 269-1 16 4 3 15 3 84-8 20-289-1-17 15-2 70 13 17 281-4 19 4 7 15 1 69-6 18-93 1-75 13-67 33-35 33-24 43-12 68 13 56 26 42 33 30 68 30 48 7 85-2 58-18 65-52 28-66 5-61 8-20 13 0 30 16 92 61 25-5 5-20-9-94-83-43-72-24-10-25-4-85 7-17 127-5 17-17 0-60-9-19-129-1-16-18 1-100 13-7 123-5 6-19-4-73-16-5-503 0zM13335 18338l-9 20 8 465-1 341 19 7 125-30 69-22 15-21-1-43-9-17-99 18-15-11-6-277 4-11 12-2 40 138 28 56 35 53 63 69 56 48 87 49 28 9 13-5 6-22-4-75-76-43-66-57 4-14 83-80 48-87-24-10-76 8-74 98-12 6-11-5-12-20-36-97 0-15 10-7 164 0 33-12 0-399-17-9zM14257 18434l5 14 18 6 444-4 17-14 0-63-6-20-29-6-429 6-17 15zM13261 18543l-214 5-9-10 64-67 27-46 18-7 108 108zM13433 18432l19-9 190 2 5 9 2 58-5 9-13 4-186-1-15-14zM14110 19167l13-10 3-18-5-424 53-75 48-82 11-32-11-15-72-1-22 8-88 123-62 66-66 48-9 16-2 83 12 19 30-11 55-43 13 3-1 334 19 12zM11585 18610l-8 19 27 65 14 60 26 13 53-4 6-10-1-24-39-108-25-15zM11710 18610l-4 22 42 124 25 11 56-5 8-15-5-25-43-104-23-11zM13653 18652l-6 11-13 3-183 0-19-13-2-51 9-15 15-4 184 1 12 10zM11278 18690l30-11 35 3 33 16 28 36 9 31-3 47-14 28-28 24-31 8-33-4-27-13-27-29-11-37 0-43 13-30zM14255 18599l-6 70 4 14 10 5 261 1 24 10 2 339-18 21-124 4-12 14 3 76 25 13 154-2 27-3 36-21 16-24 9-43-4-378 17-7 83 2 13-8 5-18-5-72-23-6-469 2zM10317 18784l4 19-20 69-47 104-41 37-31 1-21-14-16-24-7-33 3-50 21-42 36-35 41-20 47-13zM12949 18851l-5 20 26 142 18 6 60-5 6-19-28-142-24-8zM13217 18985l46 1 21-13 11-106-4-19-45-3-24 11-12 108zM12481 18909l4 29-5 70-10 18-23 19-29 10-64-1-35-17-22-26 0-55 36-40 61-16 71 1z",mazda:"M18208 15780l160 157 135 102 38 17 35-28 119-141 97-82 84-59 161-84 140-49 237-57 225-27 302-7 296 20 175 30 115 28 151 51 133 63 79 46 114 77 149 140 69 87 23 16 34-17 139-108 154-150-35-43-97-87-155-110-122-66-239-95-193-53-263-46-275-27-399-10-300 12-261 28-206 38-219 61-190 76-156 81-112 75-63 52-70 66zM18288 15796l3-10 12 1 100 51 35 6 184-160 83-53 232-105 178-53 187-38 159-22 249-15 228-2 297 16 255 39 160 38 202 68 196 95 148 98 133 115 34 0 113-47 12 0 5 7-145 128-81 64-12 1-76-86-69-68-133-107-61-42-116-64-137-59-189-57-159-30-202-24-184-8-206 3-218 19-228 40-201 60-105 46-168 99-156 129-105 120-10 3-13-3-125-99-93-76zM21647 15891l-21-11-17 5-89 89-125 105-170 120-121 60-594 248-137 74-82 57-126 112-92 104-72 102-61 126-23 99-10 97-12 17-12-20-32-176-71-137-125-162-141-137-126-89-89-50-604-276-184-101-148-107-79-66-52-51-66-80-15-8-23 19-54 69-80 128-64 131-49 118-47 149-18 77-36 265-1 149 7 149 45 310 30 120 66 194 86 172 86 129 127 145 131 111 176 115 169 79 179 68 244 66 260 45 255 24 185 7 201 1 358-27 252-41 202-51 159-52 164-70 88-49 148-92 99-79 105-96 129-159 116-198 62-162 42-166 29-170 15-152 5-198-8-123-38-241-56-190-64-158-78-148zM17986 17712l11-1 40 32 119 62 36 37 112 153 103 116 66 56 104 74 127 75 126 59 109 41 184 52 248 43 211 23 191 11 353-2 252-25 121-20 230-53 215-71 90-40 137-73 102-70 113-94 117-127 73-111 64-118 48-112 44-135 46-232 18-241-2-135-17-177-25-141-61-206-54-128 8-153-9-98 9-6 10 6 111 199 67 152 42 135 29 124 22 164 9 206-10 187-26 202-50 220-59 158-79 147-43 66-121 144-62 59-149 119-180 106-162 71-182 61-222 57-188 32-252 25-385 1-130-6-256-27-248-44-210-58-215-79-170-86-136-90-130-114-113-125-92-130-52-87zM21578 16298l0 23-108 240-18 26-55 39-72 39-148 58-320 88-227 81-221 111-159 118-130 133-58 81-38 64-60 135-39 129-12 10-12-3-5-12 4-184 58-138 68-116 116-159 174-175 146-103 116-59 197-82 357-129 196-88 233-126zM18192 16281l13-4 28 26 61 39 103 59 116 54 288 118 377 141 202 101 155 131 121 134 156 213 27 47 3 20-11-1-62-87-70-82-82-75-82-61-171-98-132-54-332-86-183-54-248-97-63-29-68-42-39-39-106-255zM18144 16307l11 10 43 144 72 158-15 112-10 264 12 197 12 103 20 94 49 176 60 149 84 149 91 106 5 17-108-73-155-84-57-37-48-42-28-37-21-44-40-104-32-111-36-183-12-129-8-172 1-156 30-241 66-252zM21626 16340l9 14 57 209 22 137 11 117-2 315-27 216-36 150-33 67-89 95-157 117-57 58-1-19 56-90 56-125 43-131 33-131 25-160 9-241-36-327 59-125 46-131zM21453 16666l13 92 8 181-6 192-17 154-28 150-22 84-38 107-63 141-41 68-94 126-72 69-108 86-116 71-101 48-102 40-142 41-184 35-180 18-122 6-314-3-300-27-125-19-128-33-148-49-129-65-102-68-100-88-99-105-65-92-55-94-45-96-57-160-47-214-20-213-4-126 9-187 6-76 8-7 14 1 75 43 183 78 505 157 166 74 124 77 137 120 105 114 77 104 47 80 89 200 20 22 28 13 34-6 34-40 63-177 61-121 46-71 113-127 138-111 157-93 126-57 249-84 302-84 151-62 70-40zM21580 19806l23 21 47 24 83 21 638 13 19-7 8-16-7-508-11-67-16-51-31-33-38-24-72-17-579-14-54 9-7 15-1 111 2 11 9 7 556 13 32 14 13 15 11 47-5 23-11 10-435-5-78 12-70 30-48 52-16 36-16 73 7 102zM21443 19345l-21-62-49-61-71-41-70-20-143-11-662 0-38 15-216 158-617 420-12-13 2-402-23-98-12-23-37-30-52-20-77-10-577-4-14 4-9 13-4 118 5 17 560 6 29 9 22 21 9 63-6 10-19 4-456 2-79 19-68 47-33 53-18 74 6 99 27 64 32 37 64 37 51 10 218 9 624-4 550-374 311-218 6 2 7 13-3 479 6 103 21 7 55 2 539-5 59-9 94-38 34-28 37-53 29-129 0-165zM17414 19841l20 13 139 0 20-5 11-12 0-516 20-7 289-1 15 17-9 514 7 8 19 5 152-4 9-35-6-481 8-21 15-3 230 8 29 14 26 24 14 30 6 49-4 404 16 15 168-6 5-45-4-436-7-68-16-48-54-65-48-25-76-13-979-5-13 28 3 341zM20244 19156l-10-11-23-2-527 3-15 16-1 141 7 9 20 5 272 0 54-6 203-133zM20765 19688l0-241-6-110 9-15 361 4 79 21 42 38 20 67 3 109-17 65-35 41-89 27-333 3zM22210 19580l0 115-15 30-420-7-28-7-32-34-5-44 5-32 38-31 437 0zM18868 19634l5-38 11-19 40-21 429-8 13 11-1 126-4 11-16 7-415-2-27-8-24-19zM19880 19852l12 11 14 2 554 2 13-17 1-137-17-18-344-1-33 14-189 128z",body:"M5205 21480l-28-12-206 35-39-105-22-31-28-17-118-32-140 14-131 46-85 49-79 69-103 116-123 38-70 32-82 69-23 45 9 18 23 1 156-36 9 15-36 66 7 14 17 4 195-52 17-17 54-108 54-85 125-137 78-56 61-27 69-11 55 7 52 46 17 40-1 37-22 10-385 72-24 23-64 97-75 159-17 125 15 68 26 47 50 42 48 14 57 4 61-9 69-27 51-31 68-59 67-80 88-152 62-179 165-67 59-50 15-20zM5782 21682l6-60-22-14-296 1-14-7-2-21 23-113-12-18-143-7-20 3-19 16-71 379 3 35 15 12 123 2 44-12 12-20 15-113 19-23 297-6 24-6zM6326 21869l12-33 59-359-8-30-33-7-434 2-35 17-16 60 17 27 280-4 21 7 3 18-12 36-19 8-267-1-33 12-14 59 12 30 283-5 19 7 3 26-6 28-25 16-286 2-19 14-9 26-7 31 8 23 17 8 459-5zM6490 21455l-45 251 6 29 28 8 94-3 56-21 27 20 111-2 13 14-17 98 10 26 106 5 47-2 20-11 12-27 64-373-6-22-108-8-326 2-66 3zM4868 21659l1 20-27 65-43 81-59 91-64 73-53 38-48 14-38-2-26-18-12-42 14-94 17-49 61-110 36-21zM7093 21458l-6 42 11 21 216-2 23 9-6 13-17 6-165 0-33 13-7 17 3 129 13 33 26 6 166-1 19 12-5 11-16 4-203-2-21 22-2 31 12 22 32 6 184-7 37 41 80 1 31-6 22-29 15-8 191 2 30-11 3-52-21-13-207 3-12-12 14-15 173 0 20-8 11-23-5-158-27-9-175 1-17-14 20-14 216-4 12-33-14-34-217-2-36-23-91-1-57 22-202-1zM7956 21871l12-11 3-17-3-226-13-48 35-129-21-16-87 5-23 27-65 216 5 12 51 16-1 148 8 21 25 8zM6818 21547l-14 81-25 11-116 1-17 16-10 36-11 12 7-81 18-74 26-8 119-4zM8004 21473l-10 44 21 56-24 278 8 16 28 7 72-9 9-14 7-44 18-15 16 13 0 42 9 21 18 6 96-4 21-18 0-55 19-7 13 13 2 52 12 14 86 3 24-9 5-29-32-266 3-17 21-34 0-30-8-19-28-6-101 2-38-40-86-1-26 6-31 34-107 1zM7258 21605l59-8 10 4 4 12-67 10zM7559 21614l-13 10-46 0-17-7 0-11 52-9 19 6zM8140 21553l12 18 0 118-2 18-15 14-9-3-6-17zM8294 21565l12 12 12 127-10 13-14 0-9-21 2-107zM7262 21674l15-8 43 0 14 16-47 8-20-5zM7483 21673l14-7 50 0 14 14-20 10-51 0zM5322 22226l27-26 5-136 48-19 14-30-36-21-127 1-33 8-13 20 3 24 50 12 15 20 1 136 22 14zM5441 22030l-26 41-7 62 10 36 37 44 50 21 43-2 39-13 37-30 22-43 4-52-20-53-21-25-40-22-43-3-47 11zM5763 22225l24-22 7-71 60-100 7-23-13-14-38 3-17 15-29 48-11 5-49-66-23-6-27 8-3 25 65 116 7 75 20 10zM6077 22179l19-39 0-58-21-48-24-23-42-19-48-2-39 13-35 30-22 44-6 62 17 38 34 37 44 17 49-1 33-15zM5555 22163l-37 3-29-25-7-47 22-33 26-10 17 3 29 33 3 43zM6209 22219l17-25 3-136 50-14 10-12 2-18-26-20-155 4-12 11 2 23 15 13 29 5 12 15 0 138 25 20zM6499 22214l7-16-3-23-71-165-25-17-54 6-17 26-58 143-9 35 5 14 42 2 38-39 27-7 33 4 46 45zM6006 22160l-40 5-34-30-5-38 20-34 42-14 31 22 12 45zM6812 22201l0-16-83-188-24-12-31 2-18 11-15 18-63 156-5 29 5 13 41 3 47-39 27-6 31 6 45 43 26-4zM6825 22005l-6 19 3 101 18 65 43 29 41 8 41-6 39-26 18-24 7-37 3-111-10-28-41-7-19 17-5 137-14 22-15 3-22-12-9-18-1-119-7-17-39-9zM7157 22211l17-7 7-14 1-131 10-14 43-9 9-13-1-20-12-14-17-3-157 11-8 14 9 26 45 8 8 11 6 148zM7466 22154l13-45-4-45-19-34-33-30-43-16-65 6-27 14-27 28-17 36-6 52 24 57 28 25 34 17 65-4 43-21zM7557 22001l-9 22 0 165 12 23 23 7 91-3 53-30 12-31-8-36-20-24 23-42-15-43-33-19-47-6-64 5zM7341 22041l36 3 32 46-6 40-32 30-37-6-28-45 1-28zM7778 22034l-18 48 2 38 12 43 37 40 37 15 55-3 44-19 26-27 16-39 2-50-8-36-32-41-34-16-60-2-40 14zM7662 22059l-31 13-11-8 1-18 9-10 16-2 16 11zM8025 22001l-7 17 0 170 7 21 33 8 91-8 42-19 27-25 17-38 1-41-16-46-25-31-22-12-45-9-82 2zM8239 21993l-2 18 65 112 3 64 8 18 18 9 33-8 13-19 5-69 63-102 2-26-29-7-27 6-50 70-47-66-30-10zM7856 22042l35 0 35 36 1 42-26 36-36 7-38-41-3-36zM8108 22165l-16-4-5-20 0-89 12-14 45 12 20 43-11 46-22 18zM7663 22158l-35 7-9-19 5-18 20-7 16 8 7 12z",boshoku:"M10079 21421l0 27 20 15 136 27 154 54 57 38 39 47 19 63-7 75-32 112-55 143-11 56 14 35 38 18 25-3 22-20 487-672 18-38-3-16-17-10-825 5-47 8zM10957 21638l13 22 67 12 252-7 116-17 98-38 44-30 49-72 3-45-24-39-42-24-47-18-142-16-160 11-66 38-53 59-97 130zM12270 21591l-1-17-13-11-268-2-8-18 21-106-8-23-144-5-17 29-54 375 7 10 22 5 121-6 14-14 16-119 12-24 272-3 18-16zM12785 21416l-24-9-257 0-121 2-27 9-11 17-6 48 13 20 246-6 17 9 0 25-7 28-19 9-230-2-25 6-11 17-8 47 2 14 9 6 254 0 9 5 2 14-11 44-14 10-253 3-16 28-4 53 24 9 373-1 31-6 12-23 55-355zM13318 21412l-17-8-423 6-18 30-32 237 22 13 37 0 71-6 24-14 28 16 95-1 9 18-17 87 6 23 24 6 122-5 14-24zM13920 21828l-3-269-23-11-103 1-12-13 14-20 111 1 19-10 5-42-7-17-19-8-55 2-13-52-17-6-82 5-13 12-8 37-157 15-57 22-1-12 70-52 6-14-8-12-71 3-53 33-68 64-7 28 4 14 53 18-54 45-6 33 12 16 70-1 16 10 0 159 12 28 28 4 49-13-2-170 17-17 71-7 13-23-10-66-22-19-47 8-9 38-8 7-46 2-10-10 127-93 15 36 34 9 8 10-21 256-12 20-5-19-6-117-19-14-33 2-16 19 5 149 26 10 49-13 33 14 62-6 11-42 13-143 10-17 21-4 17 6 5 15 0 113-7 17-33 19-9 27 32 16 89 0zM14593 21822l-42-125 0-18 23-40-1-16-11-8-37-1-7-9 5-12 43-6 9-21-2-19-8-11-59-5-11-19 5-11 50 8 20-10-11-74-9-16-64 2-17-26-19-4-46 4-20 32-13 2-21-33-69-1-25 29-36 7-13 14-2 25 22 30 0 28-10 27-10 1-14-20-36 0-11 14-6 30-16 9-28-3-3-11 89-87 6-24-19-7-32 4-41 25-8-8 56-56 7-11-3-13-21-5-50 10-82 92-2 37 35 22-41 51 0 32 17 7 59 4 7 110-7 67 8 17 44 3 25-9 2-181 17-12 46-3 6-29 12-12 192 0 15 7 4 21-171-1-30 9-5 22 5 122-7 29-8-10-7-121-20-14-27 8-6 17 0 132 8 22 22 6 33-10 41 7 146-4 64-14 57 18 49-1zM13148 21506l-11 73-7 12-113 5-16 14-16 44-4-20 8-75 16-55 126-6zM14309 21533l-10-13 0-34 10-14 12 0 8 20-1 27-6 11zM14412 21528l-13 2-7-13 4-38 19 20zM10620 22107l30 21 127 0 180-27 135-36 153-70 87-54 77-81 13-25 2-36-13-23-36-21-46-15-110-15-221-2-101 18-55 41-131 159-86 125zM13441 21664l-55-7-19 15-21 133 3 22 12 13 53 1 23-19 9-137zM14027 21654l-26 3-19 27-14 126 6 17 11 9 49-3 15-15 1-145-7-12zM14438 21733l-6-11 0-48 1-37 6-1 18 66zM14295 21674l18-10 33-1 14 3 6 11-14 21-36 1-16-6zM14295 21766l6-13 23-7 32 4 9 12-9 14-31 5-23-3zM12073 22128l15-5 11-17 0-108 44-20 7-21-11-15-14-1-100 0-33 8-6 13 2 17 47 21 8 114 7 11zM12334 22063l3-37-19-52-26-27-29-12-38 1-32 10-27 29-22 45-1 29 13 35 26 25 28 14 69-4 34-22zM12416 22125l27-12 6-60 54-103-16-9-24 1-45 52-38-50-39-1-7 20 50 83 8 68zM12847 21958l-19-19-114 2-21 5-18 24-41-28-29-10-24 4-54 27-22 36-6 52 15 38 32 28 36 10 37-3 36-18 29-37 7-22-3-60 35-1 15 16-1 104 14 14 23 0 20-17 2-111 40-14zM12205 22008l30-24 27 8 20 34-6 29-19 18-36-3-17-25zM13015 22107l-10-40-49-113-26-17-25 1-19 10-63 156 12 18 22 1 16-9 20-27 29-5 21 4 32 38 28-2zM13095 22112l18 9 91-4 35-14 14-20 6-25-15-39 10-38-5-20-19-16-28-6-82 1-23 7-7 24zM13458 22051l1-43-11-32-19-26-40-16-32-2-44 18-25 28-12 33 0 34 11 35 20 23 34 16 64-3 33-23zM12631 22050l-23 23-31-1-20-24 2-39 24-23 29 2 20 25zM13487 21952l-10 35 8 31 32 19 51 13 15 16-15 12-20 1-57-22-16 20 7 22 19 15 27 5 63-5 30-16 11-42-9-24-20-14-71-20-10-12 12-11 18-1 39 19 21 0 12-13-11-24-18-16-40-8-38 6zM13653 22110l20 8 21-8 9-20 1-35 11-13 13-1 24 4 9 10-3 42 5 15 17 6 23-9 8-24-5-145-21-7-22 10-7 12 1 36-29 12-25-12-3-44-8-12-39 9-6 25 0 130zM13204 21992l-6 11-29 4-14 0-10-10 5-16 11-6 27 2zM13832 21999l-1 37 12 44 43 33 49 4 37-11 24-21 16-40 2-42-11-27-18-26-35-14-44-3-38 13-23 21zM14199 22109l0-23-57-76 4-12 47-42-1-20-17-5-26 5-54 53-9-6 1-35-6-10-20-4-20 7-5 18 0 124 8 30 37-1 9-18-1-38 14-8 46 60 32 10zM13346 21984l35-2 23 21 6 35-21 31-35 4-22-23-3-35zM14376 21939l-23-8-24 9-5 14 3 102-11 15-23 6-13-6-8-19-2-106-14-11-30 3-9 27 1 90 22 50 30 11 49-1 45-19 16-40 2-95zM13960 22002l0 43-21 25-34 0-23-28 0-34 19-25 31-5zM13208 22061l-6 12-40 5-14-4-4-18 12-12 21-1 25 4z",accenture:"M19012 21327l-6-16-14-12-388-156-37 1-8 23 6 50-5 39 6 15 244 94-20 16-117 37-100 44-9 23 3 101 10 9 19-1 406-167 12-22zM18959 22289l17-17-1-93-21-10-55 2-15-12-10-19-5-232 14-20 56 2 28-12 2-83-18-20-65 0-16-8 1-132-5-10-13-4-112 48-23 16-4 81-44 11-15 18 3 71 17 20 33 0 13 18 0 265 6 38 17 33 28 28 56 24 67 4zM16486 22290l6-28-7-342-8-40-22-42-42-38-41-18-45-11-72-1-66 8-67 28-45 47-34 70 3 18 11 7 120-2 49-57 44-7 29 6 15 12 14 20 8 33-2 15-17 10-97 3-79 17-42 20-23 21-33 43-13 42 8 86 27 44 24 21 71 30 57 2 50-10 67-41 9 27 13 12 110 1zM16581 22186l50 59 30 24 88 31 112-3 69-25 39-28 46-75 12-44-2-25-19-7-103 3-13 10-14 38-25 26-38 14-40-3-35-26-19-36-8-44-1-83 7-42 16-29 20-21 38-14 24 1 30 13 17 19 13 35 18 10 124-1 8-19-5-27-22-54-56-59-71-30-56-7-64 4-63 17-36 21-33 28-34 49-30 91-3 65 7 65zM17517 21855l-54-54-52-25-54-10-98 6-57 18-45 28-51 66-29 99 4 131 37 92 40 44 36 23 103 29 119-12 74-49 53-83 8-34-5-25-17-7-110 4-25 51-21 21-30 15-40 1-35-20-26-39-11-119 10-55 17-34 16-17 37-16 49 11 19 17 22 43 16 11 120-4 8-9 1-18-10-44zM18023 21831l-38-32-35-17-50-16-47-3-84 9-63 26-33 26-48 68-15 36-11 64 3 119 15 52 32 51 63 57 62 22 47 6 128-14 86-56 27-39 14-37 4-17-11-13-118 3-49 49-30 11-33 0-33-9-20-15-31-56-4-23 3-12 14-3 281 4 29-10 3-40-9-95-18-50zM18157 22283l18 7 105 2 27-9 4-26-4-312 29-45 40-16 54 12 13 14 11 28 2 343 26 10 98 5 28-9 6-23-6-331-9-71-28-47-33-31-62-22-100 12-44 28-20 23-9-5 0-33-12-13-110-2-26 7-11 28 10 157-4 304zM19595 22287l121 7 26-10 0-298 10-22 31-27 105-32 1-109-9-27-31-2-43 15-34 22-26 32-10-5-1-45-13-12-112-1-25 13-5 26 8 174-3 279zM20307 21801l-36-19-53-13-105 0-82 28-61 60-33 65-15 66 3 109 19 72 38 60 25 25 86 40 66 10 89-8 54-19 39-25 45-54 20-47-3-18-15-9-113 4-47 49-60 13-28-5-23-15-17-23-20-48-2-16 17-11 287 4 21-8 5-49-17-110-23-47zM19489 21777l-120-3-27 10-5 26 8 307-38 52-43 13-40-12-16-14-9-26-6-344-21-13-110 1-18 9-7 27 2 273 7 94 24 60 47 46 55 17 80-2 52-23 33-34 11 5 4 35 14 9 128-1 8-34-6-463zM17756 21966l-1-22 27-47 48-24 42 2 28 16 21 26 11 31-4 15-10 5zM20078 21964l1-20 22-42 21-21 28-6 62 9 32 34 12 32 0 16-19 8-139-2zM16339 22091l-7 54-36 40-67 9-39-31-4-42 35-34 94-9z",nec:"M5191 23763l-9 38 1 493 13 32 33 9 61-5 24-25-6-321 2-20 10-8 283 312 53 42 49 13 179-1 29-11 8-28-5-503-10-26-85-10-19 4-10 17 9 345-9 26-284-308-68-60-64-17-156-1zM6000 23750l-9 42 9 405 16 51 36 42 83 28 225 6 275-10 41-18 2-64-27-23-294 5-74-11-32-35-8-82 6-26 17-5 319-3 40-12 9-29-3-35-24-19-355 4-10-13-1-93 12-15 21-5 379-5 16-18 4-21-11-49-29-9-614 9zM7431 24294l8-25-2-50-21-22-209 17-83-6-82-27-66-74-19-100 17-92 28-42 34-29 43-19 93-18 236 9 17-18 2-32-4-32-15-16-267-8-204 25-87 25-46 24-65 69-40 123 8 119 33 96 63 65 79 34 192 32 301-8 32-5zM3960 24624l-5 50 109 270 31 35 31-3 15-22-2-28-82-182-57-114-20-13zM4171 24743l-5 61 6 82 32 43 39 19 65-6 31-22 31-40 25 51 29 4 16-21 7-94 9-15 29-10 20 13 2 58 13 33 25 29 32 12 34-3 54-23 20 13 25-3 17-21 4-83 17-28 21 18 3 93 22 25 22-4 23-24 58 32 57-5 36-31-4-27-78-5 68-17 34-28 34 34-24 21-3 21 30 35 69-4 26-16 18-30-11-53-60-41 52-11 5-18-14-19-43-9-45 9-42 51-45-53-58-6-31 18-35 43-32-46-62-19-21-48-22-12-27 24-12 70-57-24-35 4-43 19-60-21-57 9-24 23-37-73-66-29-65 15-25 26zM4277 24880l-26-8-15-30-3-61 26-43 29 3 18 40-5 70zM5256 24916l10-27-20-35-5-33 21-76-27-51-26-15-20 20-13 46 12 133 23 43zM4574 24813l26-15 56-3 11 30-2 46-83-1-11-24zM5656 24916l18-22-23-46-5-47 23-63-31-60-25-6-27 61 10 150 23 29zM5732 24910l13-9 6-20-3-122-18-38 18-47-8-16-27-3-13 27 11 43-10 30-3 123 6 25zM5565 24894l-6-115-27-52-47-6-56 16-57-12-55 7-19 16-9 125 10 36 18 5 25-17 11-111 64-20 84 13-6 14-62 18-16 21-4 45 23 31 20 13 41 0 46-10zM5920 24903l10-28-2-97-19-38-42-22-76 8-14 32 2 136 23 13 18-9 8-103 9-17 19-7 19 28 3 94 15 15zM6068 24964l23-26 7-31-3-169-26-18-86 0-24 24-11 30 0 73 24 57-18 29 3 17 47 29zM6445 24648l-15 45 4 190 16 17 64 7 51-17 24-38 5-29-13-81-19-25-68-14-22-57zM6333 24894l10-65-11-88-43-30-53 2-22 11-10 19 7 18 69 8-13 13-42 3-26 23-10 47 11 32 38 24zM6013 24772l16 1 14 22-4 36-16 17-18-6-10-27 6-32zM6768 24894l25-12 10-46-2-85-11-46 8-49-7-14-18-4-22 19 13 47-14 33-4 85 2 47zM7006 24639l-13 31 5 199 23 18 23-12 6-101 21-20 23 28 5 91 17 16 21-1 15-20 1-20-17-123-30-23-53-6-16-52zM6626 24895l19-3 11-13 8-101 59-30 6-21-11-15-75 0-32 17-4 140zM6513 24847l-23-12-3-31 4-29 20-15 20 8 10 28-7 30zM6852 24711l-23 29-8 41-1 50 25 58-15 28 1 21 44 31 52-10 34-31 17-42-6-156-15-19-18-4-55-4zM7200 24651l-19 20-13 46 12 127 22 42 37 6 23-18 0-16-25-39-3-33 24-73-33-55zM6906 24833l-23 0-12-21 1-34 15-19 16 0 13 21 3 23zM7571 24723l-25-27-78 3-20 17-14 41-44-55-62-3-31 21-19 28-3 80 8 27 26 30 29 11 41-1 36-24 0-54 19-31 12 91 32 15 22-25 6-99 13-12 40-10zM8203 24705l-23-21-87 4-19 19-5 57-23-50-61-32-68 31-44-20-17 9-33 49-23-45-20-12-24 9-24 48-47-54-24 3-9 27 32 120 28 39 34-4 32-60 32 56 34 0 17-20 27-76 28 82 30 22 31 5 38-8 44-36 30 33 24-1 16-29 6-90 59-26zM8454 24866l8-62-2-143-10-42-33-3-31 54-72 34-19 44 0 61-8 15-13-24-5-163-24-20-26 15-10 85 5 119 15 32 38 17 48-19 48 21 64-7zM7972 24750l18-1 15 31-5 30-16 18-27-32 4-32zM8381 24813l-17 0-10-26 3-32 11-10 17-1 12 24-4 33z"};var title="M8943 -2717l100 16 139 4 539 0 158-13 27-20 24-53 59-294 11-116-19-26-37 2-41 37-101 191-79 66-67 14-325 11-44-7-9-12 2-18 37-51 240-235 234-269 105-146 71-154 1-116-14-113-25-79-63-98-105-81-42-20-142-35-226-4-39 18-36 3-44 43-58 27-14 26-40 26-86 89-41 114-9 98 21 83 26 38 30 17 140-5 46-39 29-68 7-133 23-101 48-58 91-53 128 8 113 47 45 57 28 77 10 64-11 84-67 147-124 194-139 162-115 106-28 41-140 121-150 169-66 117-4 48zM5866 111l74-4 67-30 25-24 11-35 33-916 69-600 68-751 36-869-9-283-12-63-15-22-97-20-145 15-46 41-23 63 40 679-4 517-23 283-151 1182-36 366-16 303 12 66 28 57 73 38zM7980 -3567l-108 11-74 18-55-2-47 16-502 75-53 26-15 22 1 37 30 15 362 4 79 16 38 38 2 78-39 235-4 77-46 198-26 362 20 243 62 368 17 187-2 320-18 313-25 194-57 294-31 93-70 105-59 47-74 20-268 35-60 24-28 39 11 55 86 37 195 1 554-72 254 7 243 37 64 0 97-17 32-56-14-31-60-44-55-17-65-1-213-40-43-21-77-72-33-91-8-146 42-762-15-165-110-613-18-300 13-205 40-246 178-620 1-81zM1934 -44l2-29-47-36-47-86-17-138 31-1020-4-239-19-96-55-145-71-107-64-67-37-29-116-59-111-29-158-7-155 33-341 130-90 16-32-13-42-42-76-182-19-17-35-7-69 23-133 69-111 72-100 85-18 39 7 31 25 12 37-10 50 3 47 27 35 41 30 113 5 97-55 1247-16 91-31 85-40 59-79 63 5 19 86 28 176 26 223-11 103-23 35-24-5-19-44-32-34-50-24-84-12-97 40-1113 14-96 30-76 31-47 51-55 107-78 146-63 103-22 72-4 95 11 115 33 100 67 36 40 30 55 31 115-41 1191-21 115-31 75-39 57-66 50-6 18 80 39 173 21 260-12zM4827 -2170l-39-27-81-2-71 34-62 62-105 293-24 95-177 453-81 171-108 193-200 303-133 159-172 154-129 85-134 39-102-6-47-37-28-38-18-73 16-157 51-197 71-193 149-337 157-317 48-128 32-132-6-156-36-111-77-91-80-50-123-21-97 22-114 68-158 142-124 149-98 163-3 79 17 20 22 6 23-7 51-55 237-305 112-90 41-14 82 4 48 57 7 53-14 106-50 143-313 686-86 215-75 235-20 126-1 107 22 103 60 102 89 78 94 43 111 17 148-13 118-38 125-68 281-223 43-20 25 8 18 21 33 81 76 125 74 65 110 45 110-3 71-25 81-44 113-100 106-125 123-207 36-118-13-38-25-4-32 19-221 312-75 79-73 42-82 8-58-28-30-65 0-68 31-134 59-182 257-716 215-641 15-112z";var hash="M6310 -2522l-66 26-7 44 28 24 135 46 28 44 15 67 20 334-12 83 19 439-9 240 22 229-11 167 23 188-12 73 1 261-22 102-51 62-116 29-16 34 24 17 209 9 436-7 28-14-6-24-99-46-46-49-34-69-13-93-6-887-28-950 15-104-7-256-15-26-38-12zM7319 -2514l-33 17-11 29 164 98 44 208-6 172 21 438-13 84 12 334-10 250 20 146-12 84 17 209-5 208-25 109-24 39-115 30-12 28 68 27 188 2 362-21 23-15-55-31-95-123-27-188-6-1023-16-459 14-635-24-27-72-15-198 1zM8386 -21l88 19 542-17 832 13 49-11 28-24 25-246 50-250-9-28-36-20-40 12-34 102-90 127-65 39-94 31-115 12-261-17-407 20-250-4-37-6-15-25 1-72 32-83 43-72 134-158 432-344 437-270 175-157 111-148 47-129 13-93-13-199-33-122-50-95-88-92-86-72-119-69-222-45-303 10-187 24-177 69-164 137-89 119-43 153-6 125 22 66 36 36 61 24 139-16 52-63 22-82-1-139 22-98 76-135 76-77 73-42 133-31 153-3 118 40 154 129 105 187 13 185-33 174-120 183-233 200-51 64-64 39-208 176-299 326-47 97-75 92-30 84-76 132-45 205-1 62zM362 -3l52-8 25-48 71-693 29-52 109-24 209 8 104 56-4 173-53 479 24 101 54 20 44-19 17-47 63-552 40-186 65-32 147 14 227-11 45-35-10-56-69-46-326 8-33-18-22-52 34-442 28-110 73-31 317-2 31-13 18-42-16-49-59-23-259-4-56-30-24-103 57-375 10-167-16-38-45-28-57 2-39 63-36 354-26 115 9 94-30 97-290 24-98 0-35-18-22-97 67-532-26-69-84-35-33 23-15 38-57 533-25 123-27 15-167 24-204-1-36 25 8 56 25 28 302 32 51 25 23 39-33 222-6 203-27 118-28 24-80 23-162-7-70 14-26 15-9 28 9 39 37 25 133-9 107 22 64 42-6 208-32 146-18 250 17 103zM4178 -1732l6 51 130 102 38 96-10 89 39 272-1 386 22 386 26 87 85 124 105 94 83 43 173 41 98 2 131-34 137-61 78-46 58-68 111-68 24 130 53 104 280 6 155-21-3-25-148-114-51-160-2-480-21-282 14-490-16-154-16-34-58-18-229 7-179 42 13 42 67 27 58 47 37 80 3 215 20 88-1 667-25 93-50 94-15 80-59 95-158 93-150 22-104-15-46-21-134-128-30-52-21-83-36-645 3-712-36-27-55-8-344 18zM4005 -16l5-22-15-15-89-18-39-23-80-118-20-133-20-903-35-173-32-74-59-98-96-105-185-74-240-6-133 35-143 75-85 79-39 58-58 38-27-42-20-157-32-42-131-19-255 26-38 15 1 32 98 60 67 111 40 441 14 830-40 115-92 84 147 25 298 10 115-11 43-19-24-33-93-53-66-111-21-616-16-104 15-250 48-150 138-218 122-83 188-23 140 42 84 74 69 130 46 194 29 741-12 292-56 118-96 39-5 23 33 17 540 13zM580 -970l-23-53-4-177 58-375 37-24 84-12 177 3 118 39 19 30-8 249-24 249-24 68-24 17-130 10-167-5z";var staff=["Aisu Hiroaki, Akasaka Yoshinori, Azuma Hirotoshi, Azuma Miharu, Abe Keita,","Abe Shinya,  Araki Yuka, Ishikawa Tatsuki, Ishikawa Yohei, Ishida Tomokazu,","Ishihara Masayuki,  Ito Shinjiro,  Inada Fumiya, Imamura Tsuyoshi, Irie Naoyuki,","Iwakura Ai, Iwamoto Saki, Ueda Takatomo, Uematsu Hiromichi, Uchiyama Taishi,","Oki Ayako, Otake Miku, Ohnishi Masanao, Oono Tomokazu, Oka Shion,","Okabe Katuya, Ogihara Masayuki, Ozaki Shinichi, Ozaki Nobunari, Oda Yosuke,","Ochiai Hiromi,  Ono Shintaro, Oho Kousuke, Kageyama Hiroaki, Kajikawa Syunki,","Kato Saki, Kanada Mitsuhiro, Kaneda Shuichi, Kitabayashi Koji, Kitami Soukou,","Kihara Haruki, Kimura Masataka, Kuramoto Masaru, Konishi Yuka, Kondo Tatsuki,","Saito Yoshihito, Sakai Kosuke, Sakagawa Takuma, Sasajima Yasuaki, Sasamura Yoshihiro,","Sato Masaki, Satouchi Takahiro, Sawai Toshihiro, Shibata Mako, Shimizu Chiaki,","Suzuki Yuki, Suzuki Kenji, Suzuki Kenta, Suzuki Shono, Suzuki Miku, Taichi Naoki,","Takagi Nagomi, Takasawa Seiya, Takahashi Risa, Takeuchi Atsushi, Takemura Masahiko,","Tani Naoki, Tahara Yushi, Chou Uchin, Tsuchiya Chika, Tsuchiya Teruhiko, Tsuboi Yuya,","Terasaki Shingo, Toyoda Keisuke, Toyonaga Yuichi, Nagasaki Tomohiro, Nakano Yuta,","Nakahara Yoshihito, Nakamura Soichiro, Nanami Shinji, Nishi Hideo,","Nishikawa Masato, Nishida Takeshi, Nishimoto Natsuki, Nemoto Haruka,","Noda Manabu, Nomura Munemiti, Hagiwara Go, Hashiguchi Satoshi,","Hashida Kazuhiro, Hashimoto Yuki, Hamada Yuuichi, Hayashi Tatsuo,","Hayashi Tomonari, Hara Takuma, Haruta Noriyasu, Hidesaka Komaki, Hirai Masashi,","Hirase Miki, Torahiko,  Fukao Koichi,  Fujiki Kazutaka,  Funatsu Takeshi,","Heguri Tatsushi, Hosoi Sunataro, Maeda Ikuhiro,  Makanae Kantaro,","Makabe Shigetaka, Matuyama Syuta, Miura Yasuhiko, Mizobe Akira,","Minamida Ikuko, Miyata Hideyuki, Miyano Manabu, Miyoshi Ryota, Murai Daiki,","Murakami Yuko, Morimoto Hiroshi, Morimoto Yu, Yaguchi Atsumi,","Yamauchi Hirotoshi, Yamashita Ryoma, Yamada Takuya, Yamada Mai,","Yamamoto Ibuki,  Yoshioka Naoki, Yoshizaki Wataru, Yoshida Keisuke,","Yoshitomi Satoshi,  Yoneda Shoko, Wada Sayaka"];var WALL=[2.42,2.78];var STAFF=[.91,1.82];var TAG=[.297,.21];var rough=seed=>()=>{seed=Math.imul(seed^seed>>>15,seed|1);seed^=seed+Math.imul(seed^seed>>>7,seed|61);return((seed^seed>>>14)>>>0)/4294967296};var TIMES='"Times New Roman",Times,"Liberation Serif",Tinos,serif';var MINCHO='"MS Mincho","ＭＳ 明朝","Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Noto Serif CJK JP",serif';var TYPE='"MS Mincho","ＭＳ 明朝","Courier New","Liberation Mono",Courier,monospace';var white="#f1f0ee";function wall(g){const[W,H2]=WALL,Y=y=>H2-y;g.fillStyle="#57565a";g.fillRect(0,0,W,H2);const r=rough(97);for(let i=0;i<900;i++){g.fillStyle=r()<.5?"rgba(255,255,255,.012)":"rgba(0,0,0,.016)";g.fillRect(r()*W,r()*H2,.05+r()*.3,.002+r()*.003)}g.fillStyle="rgba(205,205,208,.35)";g.fillRect(0,Y(1.383),W,.003);outline(g,title,1.103,Y(2.386),.252,white);g.fillStyle=white;g.fillRect(.208,Y(2.318),2.025,.009);g.save();g.scale(1e-4,1e-4);for(const d of Object.values(marks))g.fill(new Path2D(d),"evenodd");g.restore();g.textAlign="center";g.textBaseline="alphabetic";cells(g,"パビリオン協賛・移設パートナー募集中",.88,Y(.175),.0403,.0403,`600 100px ${MINCHO}`);cells(g,"We are accepting applications for sponsorship and relocation of the null² pavilion.",.396,Y(.115),.0205,.041,`700 100px ${TYPE}`);const q=g.createLinearGradient(2.078,0,2.178,0);q.addColorStop(0,"#c9c8c6");q.addColorStop(.5,"#bdbcba");q.addColorStop(1,"#cfcecc");g.fillStyle=q;g.fillRect(2.078,Y(.254),.098,.098)}function outline(g,d,x,y,w,color){g.save();g.translate(x,y);g.scale(w/1e4,w/1e4);g.fillStyle=color;g.fill(new Path2D(d),"evenodd");g.restore()}function cells(g,text,x,y,step,em,font){g.font=font;[...text].forEach((c,i)=>{if(c===" ")return;const m=g.measureText(c).width||1,s=em/100;g.save();g.translate(x+(i+.5)*step,y);g.scale(Math.min(s,step*1.04/m),s);g.fillText(c,0,0);g.restore()})}var widths=[31.86,31.5,32.79,33.32,29.26,32.63,33.69,32.72,33.76,36.38,32.82,34.23,35.9,35.83,34.97,28.11,29.66,28.02,28.3,34.48,29.76,27.57,27.88,33.23,27.32,28.43,28.83,19.72];function board(g){const[W,H2]=STAFF,em=.0227,put=(text,x,y,size,wide,align="center")=>{g.save();g.font=`400 100px ${TIMES}`;g.textAlign=align;g.textBaseline="alphabetic";const m=g.measureText(text).width||1;g.translate(x,y);g.scale(wide/m,size/100);g.fillText(text,0,0);g.restore()};g.fillStyle="#4a4847";g.fillRect(0,0,W,H2);g.fillStyle="#e6e2dc";const top=4.1*em,mid=W/2+.004;outline(g,title,mid-.0895,top,.0804,"#e6e2dc");put("Staff",mid+.0105,top,1.8*em,3.46*em,"left");g.fillRect(.031,top+1.4*em-.0012,.848,.0024);put("Ochiai Yoichi",mid,top+5.67*em,em,5.5*em);staff.forEach((row,i)=>put(row,mid,top+(8.53+1.8*i)*em,em,widths[i]*em))}function tag(g){const[W,H2]=TAG;g.fillStyle="#17151d";g.fillRect(0,0,W,H2);outline(g,hash,W/2-.118,H2*.63,.236,"#8f8de0")}var KEY=[ROOMKEY.v[1]-ROOMKEY.v[0],ROOMKEY.high];var FIRE=[.117,.112];function key(g){const[W,H2]=KEY,x=W/2;g.fillStyle="#4b4b4d";g.fillRect(0,0,W,H2);g.fillStyle="#0c0c0d";g.fillRect(0,0,.007,H2);g.fillRect(W-.012,0,.012,H2);g.fillRect(0,0,W,.008);g.fillStyle="#ffffff";g.textAlign="center";g.textBaseline="alphabetic";g.save();g.font=`700 100px "Noto Serif JP","Noto Serif CJK JP","Source Serif 4","Hiragino Mincho ProN","Yu Mincho",Georgia,serif`;g.translate(x,.622);g.scale(.186/(g.measureText("Staff Only").width||1),.043/100);g.fillText("Staff Only",0,0);g.restore();cells(g,"機材室",x-.0765,.669,.051,.036,`700 100px "Noto Serif JP","Noto Serif CJK JP","Hiragino Mincho ProN","Yu Mincho",serif`)}function care(g){const[W,H2]=CARE.size;g.fillStyle="#0d0c0b";g.fillRect(0,0,W,H2);g.save();g.scale(W/245,H2/300);g.strokeStyle="#a9a69f";g.lineWidth=7;g.lineCap="butt";g.lineJoin="round";for(const s of[-1,1]){const X=122.5+s*108;g.beginPath();g.moveTo(X-s*12,34);g.quadraticCurveTo(X,34,X,46);g.lineTo(X,268);g.quadraticCurveTo(X,282,X-s*13,282);g.stroke()}g.strokeStyle=g.fillStyle="#e3e0d8";g.lineWidth=4.6;const line=(d,k)=>{if(k)g.lineWidth=k;g.stroke(new Path2D(d))};line("M43 160V103Q43 84 60 82H88Q105 84 105 103V160Z");line("M63 80V66H85V80");line("M66 64V55H82V64",4);line("M80 56H98Q112 58 128 72",4);g.fillRect(69,100,10,32);g.fillRect(58,111,32,10);line("M138 92Q146 82 160 84L206 90M150 98L204 102M122 118L150 98M120 130L158 108M122 142L166 118M128 153L172 128M140 160L178 138M140 160Q176 156 188 134Q196 122 220 120M206 90Q214 94 204 102",4);g.textAlign="center";g.textBaseline="alphabetic";const say=(t,y,h,w,font)=>{g.save();g.font=font;g.translate(122.5,y);g.scale(w/(g.measureText(t).width||1),h/100);g.fillText(t,0,0);g.restore()};const JP='"Hiragino Kaku Gothic ProN","Noto Sans JP","Noto Sans CJK JP","Yu Gothic",sans-serif';say("アルコール消毒に",207,23,192,`700 100px ${JP}`);say("ご協力ください",236,23,166,`700 100px ${JP}`);say("SANITIZE HANDS HERE",263,17,196,'500 100px "Helvetica Neue",Arial,"Liberation Sans",sans-serif');g.restore()}function fire(g){const[W,H2]=FIRE;g.fillStyle="#c8281e";g.fillRect(0,0,W,H2);g.save();g.scale(W/100,H2/100);g.fillStyle="#efe9e2";g.fill(new Path2D("M40 84V44Q40 33 51 33Q62 33 62 44V84Z"));g.fillRect(47,24,8,10);g.fillRect(42,20,22,5);g.strokeStyle="#efe9e2";g.lineWidth=4;g.stroke(new Path2D("M46 24Q32 26 32 40V56"));g.restore()}function sheet([W,H2],draw,scale,reach){const map=new T5.Texture,at=new T5.Vector3,box2=new T5.Box3;map.colorSpace=T5.NoColorSpace;map.minFilter=T5.LinearMipmapLinearFilter;map.anisotropy=8;let state=-1;function watch(mesh){mesh.geometry.computeBoundingBox();box2.copy(mesh.geometry.boundingBox);mesh.onBeforeRender=(_r,_s,camera)=>{const d=box2.distanceToPoint(mesh.worldToLocal(at.setFromMatrixPosition(camera.matrixWorld)));const next=d<reach[0]*(state===2?1.25:1)?2:d<reach[1]*(state>=1?1.2:1)?1:0;if(next===state)return;if(state>=0)map.dispose();const k=scale[next],c=document.createElement("canvas");c.width=Math.round(W*k);c.height=Math.round(H2*k);const g=pen(c.getContext("2d",{alpha:false}),inside_type_default);g.scale(c.width/W,c.height/H2);draw(g);map.image=c;map.needsUpdate=true;state=next}}return{map,watch}}function prints(mobile){const pages=[sheet(WALL,wall,mobile?[90,240,620]:[120,480,1e3],[2.6,8]),sheet(STAFF,board,mobile?[120,360,1100]:[160,600,1800],[2.2,6]),sheet(TAG,tag,mobile?[200,400,900]:[300,700,1600],[1.6,5]),sheet(WALL,wall,mobile?[90,240,620]:[120,480,1e3],[2.6,8]),sheet(KEY,key,mobile?[60,240,700]:[90,480,1400],[1.6,5]),sheet(CARE.size,care,mobile?[240,700,1500]:[300,1100,2600],[1.4,4]),sheet(FIRE,fire,mobile?[240,500,900]:[300,700,1400],[1.4,4])];const E=-14.09+.004,s=-13.09+.006,m=-1.76,n2=-2-.004,c=-12.34,y=1.56,W=-.53;const at=[[[-1.92,0,E],[.5,0,E],[.5,2.78,E],[-1.92,2.78,E],{c:[1,1,1],k:6,z:2}],[[s,.65,m+.455],[s,.65,m-.455],[s,2.47,m-.455],[s,2.47,m+.455],{c:[1,1,1],k:6,z:1,e:.02}],[[n2,y-.105,c-.1485],[n2,y-.105,c+.1485],[n2,y+.105,c+.1485],[n2,y+.105,c-.1485],{c:[1,1,1],k:6,z:0,e:.28}],[[LOGO[0],0,W],[LOGO[1],0,W],[LOGO[1],2.78,W],[LOGO[0],2.78,W],{c:[1,1,1],k:6,z:1}],[[ROOMKEY.u,0,ROOMKEY.v[0]],[ROOMKEY.u,0,ROOMKEY.v[1]],[ROOMKEY.u,KEY[1],ROOMKEY.v[1]],[ROOMKEY.u,KEY[1],ROOMKEY.v[0]],{c:[1,1,1],k:6,z:1}],[[CARE.u-.105,CARE.y,CARE.v],[CARE.u+.105,CARE.y,CARE.v],[CARE.u+.105,CARE.y+.297,CARE.v],[CARE.u-.105,CARE.y+.297,CARE.v],{c:[1,1,1],k:6,z:1,e:.03}],[[s,.56,-.7],[s,.56,-.817],[s,.672,-.817],[s,.672,-.7],{c:[1,1,1],k:6,z:1,e:.05}]];pages.forEach((p,i)=>{const b=builder();b.quad(...at[i]);const uv=(p.geometry=b.geometry()).attributes.uv;[[0,0],[1,0],[1,1],[0,1]].forEach(([u,v],k)=>uv.setXY(k,u,v))});return{pages,dispose(){for(const p of pages)p.map.dispose()}}}import*as T6 from"./lib/three.module.min.js";var COLOR={ceil:`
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
}`;var CYCLE=581;var LIST=[[0,0],[103,1],[118,2],[178,3],[222,4],[252,2],[313,5],[328,6],[356,7],[372,8],[386,9],[402,10],[416,11],[432,2],[447,12],[462,13],[477,14],[492,15],[507,16],[522,17],[537,18],[549,1],[566,19]];var FADE=3.2;function moment(seconds){const t=(seconds%CYCLE+CYCLE)%CYCLE;let i=LIST.length-1;while(LIST[i][0]>t)i--;const end=(LIST[i+1]||[CYCLE])[0],next=(LIST[i+1]||LIST[0])[1];const mix=Math.max(0,1-(end-t)/FADE),act=LIST[i][1];const ease=(a,b,x)=>{const k=Math.min(1,Math.max(0,(x-a)/(b-a)));return k*k*(3-2*k)};return{t,act,next,mix,move:ease(4,26,t)*(1-ease(522,546,t))}}function screens(renderer,mobile){const type=renderer.extensions.has("EXT_color_buffer_float")||renderer.extensions.has("EXT_color_buffer_half_float")?T6.HalfFloatType:T6.UnsignedByteType;const k=mobile?.5:1;const spec={floor:[1408*k,1408*k,`(st-.5)*${(LAMP.floor*2).toFixed(4)}`],ceil:[1408*k,1408*k,`(st-.5)*${(LAMP.ceil*2).toFixed(4)}`],slab:[mobile?448:896,mobile?512:1024,`vec2((st.x-.5)*${SLAB.wide.toFixed(4)},st.y*${(SLAB.high-SLAB.low).toFixed(4)})`],side:[mobile?1536:3072,mobile?144:288,`vec2(st.x*25.09,st.y*2.25)`]};const scene=new T6.Scene,camera=new T6.Camera,plane=new T6.Mesh(new T6.PlaneGeometry(2,2));plane.frustumCulled=false;scene.add(plane);const common={t:{value:0},act:{value:0},next:{value:0},mixing:{value:0}},parts={};for(const[name,[w,h,area]]of Object.entries(spec)){const target=new T6.WebGLRenderTarget(w,h,{type,depthBuffer:false,generateMipmaps:true,minFilter:T6.LinearMipmapLinearFilter,magFilter:T6.LinearFilter,anisotropy:mobile?4:8});target.texture.name="null²　"+name;parts[name]={target,last:-9,key:"",material:new T6.ShaderMaterial({defines:{AREA:area,[name.toUpperCase()]:1},uniforms:common,depthTest:false,depthWrite:false,vertexShader:"varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}",fragmentShader:NOISE2+COLOR[name]+SHOW})}}const order=["floor","ceil","slab","side"];let turn=0;function draw(seconds,budget,rate){const m=moment(seconds),still=m.act===1&&m.mix===0;if((m.act===0||m.act===19)&&m.mix===0)rate=Math.max(rate,.12);common.act.value=m.act;common.next.value=m.next;common.mixing.value=m.mix;common.t.value=m.t;const key2=still?"白":"動";const due=[];for(let i=0;i<4;i++){const q=parts[order[(turn+i)%4]];if(q.key!==key2||!still&&Math.abs(seconds-q.last)>=rate)due.push(q)}if(!due.length)return m;const before=renderer.getRenderTarget();try{for(const q of due.slice(0,due.some(q2=>q2.last<-1)?4:budget)){plane.material=q.material;renderer.setRenderTarget(q.target);renderer.render(scene,camera);q.last=seconds;q.key=key2;turn++}}finally{renderer.setRenderTarget(before)}return m}const first=plane.material;return{draw,textures:Object.fromEntries(order.map(n2=>[n2,parts[n2].target.texture])),dispose(){first.dispose();plane.geometry.dispose();for(const n2 of order){parts[n2].target.dispose();parts[n2].material.dispose()}}}}function installHall({meshes,light,renderer,mobile}){const show=screens(renderer,mobile),paper=prints(mobile),arm=armPose();const own=light?.uniforms||{},value=(k,v)=>own[k]||{value:v};const slab=new T7.Matrix4,slabPose=new T7.Vector4(1,0,0,0);const shared={captureFloor:value("captureFloor",-100),night:value("night",0),after:value("after",0),dusk:value("dusk",0),floorMap:{value:show.textures.floor},ceilMap:{value:show.textures.ceil},sideMap:{value:show.textures.side},slabMap:{value:show.textures.slab},slabPose:{value:slabPose},cubeAt:{value:arm.at},cubeTurn:{value:arm.turn},arm:{value:arm.arm},links:{value:arm.links},power:{value:new T7.Vector4(.5,2,1.7,1.25)},porch:{value:1},place:{value:new T7.Matrix4}};const{opaque,glass,echo}=roomMaterials(shared,mobile),{still,led,machine}=paintMaterials(shared);const body=aisles();lobbies(body);fittings(body);roomLeaves(body.b);const[north,east]=panes(),fixed=shared.place.value,shell=opaque(fixed);const made=[];function add(geometry,material,name,order=0){const m=new T7.Mesh(geometry,material);m.name="null²　"+name;m.position.set(ORIGIN[0],LEVEL,ORIGIN[1]);m.rotation.y=Math.atan2(-TURN[1],-TURN[0]);m.renderOrder=order;m.visible=false;m.castShadow=m.receiveShadow=false;m.updateMatrixWorld();made.push(m);meshes.push(m);return m}add(body.b.geometry(),still,"回廊と階段・扉");paper.pages.forEach((p,i)=>p.watch(add(p.geometry,paintMaterials({...shared,printMap:{value:p.map}}).print,["協賛の壁","スタッフ一覧","#null2 の掲示","入口の協賛の壁","館内の掲示　機材室の扉","館内の掲示　消毒の案内","館内の掲示　消火器の印"][i])));add(bands(),led,"回廊のLED面");add(roomShell(),shell,"鏡の展示室");add(housings(),opaque(fixed),"天井の支柱と箱");const moving=(geometry,material,name,at,r)=>{geometry.boundingSphere=new T7.Sphere(new T7.Vector3(...at),r);return add(geometry,material,name)};moving(slabShape(),opaque(slab),"モノリス",[ROOM.u,1.2,ROOM.v],1.6);moving(cubeShape(),opaque(arm.cube),"ミラーキューブ",[ROOM.u,6.2,ROOM.v],3.2);const limbs=armShape(mobile?.6:1);moving(limbs,machine,"天井の腕",[ROOM.u+1.2,6.5,ROOM.v+1.2],2.6);const pane=[add(north,glass,"北の合わせガラス",3),add(east,glass,"東の合わせガラス",3)];const echoes=PANES.map((p,i)=>{const m=add(limbs,echo(new T7.Vector4(...p)),"鏡に映る腕"+(i+1),4);m.frustumCulled=false;return m});let gate,open=false;function find(){let scene=meshes[0];while(scene?.parent)scene=scene.parent;const group=scene?.getObjectByName?.("null²　入口のガラスと待機列");if(!group)return;gate=[];const m=new T7.Matrix4,box2=new T7.Box3,unit=new T7.Box3,q=new T7.Vector3;for(const layer of group.children)if(layer.isInstancedMesh){layer.geometry.computeBoundingBox();unit.copy(layer.geometry.boundingBox);const keep=[];for(let i=0;i<layer.count;i++){layer.getMatrixAt(i,m);box2.copy(unit).applyMatrix4(m);box2.getCenter(q);const west2=Math.abs(q.x-DOOR.west)<1.02&&q.z>-1.86&&q.z<.03&&box2.max.y<2.236&&box2.max.z<.1;const south2=Math.abs(q.z-DOOR.south)<1.02&&q.x>-.86&&q.x<1.01&&box2.max.y<2.236&&box2.max.x<1.09;if(west2||south2)keep.push([i,m.clone()])}if(keep.length)gate.push([layer,keep])}}const none=new T7.Matrix4().makeScale(0,0,0);function doors(on){if(on===open)return;if(!gate)find();if(!gate)return;open=on;for(const[layer,list]of gate){for(const[i,m]of list)layer.setMatrixAt(i,on?none:m);layer.instanceMatrix.needsUpdate=true}}let state=null;function update(camera,seconds){const p=camera.position,[u,v]=toLocal(p.x,p.z),y=p.y-LEVEL;const inside=u>-15.2&&u<1.05&&v>-16.3&&v<.05&&y>-1&&y<9.6;const seen=inside||y<40&&(v>-.05&&Math.hypot(u-DOOR.west,v)<55||u>.9&&Math.hypot(u-1,v-DOOR.south)<55);doors(seen);for(const m of made)m.visible=seen;if(!seen)return;PANES.forEach((q,i)=>{echoes[i].visible=(inside||i<3)&&q[0]*u+q[1]*y+q[2]*v-q[3]>.02});pane[0].renderOrder=u<PANES[3][3]?5:3;pane[1].renderOrder=v<PANES[4][3]?5:3;state=show.draw(seconds,inside&&!mobile?2:1,inside?mobile?.055:.034:.25);arm.set(state.t,state.move);const turn=Math.PI*115/180+.5*state.move*Math.sin(state.t*.043);slabPose.x=Math.cos(turn);slabPose.y=Math.sin(turn);slab.makeRotationY(-turn).setPosition(ROOM.u,0,ROOM.v)}function dispose(){doors(false);show.dispose();paper.dispose();gate=null}return{floor:floorAt,update,dispose}}export{installHall};
