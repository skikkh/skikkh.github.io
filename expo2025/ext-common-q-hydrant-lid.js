// 大阪市の消火栓の蓋。絵は、同じ型の実物を別の撮影者が真上から撮った写真（manhole.co.il c3596、2019年、大阪市内）の輪郭を1mmごとに取った線。画像は使わない。
// 色は、その写真、osampo2001 の osaka10、会場の公式VR（952-0ほか5枚）の3種類のカメラから。番号の札の字は会場の写真で読めないので、地だけ置く。
// 単位はmm、原点は蓋の中心、-v が蓋の頭。会場の置き場所の角度に合わせて全体を TURN だけ回す。
import {ShapeUtils,Vector2} from './lib/three.module.min.js'
const TRUCK=[-45,-106,-40,-105,-24,-103,-24,-101,-19,-98,-20,-96,-18,-93,-15,-92,-15,-89,-7,-83,-5,-83,-4,-81,6,-77,7,-75,18,-70,19,-68,31,-62,32,-60,38,-58,39,-56,45,-55,48,-51,57,-50,59,-47,65,-54,73,-71,78,-77,82,-87,84,-88,85,-92,87,-93,88,-97,90,-98,92,-104,94,-105,95,-109,97,-110,99,-116,103,-121,108,-120,109,-118,117,-115,118,-113,133,-106,134,-104,140,-102,141,-100,149,-97,152,-94,152,-85,150,-86,150,-83,147,-83,146,-80,144,-80,144,-75,139,-72,140,-69,138,-69,135,-65,132,-56,130,-56,129,-51,125,-46,126,-44,124,-44,124,-42,121,-39,122,-36,120,-34,120,-31,116,-30,116,-27,114,-27,112,-20,113,-2,117,1,118,5,122,9,123,17,125,17,124,53,126,37,128,39,128,46,131,49,131,54,121,59,112,59,112,63,109,64,107,67,105,66,104,68,88,68,85,67,85,65,82,64,78,59,68,59,62,60,61,63,57,64,53,71,49,73,28,72,25,74,22,73,17,76,-7,75,-14,70,-18,60,-22,58,-39,59,-42,61,-42,63,-46,64,-48,68,-50,68,-51,70,-59,71,-79,69,-84,65,-85,62,-87,63,-88,58,-114,58,-116,56,-119,56,-119,42,-117,34,-115,33,-114,29,-115,7,-110,-5,-110,-9,-108,-11,-108,-15,-104,-24,-102,-34,-99,-37,-93,-39,-94,-54,-90,-59,-85,-61,-85,-65,-90,-68,-89,-95,-81,-98,-81,-101,-86,-106,-88,-106,-88,-109,-86,-112,-78,-115,-68,-109,-56,-107,-47,-108]
const RED_PARTS=[[104,-117,149,-93,88,15,45,-9],
  [-79,-110,-71,-106,-62,-105,-61,-102,-67,-99,-74,-99,-75,-103,-78,-104,-80,-107],
  [-49,-100,-47,-100,-47,-97,-45,-96,-41,-97,-40,-95,-35,-93,-36,-91,-39,-91,-39,-90,-42,-90,-45,-93,-47,-92,-48,-79,-51,-81,-51,-98,-49,-98],
  [-82,-91,-80,-91,-81,-74,-83,-74,-83,-90],
  [-68,-74,-66,-73,-66,-71,-68,-70,-66,-66,-67,-64,-69,-64,-70,-66,-79,-68,-79,-71,-68,-73],
  [-20,-43,-4,-43,-2,-41,-3,-40,-2,-37,-5,-35,-5,-31,-6,-31,-10,-2,-2,0,-2,-2,5,-7,9,-5,16,-5,16,-7,18,-8,17,-25,19,-25,20,-24,20,-12,19,-11,20,-11,21,-2,27,1,34,2,34,13,32,15,23,15,23,14,14,13,14,14,10,14,4,19,1,25,1,29,0,29,-3,51,-110,52,-111,51,-110,37,-12,35,-10,38,-10,42,-8,44,-5,43,-4,32,-13,30,-13,29,-24,28,-24,27,-28,29,-73,29,-73,30,-107,30,-107,27,-108,27,-107,5,-106,5,-107,0,-106,0,-106,-3,-105,-3,-105,-6,-102,-12,-102,-16,-101,-16,-98,-28,-95,-32,-88,-33,-88,-34,-82,-34,-78,-36,-66,-37,-66,-38,-43,-40,-43,-41,-36,-41,-36,-42,-20,-42],
  [34,-30,37,-30,43,-27,44,-25,46,-25,46,-22,45,-21,40,-22,34,-28],
  [104,-9,106,-8,106,-4,107,-4,107,11,116,14,115,23,108,24,96,18,95,8,97,4,99,3,99,0,101,-1],
  [40,2,44,2,45,4,53,7,53,11,50,15,49,20,43,20,40,17,41,15],
  [60,10,63,11,63,20,62,20,61,26,58,24,58,14],
  [73,16,75,17,76,22,77,22,77,29,76,29,75,34,72,34,71,29,70,29,70,21],
  [18,37,21,39,21,42,23,44,22,58,19,58,17,55,15,55,12,52,13,40],
  [125,37,128,39,128,46,131,49,131,54,129,54,128,56,125,56,124,58,113,60,116,57,122,57,124,55],
  [46,44,49,44,52,46,51,57,48,57,46,55,46,48,45,48]]
const BLACK_PARTS=[[-31,-38,-11,-38,-9,-36,-9,-30,-10,-30,-11,-25,-13,-23,-16,-8,-18,-8,-18,-7,-27,-7,-27,-6,-67,-4,-67,-3,-80,-3,-80,-2,-100,-2,-101,-1,-101,-5,-99,-7,-99,-11,-98,-11,-98,-14,-97,-14,-96,-21,-94,-23,-94,-26,-91,-29,-81,-31,-81,-32,-68,-33,-68,-34,-60,-34,-60,-35,-46,-36,-46,-37,-31,-37],
  [6,-1,14,1,15,5,11,6,11,5,5,4,4,1],
  [-22,0,-17,0,-16,1,-18,6,-46,7,-46,8,-58,8,-58,9,-75,9,-75,10,-87,10,-87,11,-104,11,-104,8,-100,7,-100,6,-60,4,-60,3,-49,3,-49,2,-39,2,-39,1,-22,1],
  [-26,8,-16,10,-16,22,-17,22,-17,24,-19,24,-19,25,-39,25,-40,24,-40,12,-37,11,-37,10,-31,10,-31,9,-26,9],
  [-52,11,-44,11,-43,16,-66,17,-66,18,-80,18,-81,17,-81,15,-79,13,-52,12],
  [-100,14,-84,14,-84,26,-85,27,-104,27,-104,17],
  [-52,19,-44,19,-43,20,-43,25,-44,26,-46,26,-46,25,-47,26,-72,26,-72,27,-80,27,-81,26,-81,22,-79,22,-79,21,-52,20],
  [-76,39,-57,39,-56,40,-56,47,-57,48,-75,48,-75,49,-78,48,-79,49,-80,48,-80,42,-79,42,-79,40,-76,40]]
const dots=[65,-162,-63,-164,-88,-146,103,-144,-122,-128,-27,-123,-53,-126,79,-125,132,-125,-157,-98,-119,-98,26,-94,69,-93,166,-93,53,-65,-192,-56,-153,-56,-114,-56,153,-54,192,-53,-209,-13,-170,-13,-130,-12,131,-11,170,-11,209,-11,-194,32,-143,33,144,34,-118,82,120,83,-79,86,82,86,-75,122,78,122]
const GLYPH={"水":[1000,"!c2s_0.-n6.oC-,_1b7W3f5,W3f5l4r2,TIa0Y0,c0Y0Z0b0,Z0_0JU,q5y3w3e8,y3g8Z1uB._4w0.h0A.hF-!el0m4,n0d1_1j1,_1j1f1h1,f1h1b1Y1,t1y4r0o5.-ZA.W7-.-zk0,-SCA,CCU-,W0-p1-,4-6-,l1-z13,HY0Jn0,Jl0Fl0,Fn03_0,c3-Z29,Z29V1V0,V1V0Pw0,Pu0-i2.-iH,i2r6u3Y5,w3Y5u5v2,LZ0V0e0,V0g0X0a0,Z0a0TN,t4s1l3i3,n3i3f2o4,k1V1w1k1,w1k1u1u1,w1s1m1q1.Y6y3"],"道":[1000,"!u1Zj0,w0h0V1v0,y0t0q0t0,q0v0Tj0.y4V4,Y0i0t0s0,t0q0Y1o0,W1q0x0c0.n4l3!XRxM.VG-.-f2.WG-.-e2!-f7.VG-.-d2.WG-.-c2!-mF.VG-.-d2.WG-.-c2!Y6i4.-rT.kU-.-qT.YD-.k0e2.uF-.-V5.r8-,PZ0Pg0,Rg0Rg0.n6o0,Gl0Uz0,W0x0Sn0.v6-.P9,Gi0b0u0,b0u0d0i0.x4b1,PW0Nd0,Nb0Hb0.t7-.-W5.cE-.Kf2.f9-!l5b7.nD-.-z5.c6-.-dC,_1n0d1l0,d1l0W1b0.q2v6,m1V1a1w0,a1w0V1s0,Z2p2V3l0,X3n0u48,u14m2-,V12Z1-,o0-q0-,u21m21,o23u13,5Z0Dg0,Bk0Fg0,Fg0BR,_28W36,W34b32,b22z1-,U-U-,v2-t13,z35j2i0,l2i0z0X2.-uI"],"の":[1000,"!wQma0,Gx2Sx2,Sz2Y0j2,z0f5x0Y2,x0W2z0-,v0-n0e1,n0e1-s3,-m1V0w1,X0u1V1m1,V1o1V2y0,y1y0w2P!k75,c3Ow1d1,y1d1m0l2,k0j2-f3,-n3x0j2,z0h2b2d1,d2b1W3U,d08h0A,h08v06.q3j6,w6a0e4i2,c4g2q1a4,q1a4-m5,-Z4t0i3,t0g3f2g2,f2e2p3w0,r3w0v4-,Y5-d4_1,b4_1z2r2,x2t2b1v3,b1v3-j4,-z2V0h2,V0f2s0j1,s0j1e1f0,c1h0o1-,i2-w1i1,y1k1g1m3,i1m3w0e5,g0i3Rc3,Rc3JV3"],"用":[1000,"!w7yk0.-jL,-f26p2,8p2Mr2,Or2l0h2,l0j2n1v1,PEa0U,a0SX0W0,X0UJM,g2q2w0w3,u0w3Pa4.wB-.-lG.m6-.-kG.aC-.-h8,-QCC,CAQ-,I-j0-,C-C-,_0-h0-,v01v01,FUFf0,Hf0Bf0,Bf03W0,L-L-,g2-i15,y17y0R,y0PNq0,Nq0-V2.-qh0.lj0-!g6b6.wA-.-d6.xA-.-c6!oV0-.-d6.bC-.-c6.aC-!pV0dD.wA-.-t6.YB-,5m2-Z2.-X0!oV0-.-t6.bC-.-s6.aC-"],"心":[1000,"!oHaY0.-vS,-z2Rd1,Rf1c1U,c1UV3-,H-i0-,g0-o0-,q0-g0-,i0-J-,s2-Z1i0,Z1i0V0g2,V0g2Du4,n0DY1R,Y1Rf0X0,6z3Cl1,Cn1OS,OUn0-,K-b0-,b0-h0-,h0-b0-,_0-G-,l0-O7,O76N,8N-k0.-uS.v6-!5wA,q2j0y2z0,y2W1k2b1,k2_1g1W1.y3m5,j1u0n2X1,l2X1x2u0,z2w0r2e0.x3v4!jAfF,Kd5j0v4,l0v4v1W3.V6Y3,X1X2e0X3,e0X3Ni3,Pi3Dg3.f6k0!yY0U,w0p1s0W2,s0W2g0Y2,i0Y2V0x1,V0z1Fh1.m6s2,Oc2r0y2,p0y2f1V3,f1V3r1i2.x5h2"],"消":[1000,"!mo0qn0,Kz0U_1,Ub1Y0Y1,W0_1Un0.k5j1,i0c1q0Z2,o0Z2k0e2.d6o1!_Ud2,a0v0a0_1,Z0Y1RY1,TW1Bn0.u5a2,Go0Uy0,W0y0d0V1,b0V1d0s0.h5v1!tF_0,y0Y0Z1f0,X1f0w0j0,u0h0Z0b0.o3u4,d0a0x0c0,x0e0_1c0,_1a0z0T.h3d4!z1nF,V1W0a1h0,a1h0w0h0,w0j0Z0b0.m3w4,f0Z0z0e0,z0e0b1c0,b1c0W1T.d3f4!s0dU.o5v3,k1s3k1c4,k1e4a1V4.l4m3,r0r2z0r2,z0t2x0d2,x0f2l0h1!cQcH.XI-.-r3.YI-.-q3!-e5.-o3.XI-.-p3.YI-!y4XS.-lG.dC-.-_d0.e6-.-cB.XI-.-_3,-KA8,88O2,G-_0-,_0-l01,j0-j03,Nj0JY1,LY15l0,m2-m15,k15u0R,u0PJo0,Jm0-q1.-ZW0.xB-.-kG.n6-"],"火":[1000,"!XAqc0,Mf4r0l3,r0l3j2z1.u5d3,q1c1o0Z2,o0Z2Rq2,Ts2Fw2.n6q0!ga01,Ut1h0b2,h0_2n0W2,n0W2l0f1.i5x1,m0Z1s0w1,s0u1s0Z2,s0a2o0V2.f7Z2!lHkA.Y3-.-pI,-v1Oh2,Oh2r0p2,t0n2v1j2,x1l2_3W2,b3W2r4_1,ROV0b0,X0b0Tb0,Td0FQ,m4g1X3c2,Z3c2u1k2,u1m2q0c2,o0c2Ji1,Jf1u0f2,s0f2V2n2,V2n2c3d2,c3d2o4f1,HX0Re0,Te0V0c0,V0c0RP,x4a1d3w1,f3y1z1e2,z1g2v0k2,t0k2Oe2,Qe2-w1.-oI.Y3-"],"栓":[1000,"!s9Zp0.-zB.z6-.-z5.i6-,St2h0z2,h0x2t0l2,r0l2x0l1,Ph0Z0z0,V0z0Fl0,q0e1k0c2,m0c2c0o2.-jM.y5-.-eP,Z0_1V0Y1,V0_1Jl0.X3m4,CLY0m0,W0m0d0w0,d0w0_0o0,_0o0KP.-Z2.s3-,Pb0Nh0,Ph0F_0,LDJF,JFLF.-_4.q8-.-Y6.n9-.-r5.m9-.-_7._D-.-r5.kZ0-.-q5.zD-.-Z7.aA-.-q5.bA-.-X6.V9-.-X4.Z1n0,Rs0a0w0,Z0w0Z0g0,_2s0_2s1,_2u1t1i2,t1g2_1k2.Y6-,d0p1W1x1,W1x1l1t1,j1t1t1d1.-e2.v5-.-yB.z5-!kTn6,g0b1w0l1,w0h1a1h1,a1h1g1Y1.fM-,m2Z2V2q2,y1s2y0e2"],"駐":[1000,"!kCXC,Lh1Hx1,Jx11Y1.g2L,6X1Iu1,Iw1Qg1.b2K!h3E,Bt13d2,5d26h1.k2F,1k02V1,2V16X1,4X1Aw0.f2C!r3H,6W3Or2,Mt2t0h1.w2_1,e0s0Ni1,Li19u1,Bu15w1._3P!gNt8.-z5.aV0-.-y5._B-.-gC.s8-.-s5.t8-.-XA.y9-.-y5.h8-.u1m2,l0g0j1m0,j1m0r1i0,r1i0j1V0.h3h4,q1d0y1t0,V2t0g1v0._E-.-z5.VA-.-YA.j8-.-t5.i8-.-hC.tB-!vCZV0.-t2.W3-.-s2.V3-!d9cE.-dX0.mH-.Cp5,Ea0Ie0,Ie0KZ0.z1W0,Rx0Pd1,Rf19r0.y0N,8l1Ah0,Ad0CG,CGC4,C4I-,K-W0-,Y01b03,Jb0Bp0,Dr01f0,a02X0-,F-D-,i01V03,a05RD,RFRX0,NTHm1,Fk1Bs3,Dq39m6,1J-T,-V0--.r7-.-s2.o5-.-q4.p5-.-s2.o5-.-o4.p5-.-m2.q6-.-X5.WN-!c9p8.W3-.-m2.V3-.-n2!-YE.-t2.W3-.-s2.V3-"],"車":[1000,"!X8aa0.-fO.XH-.-f2.fN-.-v5.eN-.-j7.s6-.-i7.XO-.-u5.YO-.-e2.kH-.-eO.lH-.-V2.aM-.-s5.bM-.-Z4.t6-.-_4.tL-.-t5.sL-.-W2.YH-!c6jE.u9-.-v2.v9-.-u2!mH-.y9-.-v2.z9-.-u2!nHg8.u9-.-t2.v9-.-s2!mH-.y9-.-t2.z9-.-s2"],"禁":[1000,"!gc0o4,Z1l0e1x0,e1v0V1x0,V1v0c0j0.i5y2,h0k0_1s0,_1s0h1s0,j1s0Y1g0.z4l2!tSuI.-Y5.Ze0-.-X5._e0-!u1nF,v0p1_2j1,Y2l1f2p0,PIZ0Q,Z0SX0S,V0SLK,a1e0g1w0,e1u0X1a1,Z1Z1k0c1.Y6c1!5cg0.-j4.p8-.-Y5.m6-,z0x1p1l1,p1n1t1n0,Z0Se0l0,e0l0Nb0,V1g0w0y0,y0y0q0e1.-j6.y5-.-a7,m0d0k0b0,k0d0TS.w2V4,IBb0N,_0Nj0R,j0Rf0P,h0PUF.-1.V7-.-X5.W7-.-i4.z5-!z8xZ0.-d5.VN-.-f7,-IA6,86O2,G2d0-,4-6-,_0-j01,p01l01,Lh0Nv0,Lv09l0,k2-q13,o15y0L,V1NNi0,Lg0-o1.-k7.sM-.-c5.fr0-!k_0wZ0.-j4.j9-.-Y5.c7-,Y1v1x1j1,v1l1z1l0,LKRS,PSPW0,NUFO,c1i0Z1X1,a1X1w0g1.-Y7.X6-.-s6,w0f1V1W1,V1W1y0j0,Pa0g0m0,g0k0Z0R,v1m0z1k1,z1k1d1s1.s7-.-X5.f9-.-i4.Y6-"],"止":[1000,"!m9ac0.-_Y0.W7-.-l6.gt0-.-k6._L-.-wJ.qH-.-m6.rH-.-mI.W7-.-Wk0.jA-.-ZY0.v6-"],"O":[770,"!XNS,Z5-q3y1,o3y1o1i4,o1i4-k6,-k6p1e4,p1e4p3u1,r3u1_5-,_5-r3v1,p3v1p1f4,p1f4-l6,-l6o1j4,o1j4o3z1,q3z1Z5-!-V7,j2-l1V1,l1V1h0q2,h0o2-y3,-g6V2c3,V2a3a4-,i2-k1x0,m1z0g0l2,g0n2-z3,-z3h0p2,h0r2n1W1,l1W1j2-"],"S":[624,"!kIS,g4-s2y0,u2y0X1a2,V1a2-s2,-V4n1y1,n1y1b3s0.Y5i1,W1Pp0N,p0PUX0,W0V0-q0,-e1s0c0,s0e0X2-,w1-i1W0,g1Y0a1t0.q3s4,v1w1v2m0,x2m0Y3-,r3-n2t0,p2v0Y1Y2,Y1W2-t2,-h2g0j1,g0j1a1n0,a1p0e1U.Z5r1,X1Sm0O,m0QTY0,RY0-r0,-j1x0j0,x0j0p2-,Y2-_2i0,_2g0j1e1.f4h5,g2d2i3t0,i3t0o3-"],"A":[641,"!8-.g8-.c2wA.yD-.c2xA.s8-.vDei0.z9-.vDfi0!oDXI.g0X4,V0o2V0w2,V0u2Tu2.7-,X0r2Tz2,V0x2X0p2.g0Y4.WA-"],"K":[686,"!q4-.c8-.-VC.X5u6.VBvJ.Z9-.pFXR.ZDcH.b9-.fE_J.6-.-ZJ.d8-.-fi0"],"C":[656,"!kNS,m3-q2s0,q2s0w1e2.z3s4,v0W1h1f0,f1d0W2-,p2-t1y0,r1y0j0o2,l0o2-V4,-V4m0m2,o0m2s1w0,s1y0k2-,o1-X1Y0,Z1_0s0r0.u3w4,d1e1j2u0,j2u0j3-,h3-x2p0,x2p0W2_2,W2_2r0l3,r0l3-r4,-v4o0j3,q0j3w1W2,y1Y2u2l0,u2n0g3-"],"I":[330,"!q4-.c8-.-ei0.d8-.-fi0"],"T":[625,"!wD-.c8-.-ma0.XC-.-s6.fY0-.-t6.VC-.-na0"],"Y":[580,"!mC-.a8-.-yF.yCgS.p8-.p3fA,Y0n1W0l1,W0l1Y0r1.8-,Y0q1W0k1,Uk1W0m1.p3eA.v8-.yChS.-zF"]}
const B='-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz~'
// 輪郭の文字列（担当Nの輪郭の表と同じ書き方）を三角形へ。1em=1、y下向き、字の中心が原点。
const glyphs={}
function glyph(c){
  if(glyphs[c])return glyphs[c]
  const [w,path]=GLYPH[c],loops=[];let i=0,x=0,y=0,l
  const n=()=>{let v=0,s=0,d;do{d=B.indexOf(path[i++]);v|=(d&31)<<s;s+=5}while(d&32);return v&1?-(v>>1):v>>1}
  const put=(x,y)=>l.push(new Vector2((x-w/2)/1000,(380-y)/1000))
  while(i<path.length){
    const op=path[i++]
    if(op==='!'){x+=n();y+=n();loops.push(l=[]);put(x,y);continue}
    const u=x,v=y;if(op===','){const a=x+n(),b=y+n();x=a+n();y=b+n();for(const t of [.5,1])put(u*(1-t)**2+2*a*t*(1-t)+x*t*t,v*(1-t)**2+2*b*t*(1-t)+y*t*t)}else{x+=n();y+=n();put(x,y)}
  }
  for(const q of loops)if(q.length>1&&q[0].distanceTo(q.at(-1))<1e-4)q.pop()
  const inside=(p,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i].y>p.y)!==(q[j].y>p.y)&&p.x<(q[j].x-q[i].x)*(p.y-q[i].y)/(q[j].y-q[i].y)+q[i].x)r=!r;return r}
  // 向きが外側と逆の輪は穴
  const big=loops.reduce((a,b)=>Math.abs(ShapeUtils.area(b))>Math.abs(ShapeUtils.area(a))?b:a),sign=Math.sign(ShapeUtils.area(big)),out=[]
  const holes=loops.filter(q=>Math.sign(ShapeUtils.area(q))!==sign)
  for(const o of loops)if(!holes.includes(o)){const h=holes.filter(q=>inside(q[0],o)),all=[o,...h].flat();out.push(...ShapeUtils.triangulateShape(o.slice(),h).map(f=>f.map(i=>[all[i].x,all[i].y])))}
  return glyphs[c]=out
}
// c の字を (x,y)mm に、頭を角度 t へ向けて置く。grow は縁取りの太り。
function letter(b,c,x,y,t,size,h,hex,wide=1){
  const s=Math.sin(t),k=Math.cos(t)
  for(const f of glyph(c))b.poly(f.map(([u,v])=>[(x+(u*wide*k-v*s)*size)/1000,(y+(u*wide*s+v*k)*size)/1000]),h,hex)
}
const YELLOW=0xd68136,RED=0x823c48,BLACK=0x1b1c1f,TURN=-.355
const parts=new Map()
function fill(b,a,h,hex){
  let q=parts.get(a);if(!q){q=[];for(let i=0;i<a.length;i+=2)q.push(new Vector2(a[i]/1000,a[i+1]/1000));parts.set(a,q={p:q,f:ShapeUtils.triangulateShape(q,[])})}
  for(const t of q.f)b.poly(t.map(i=>[q.p[i].x,q.p[i].y]),h,hex)
}
const disk=(b,x,y,r,h,hex,n)=>b.poly(Array.from({length:n},(_,i)=>[(x+r*Math.cos(i*2*Math.PI/n))/1000,(y+r*Math.sin(i*2*Math.PI/n))/1000]),h,hex)
const box=(b,x,y,w,d,h,hex)=>b.poly([[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[(x+u)/1000,(y+v)/1000]),h,hex)
export function hydrantLid(o){
  const c=Math.cos(TURN),s=Math.sin(TURN),b={poly:(p,h,hex)=>o.poly(p.map(([u,v])=>[u*c-v*s,u*s+v*c]),h,hex)}
  disk(b,0,0,250,.002,BLACK,64);disk(b,0,0,227,.003,YELLOW,64)
  for(let i=0;i<dots.length;i+=2)disk(b,dots[i],dots[i+1],6,.0036,BLACK,8)
  // 縁の切り欠き。上、左右、下の鍵穴
  box(b,0,-215,10.5,17,.0036,BLACK);for(const [x,y]of[[-196,-126],[192,-122]]){disk(b,x,y,15,.0036,BLACK,14);disk(b,x,y,9,.004,0x0a0b0c,10)}
  disk(b,2,208,29,.0036,BLACK,20);box(b,2,222,29,15,.0036,BLACK);box(b,2,216,10,20,.004,0x3c3d3f)
  // 番号の札2つと「水道」の札
  for(const [y,w,d,n]of[[-123,42,19,4],[108,54,21,5]]){box(b,2,y,w,d,.0036,BLACK);for(let i=0;i<n;i++)box(b,2+(i-(n-1)/2)*18,y,7.6,11,.0042,0xb98a5e)}
  box(b,3,153,23,17,.0036,BLACK)
  for(const [c,x]of[['水',-8],['道',14]])letter(b,c,x,153,0,21,.0042,0x6f6d68)
  fill(b,TRUCK,.0046,BLACK);for(const a of RED_PARTS)fill(b,a,.0052,RED);for(const a of BLACK_PARTS)fill(b,a,.0058,BLACK)
  ;[...'火の用心'].forEach((c,i)=>{const k=.14+i*.24;letter(b,c,126.5-60*k,-105+108*k,.507,27,.0058,BLACK)})
  // 字。下の7字は中心を向いた頭で黒い縁取り、上の英字は外を向いた頭
  for(const [c,x,y]of[['消',-170,77],['火',-130,135],['栓',-70,173],['駐',74,176],['車',118,146],['禁',165,109],['止',193,67]]){
    const t=Math.atan2(y,x)-Math.PI/2
    for(let i=0;i<8;i++)letter(b,c,x+4.6*Math.cos(i*Math.PI/4),y+4.6*Math.sin(i*Math.PI/4),t,56,.0044,BLACK)
    letter(b,c,x,y,t,56,.0052,RED)
  }
  for(const [c,x,y]of[['O',-151,-141],['S',-128,-163],['A',-101,-181],['K',-71,-196],['A',-33,-205],['C',45,-202],['I',81,-191],['T',112,-181],['Y',143,-156]])letter(b,c,x,y,Math.atan2(y,x)+Math.PI/2,37,.0044,BLACK)
  // みおつくし（市章）
  for(const [u0,v0,u1,v1]of[[-17,-184,17,-184],[-17,-184,14,-152],[17,-184,-14,-152],[0,-168,0,-151]]){
    const l=Math.hypot(u1-u0,v1-v0),n=-(v1-v0)/l*2,m=(u1-u0)/l*2
    b.poly([[u0+n,v0+m],[u1+n,v1+m],[u1-n,v1-m],[u0-n,v0-m]].map(p=>p.map(v=>v/1000)),.0046,BLACK)
  }
}
