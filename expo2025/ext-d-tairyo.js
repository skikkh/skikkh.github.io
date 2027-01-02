// 「夜の地球」の正面に吊る大漁旗2種の絵（桃色の宝船の旗と、鯛の旗）。
// 絵の形は来場者の写真（晴れ）を真正面へ直して位置を測り、曲線で描き起こした。写真は貼っていない。
// 色は、天気と撮影者の違う3枚（晴れ、曇り、曇り）で、布の白を1とした比が合う値にした。
// 「大」「漁」は旗ごとに形の違う丸い太字なので、測った輪郭をこの部品だけの字として登録する。
import outlines from './ext-l-glyphs.js'
const LETTERS={
  '\ue140':"!iPot0.V14.k2f0.V3x0.k1t0.5Q.OS.j1_0.GG.8l0.Bd1.m8V1.Z2-.g0M.i0f0.i2W4.Bd0.Eb0.W0Y0.x0_0.j2U.t8W1.d0E.e0_2.e0b1.V3v3.s4_4.s0_0.X2W0.LO.7b0.-n0.Oz1.Mj0.h0x0.Y1l0.t08.z1V0.x1u0.h2s1.d4m4.t4e7.f4x5.n1v1.x2n2.n0b0.r3x1.n2n0.b06.W05.MF.GP.Ie1.4e1.7w0.FX0.TX0.q3X2.Z2Z2.c2u2.X3X5.j5F.j1R.t0X0.l0i0.d0a1.Cu0.9k0.Z0g0.w0N.oCm0.Lm5.Mu2.-g0.HV0.X0P.k1P",
  '\ue141':"!ZPav0.k14.V3j0.Z3z0.s1x0.Lh0.6j0._0j0.j1_0.-U.X7o0.m13.a08.w0U.q0n0.o1l2.V0v0.Dj0.6r0.Qh0.t0j0.n0S.z0K.j9b1.A6.RW1.g0Y1.a1r1.q1t1.c4d3.s2h0.V0f0.9Y0.1t0.Qz2.Uv0.j0W1.f0b0.f0O.t0C.j1B.v2w0.l1u0.f1V1.p3u3.f4e6.Y3b4.W3d3.r1h1.t3b2.r2z0.W1M.d06.h03.W0D.SP.IX0.Os1.2y1.9u0.Lm0.a0g0.X3m1.a1V1.a3o3.u1V3.89.n29.z0L.t0P.Y1k0.p0Z1.UX1.8a1.Do0.HX0.PP.V0L.k0F.sBm0.FX4.Mq2.3V1.Ni0.V0R.c0L.e1L",
  '\ue142':"!sRqp0.o04.i0Y0.J6.q7M.g84.X1b0.g1x1.Fp0.Ep0.d3K.UD.d0O.b0h0.k1Q.a0O.T_0.Rb1.3t1.8z3.7f4.Ah0.Ml0.Q_0.W0M.h0G.z0A.fA7.d68.j1D.h0H.QL.f0q1.8k1.9u3.8X0.b4p9.x3_7.n1_2.W3b3.n0M.p09.SL.KX0.4X0.7X0.w6uA.i2q4.d6u2.KN.AV0.7w0.JR.RH.X09.V02.TC.w4p2.g1a4.Y5e4.b4g4.KT.6V0.1X0.BV0.RV0.c0J.i03.g0G.y4n5.i3h3.m1i2.a2e6.V0V0.a0D!k1d6.v0n3.c18.A_0.54.e6Z0.V0o0.q1s1.fAH!k8YB.GC.4G.3I.FE.i12.LH.1P.IH.p1-!tAf0.EE.4G.1G.FG.u12.NH.-P.IJ.W2-!eAl4.EE.4E.3I.DG.i1-.NH.-N.GJ.r1-!fAn0.EE.4E.5G.FC.V2-.LJ.2J.GF.d2-!ZHb8.k06.a0S.o3v6.7f0.8_0.KW0.W0M.U8.W0-.W0D.OL.z2V7.Ag0.9c0.PV0.Z0F!h86.k06.a0W0.u1p6.1Y0.AY0.MS._0K.f0-.b0F.SV0.Ec0.r0e6.Lm0.g0P!r78.k06.V0Y0.V1b7.4b0.IY0.UQ.b0A.d03.Y0H.QV0.Ce0.4w6.Je0.e0J!f56.k04.X0U.Dd0.8h0.b5v6.p0O.t0B.SL.IX0.2X0.Ba0.g5V6.m0R",
  '\ue143':"!iRcr0.y02.i1f0.i04.Z6I.k84.a0G.o0_0.w1r2.Db0.-h0.OW1.W0I.l2K.o0Y1.Z0_2.6d6.7v4.Cn0.b0j1.U_0.r0_0.T_0.g3l6.Ht0.2j0.Gf0.QY0.d0S.l0E.n0-.p0N.Y0T.j3e8.2w0.Ny0.j17.A6.Nh0.u1W7.2h0.Gd0.QY0.Y0O.l0G.t03.r0P._0g0.f1g7.3u0.Ty0.E3.h18.Tv0.u0z6.2h0.Cb0.l0t0.t0O.n04.n0F.b0P.QZ0.Ge0.AX3.r3x4.W0Q.h0K.d04.W05.f0J.b0X0.Os0.2q0.Jo0.y5m6.s0R.u05.z0w0.p0s2.Y3f6.x1n3.t1f2.W3d3.z0W0.W12.z0R.b0k0.Ea0.2Z0.Fw0.k4Z7.w3u6._4o1.j0a0.IT.Ek0.-c0.Fg0.Pa0.X0P.g0F.g01.y0I.k3t1.X0e1.6D.x4Z4.r3V4.Si1.1m0.Jm0.a0g0.s0T.y05.q0G.s0f0.Z4x4.X2z1.i0y0.c2i6.e0c0.s0L!V3j9.Kj0.u0_0.X3N.Z0i0.U7.j43!x5lQ.JM.D7.Y0D",
  '\ue144':"!sKav0.q02.y0G.g1Y1.V0n0.Hl0.c0_4.X5N.q2C.m1M.Z1S.k0Y0.a0l0.Fh0.2S.MY0.Y0Q._1Q.j9z0.KC.o1b3.Z2v2.s3r3.c3n2.g0v0.Ll1.6Y2.b0x0.Y1n0.t0E.n05.j0P.Y1y0.f3c4.v3k6.Y4a6.W2Y6.x1n4._1f2.x1z1.r2j1.z0M.v08.h01.W0B.f0X0.Qa0.IX1.JV1.e0a0.i4V2.m1q1.e0w0.i0o1.a0g4.E7.v5H.r1P._0H._0T.KX0.1V0.V0V0.u1X0.g7s0.u0T.g0X0.i0a1.Bo0.-m0.EX1.f1y2.Cc0.BL.RB.Z2F",
  '\ue145':"!mKmw0.V1-.m0C.k0M.o0h0.y0Y2.i0Y4.m4F.V14.e2O.Z1O.X1_0.a0Y0.Z0t0.Hr0.2d0.Un0.f0W0.t1_0.t7p0.C8.u0t1.s1f2.s3r3.c3p2.s0j1.Jx0.3j0.Az1.l0l1.n1v0.z0I.t03.x0P.r0e0.j1m1.Y2V3.v3k6.l2X4.t1x4.n2l5.v1n2.b2n1.n0U.p1W0.W1A.t01.n0H.b0R.W0Z0.KZ0.Gg0.2g0.Ti1.c0e0.q3i1.c1y0.c1w1.a0V1.X0V3.C9.t4H.v2i0.h0V0.Sc0.Ee0.5X0.Tg0.Z1X0.c2V0.s5c0.q1s0.Z0w0.5o1.Co0.n1i3.4g0.HZ0.PJ.a0D.V2D",
  '\ue146':"!mKVy0.X1-.X1E.s0Q.i0d0.g0n0.Z0v0.i0l3.k29.o14.g4b0.w0Q.s0b0.g0j0.Z0r0.Jf1.6n0.Kh0.d0f0.p1n0.n7z0.g2f3.k3j3.e3p2.g0p0.Tv0.Jl2.Ip2.v0t1.z1Y1.l1K.h15.t0N._1o0.t1V2.z1q2.z5i9.h2v5.x1p3.z1_2.Y3W2.d1S.h1I.W12.l05.j0J.p0c0.Y0a0.Og0.Iw0.2i0.9q0.Pm0.w0w0.m3e1.q0e0.i1a2.X0w0.Hu0.A9.f29.j1F.j1V0.d0P.j0g0.Si0.Aq0.Bo0.m0y0.Z1Z0.c2V0.o5a0.k1k0.Pm0.-X1.Gc0.f1V3.8k0.7g0.Pe0.Z0R.k0F.g2F",
  '\ue147':"!eV0Zw0.V0-.TC.NM.DU.1f0.d0_3.m2a1.7X1.Z0e0.u4k0.o39.u2E.o1_0.TQ.NY0.Pz1.7l1.8b0._0h0.b1M.d0Y0.c1S.c0U.X0j0.NW1.5h1.Az4.9W4.Cj1.g2hB.Cr0.b0b0.Y0E.b01.Y0D.UT.Gc0.b1s7.t07.h18.j13.CK.X1f1.u2Y5.BW0.8l0.U_0.h0G.j07.OJ.KR.Y3u7.2e0.Lc0.t31.h04.8A.q2r7.5Y0.AY0.SS.Y0A.W05.OF.IN.j2a8.Ak0.x0B.6G.k1Y8.1S.If0._0O.h04.d0J.Og0.v0i8.7k0.c0Z0.d0a1.IX1.9q5.Cw4.7y0.Y0V0.2q0.MF.OC.K1.Y0W0.h2z0.8M.3I.R_0.c1l0.RW0.V0r0.7S.-v1.Eb0.Bd0.-r8.6Y5.8U.j1x1._0G.h0-.Y0D.n2k1.n0k0.Ug0.Ms0.6o1.Rk3.y0V3.o3i4.t3q4.Os0.2a1.Ji0.Z0g0.Z3u1.W6q4.Mo0.7q0.NV0.X0J.a05.c0C.i9l7.g0X2.s1a4.RT.X0B!ZGd4.d1Y0.f2C.CY0.KQ.t6v4.Y0U.-G.F2.u3g1.y3-.PT.V4c3.s0Z0.67.v0D.7R.AB.C-!p2nE.IQ.-S.DK.s12.LH.1a0.EH.z11!_Bh1.EE.4E.1I.FG.o1-.NH.-N.IJ.v1-!ZBY5.IQ.-Y0.DI.s14.LF.1g0.CJ.W21!_Bt0.IQ.-Y0.FI.q14.LF.3g0.CH.Y23!lCb1.IG.d0z0.Qt1.-t0.9h0.i0j0.Jo1.H9.JV0.No1.Ke1.IP.G1",
  '\ue148':"!XV0kx0.o0-.i0M.V0U.Rv0.y0m0.Z3Z0.q2J.a42.i1G.y0S.k0Y0.X0j0.V0z1.7v2.OW1.x0r0.w0Y1.e0Y2.3z1.8f4.7l4.8d1.e2bB.2f0.Gd0.OW0.Y0O.h0G.l02.h0F.d0T._0c1.x0k6.d0D.p06.68.c3t5.DY0.1d0.Eh0.MY0.Y0Q.f0E.b0-.Y09.Y0J.MP.n3m8.As0.85.t02.68.X2h6.3n0.Ef0.IQ.W1Y0.j0-.h0J.W0V0.So0.Y0_1.n0_0.Y16.v0P.QV0.GX0.t0i7.Az4.Ad0.f1x1.z0_0.x06.v0L.f3Z2.b1o1.Mm0.Ec1.7o2.He1.Tc1.e0i1.w2q3.z2u3.W0X1.6c0.3w0.TX1.e0k0.i1w0.Y4X3.QT.MX1.-Z0.Da0.Re0.c0R.i0D.u06.o0U.a7x5.y2Z6.Z0V0.i0H!aFt7.W0A.d18.d0r0.b2h1.X24.w3c3.3B.C3!vMl8.t1j0.OM.TY0.q0W0.Z1v1.2Z4.b0w0!o0_H.-p1.PZ0.Qk0!z4E.Qn0.8z0.L9.BR.9m0.AN",
  '\ue149':"!XV0Vz0.c0-.s0E.i1z0.c2X0.u4Z0.m21.e2C.y0G.Z1Y0.o0h0.c0t0.V0j2.7p2.I_1.b0t0.q0v1.Lx1.8n6.9l4.8_1.c2jB.6v0.Eb0._0l0.j0Y0.l0G.t06.p0B.r0R.b0d0.h0W0.v0G.b0-.j09.h0P.b0a0.d0Z1.l0b1.z0d0.n08.r05.f1g0.Y1h0.n1C.p0B.b0N._0a0.Uq0._1f1.h0Y0.x0I.n02.d1J.v2o1._1V1.p0e1.Mu0.Ei1.7k2.NV2.o0s2.u2y3._2y2.b0m1.Aq1.Bs0.X0X1.g1m1.r2V2.d0q0.Ki1.Hu1.c0q0.q0a0.V1F.X16.y0U.a6W5.k2V5.o0e0.u0H!f7zK.-8.92.29.8-"
}
for(const [c,path]of Object.entries(LETTERS))outlines['sans-700'][c]=[1000,path]
export const TAIRYO={pink:'#cf5c98',cyan:'#3a80aa',navy:'#39428f',yellow:'#dcd52c',ray:'#cb9d42',orange:'#d57145',red:'#c83a3e',gold:'#b98c3e',magenta:'#c9478c',white:'#f3f0f2',ink:'#26232c'}
const K=TAIRYO
// g は pen2d の2D描画。960×640の枠に、横長のままの絵を描く。
export function tairyo(g,fish){
  const P=(d,fill,line,w=4)=>{const p=new Path2D(d);if(line){g.strokeStyle=line;g.lineWidth=w;g.stroke(p)}if(fill){g.fillStyle=fill;g.fill(p)}}
  const big=(c,x,color)=>{g.font='700 320px sans-serif';g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle=color;g.fillText(c,x,500)}
  const text=(t,x,y,size,max,line=5,color=K.ink,edge=K.white)=>{g.font='900 '+size+'px serif';g.textAlign='center';g.textBaseline='middle'
    if(line){g.lineWidth=line;g.strokeStyle=edge;g.strokeText(t,x,y,max)}g.fillStyle=color;g.fillText(t,x,y,max)}
  const row=(t,x0,x1,y,size)=>[...t].forEach((c,i)=>text(c,x0+(x1-x0)*i/(t.length-1),y,size,undefined,9))
  // 熨斗の束。上に開いた帯、結び目、下へ垂れる帯。
  const noshi=(x,y,color)=>{
    g.save();g.translate(x,y)
    for(const d of ['M-16 40L-62 2L-34 -34L-6 30Z','M14 40L62 40L96 -14L58 -52L10 20Z','M-10 40Q-34 -20 -44 -50L-22 -74L-10 -66L0 30Z','M10 40Q14 -30 44 -70L30 -88L18 -80L2 -98L-14 -72Q-8 -20 -8 40Z','M-16 38Q-66 -10 -96 44L-60 78Q-40 30 -14 50Z'])P(d,color,K.white,4)
    for(const d of ['M-20 92Q-34 150 -58 196L-26 236L6 200Q14 140 2 92Z','M4 92Q22 160 74 214L44 254L-2 206Q-14 150 -8 92Z'])P(d,color,K.white,4)
    P('M-20 34H20V96H-20Z',color,K.white,3)
    for(let i=0;i<4;i++)P('M-21 '+(46+i*13)+'H21',null,K.white,5)
    for(const d of ['M-6 32Q-16 -20 -30 -60','M4 32Q8 -20 20 -76','M-4 98Q-16 160 -34 204','M6 98Q16 160 44 212'])P(d,null,'#fff8',2)
    g.restore()
  }
  g.fillStyle=fish?K.white:K.pink;g.fillRect(0,0,960,640)
  if(fish){
    g.fillStyle=K.ray
    for(let i=0;i<32;i++){const a=(i+.3)*Math.PI/16;g.beginPath();g.moveTo(490,345);g.arc(490,345,760,a,a+.103);g.fill()}
    noshi(134,152,K.magenta)
    // 波。左右の青い大波と、下の紺の流れ。
    const sea='M-10 484Q60 468 110 474Q170 470 196 446Q206 414 236 430Q246 412 262 424Q250 440 264 452Q282 448 292 462Q318 452 322 474Q312 492 300 482Q284 500 262 494Q288 520 372 516Q470 548 620 536Q760 530 812 470Q838 402 900 398Q940 396 970 410V650H-10Z'
    P(sea,'#2f77ad',K.white,9)
    P('M-10 540Q70 500 126 520Q92 552 104 600L-10 620Z',null,K.white,6)
    P('M836 520Q838 452 896 442Q872 470 884 500Q910 486 934 506Q900 520 898 552Q862 556 836 520Z','#39428f',K.white,6)
    P('M-10 588Q90 566 190 604Q360 636 520 604Q700 584 860 594Q920 596 970 578V650H-10Z',K.navy,K.white,6)
    for(let i=0;i<22;i++){const x=20+i*44;P('M'+x+' '+(606+i%3*4)+'q18 10 26 40',null,K.white,3.5)}
    for(const [x,y,r]of [[216,404,7],[240,398,5],[334,452,6],[342,470,4],[184,428,5],[310,440,4]]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=K.white;g.fill();g.beginPath();g.arc(x,y,r-2,0,7);g.fillStyle='#2f77ad';g.fill()}
    // 鯛。尾、胴、胸びれ、頭の順。
    P('M610 500Q640 474 660 486L704 474Q760 476 790 494Q742 502 700 528L660 516Q636 524 610 516Z',K.red,K.white,5)
    for(let i=0;i<6;i++)P('M'+(628+i*4)+' '+(498+i*2)+'L'+(664+i*8)+' '+(480+i*7),null,K.white,3)
    const body='M346 318Q332 380 348 440Q366 500 420 528Q520 546 612 528Q650 516 624 488Q580 410 528 380L500 330L440 356L390 312Z'
    P(body,K.red,K.white,7)
    g.save();g.clip(new Path2D(body))
    for(let j=0;j<20;j++)for(let i=0;i<24;i++){
      const x=332+i*14+(j%2)*7+j*1.5,y=318+j*12+Math.max(0,x-460)*.16
      if(y<356-Math.abs(x-420)*.5)continue
      P('M'+(x-6)+' '+(y-2)+'q2 9 8 7q6 -1 5 -9',null,K.white,3.6)
    }
    g.restore()
    P('M494 334Q520 290 584 312Q572 372 518 402Q500 384 494 334Z',K.white,K.white,4)
    for(let i=0;i<8;i++){const a=.02+i*.21,x=502+Math.cos(a)*82,y=314+Math.sin(a)*82;P('M504 '+(318+i*1.5)+'L'+x.toFixed(1)+' '+y.toFixed(1)+'L'+(x-9*Math.sin(a)-3).toFixed(1)+' '+(y+9*Math.cos(a)).toFixed(1)+'Z',K.red,null)}
    P('M440 158Q474 178 470 212Q480 236 498 222L506 206Q516 222 524 246L528 300Q512 324 478 322Q448 350 420 350Q392 330 344 312Q356 214 440 158Z',K.red,K.white,6)
    P('M452 160Q468 186 476 212M468 162Q476 188 484 210M482 168Q488 190 492 206',null,K.white,5)
    P('M518 214L524 184L534 176L528 226Z',K.red,K.white,3)
    P('M434 288Q498 286 512 238M434 288Q452 324 500 328M438 292Q470 306 522 298',null,K.white,6)
    for(const [r,c]of [[21,K.white],[17,K.red],[13,K.white],[8,K.ink],[3,K.white]]){g.beginPath();g.arc(430,238,r,0,7);g.fillStyle=c;g.fill()}
    text('歓',326,112,122,undefined,0);text('迎',588,114,122,undefined,0)
    row('石川県漁協輪島支所',172,768,566,66)
    big('\ue146',85,'#22304f');big('\ue145',85,K.white);big('\ue144',85,K.orange)
    big('\ue149',530,'#22304f');big('\ue148',530,K.white);big('\ue147',530,K.orange)
  }else{
    // 霞。丸い端の横帯を重ねる。
    const mist=[[[-40,-30,240,56],[-40,60,430,120],[-40,112,274,158]],[[455,-30,1000,84],[540,92,1000,146],[628,142,1000,192]]]
    for(const set of mist){for(const w of [8,0])for(const [a,b,c,d]of set){g.beginPath();g.roundRect(a-w,b-w,c-a+2*w,d-b+2*w,(d-b)/2+w);g.fillStyle=w?K.white:K.cyan;g.fill()}
      g.fillStyle=K.cyan;for(const [a,b,c,d]of set===mist[0]?[[-40,40,26,70],[-40,106,134,126]]:[[676,70,750,110],[800,126,1000,160]])g.fillRect(a,b,c-a,d-b)}
    noshi(64,250,K.gold)
    // 波
    P('M-10 560Q40 520 92 526Q70 552 84 566Q120 556 150 520Q168 470 224 446Q286 440 330 486Q372 500 384 540Q420 590 620 590Q690 560 640 548Q690 470 790 484Q850 410 970 396V650H-10Z',K.navy,K.white,9)
    P('M196 566Q210 512 280 520Q330 528 340 566Q400 596 470 596L640 592Q680 520 760 500Q716 520 742 536Q820 460 920 462Q870 520 800 560Q740 600 640 610L240 604Q190 596 196 566Z','#d18bb8',K.white,6)
    P('M150 516Q190 452 240 456Q230 474 262 478Q300 484 330 520Q340 540 316 534Q250 500 180 536Z',K.navy,K.white,6)
    P('M330 502Q366 512 378 538L362 548Q346 520 320 512Z',K.navy,K.white,5)
    P('M646 552Q668 510 712 498Q690 520 668 556Z',K.navy,K.white,4)
    for(let i=0;i<9;i++)P('M'+(968-i*2)+' '+(424+i*18)+'Q'+(900-i*8)+' '+(500+i*13)+' '+(700-i*38)+' '+(610+i*4),null,K.white,5)
    for(let i=0;i<7;i++)P('M'+(150-i*22)+' '+(552+i*3)+'Q'+(70-i*14)+' '+(588+i*4)+' '+(150-i*10)+' '+(630+i*3),null,K.white,5)
    P('M120 622Q400 604 720 624',null,K.white,5)
    P('M866 402Q900 350 960 330M880 430Q916 380 960 362M900 340Q930 316 960 300',null,K.navy,9)
    // 宝船。帆、旗、金の船体と宝。
    P('M432 300V350M470 220V345M508 236V345M540 262V345',null,'#e07aa2',2.5)
    P('M480 288Q500 278 512 290L530 298L508 312Q492 316 480 288Z',K.red,'#e9b04a',2)
    P('M362 352Q372 330 560 344L572 440Q460 452 366 452Z',K.red,K.gold,6)
    P('M366 350q-10 26 2 48q-10 26 0 50M382 352V446',null,K.gold,4)
    P('M368 500Q420 476 440 458Q470 440 506 452Q560 452 600 484Q622 500 612 556H372Q360 528 368 500Z',K.gold,'#8a5f28',4)
    P('M430 500Q444 462 484 458Q520 470 512 500M470 480Q560 480 606 552M392 548Q430 520 452 494M452 494L470 552M500 520Q548 512 590 524M520 540H600M404 530L430 552',null,'#7c5222',5)
    for(const [x,y,r]of [[462,482,13],[508,474,10],[542,490,9],[572,506,8],[540,528,7],[420,522,9]]){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#d8b25a';g.fill();g.strokeStyle='#7c5222';g.lineWidth=3;g.stroke()}
    text('宝',474,402,96,132,10)
    // 右上の縦の札。弓なりの赤い帯。
    P('M772 96L854 60Q944 200 896 372L806 350Q846 214 772 96Z',K.red,K.white,6)
    P('M782 100L850 70Q930 206 888 360L816 343Q852 214 782 100Z',null,K.ink,2.5)
    g.save();g.translate(850,140);g.rotate(-.3);text('歓',0,0,72,undefined,6);g.restore()
    g.save();g.translate(868,292);g.rotate(.06);text('迎',0,0,72,undefined,6);g.restore()
    row('石川県漁協輪島支所',128,742,578,62)
    big('\ue141',85,'#33181f');big('\ue140',85,K.yellow)
    big('\ue143',530,'#33181f');big('\ue142',530,K.yellow)
  }
}
