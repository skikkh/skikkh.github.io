// 会期点群06OC95982A・06OC95894E。柱脚X,Z、傾き、下端半径、テーパー、上端。
// 灯体は柱軸相対のX,Z、高さ、半径、長さ、XからZへの方位、水平からの俯角。
import * as T from './lib/three.module.min.js'
import {incandescent} from './fixtures.js'
import {contacts} from './contacts.js'

const columns=[{"id":2038,"foot":[-212.70628,136.45462,0.00324,0.00292,0.14792,-0.00896,9.959],"box":[-0.07038,0.24263,1.4535,0.27156,0.507,0.16118,1.85735],"heads":[[-0.2578,-0.10754,7.57739,0.06042,0.32495,-2.09581,1.01317],
  [-0.09104,0.26728,7.93333,0.06069,0.31525,2.19406,1.04615],
  [0.26854,0.08002,8.27657,0.06148,0.29772,0.08599,1.05823],
  [0.09013,-0.25474,8.62874,0.06037,0.32408,-1.05081,1.05793],
  [-0.26463,-0.07399,8.97363,0.06123,0.3079,-3.16443,1.01698],
  [-0.05775,0.25964,9.32119,0.06134,0.30799,1.17356,1.01577]],"flag":[[2.79,0.026,0.063,0.102,0.123,0.176,0.2,0.166],
  [2.98,0.031,0.058,0.09,0.122,0.151,0.184,0.144],
  [3.17,0.032,0.053,0.086,0.119,0.143,0.165,0.144],
  [3.36,0.032,0.053,0.085,0.118,0.142,0.161,0.144],
  [3.55,0.033,0.056,0.081,0.115,0.144,0.159,0.136],
  [3.74,0.037,0.056,0.081,0.107,0.137,0.153,0.136],
  [3.93,0.039,0.057,0.084,0.106,0.132,0.146,0.141],
  [4.12,0.03,0.057,0.083,0.108,0.131,0.152,0.173],
  [4.31,0.028,0.055,0.079,0.109,0.136,0.157,0.183]],"tone":[[[101,94,95],
  [127,109,103],
  [132,118,114],
  [137,127,128],
  [147,139,139],
  [151,142,134],
  [144,134,127]],
  [[117,104,101],
  [132,108,100],
  [127,107,103],
  [136,117,113],
  [156,131,115],
  [160,146,126],
  [153,141,129]],
  [[136,116,113],
  [137,118,113],
  [136,116,115],
  [138,109,109],
  [156,126,102],
  [161,137,115],
  [151,137,125]],
  [[139,105,96],
  [147,113,96],
  [168,125,107],
  [148,127,108],
  [159,147,120],
  [169,145,114],
  [157,142,127]],
  [[149,124,108],
  [164,131,111],
  [165,136,114],
  [176,153,120],
  [195,173,124],
  [175,157,120],
  [159,143,128]],
  [[149,117,108],
  [161,126,106],
  [167,132,108],
  [171,151,116],
  [183,156,119],
  [190,165,121],
  [165,152,128]],
  [[157,125,109],
  [165,127,105],
  [172,131,104],
  [178,144,107],
  [180,156,114],
  [182,162,121],
  [169,156,128]],
  [[157,126,114],
  [171,129,115],
  [179,137,115],
  [194,160,117],
  [192,167,122],
  [188,167,125],
  [189,177,141]],
  [[140,127,124],
  [174,155,148],
  [182,163,155],
  [189,173,163],
  [185,172,159],
  [185,175,160],
  [184,179,170]]],"arm":4.406},
{"id":1697,"foot":[478.24242,-54.51281,0.0021,-0.0015,0.14577,-0.00879,9.791],"box":[-0.01457,0.2529,1.259,0.26838,0.508,0.15677,1.62295],"heads":[[-0.04594,0.28599,7.44054,0.0626,0.31441,1.75691,0.82032],
  [0.28013,0.03937,7.76848,0.06281,0.30274,-0.19932,0.90048],
  [0.02581,-0.27506,8.1085,0.05941,0.32945,-2.15538,0.69931],
  [-0.26516,-0.01019,8.46355,0.06164,0.30641,2.35962,0.7657],
  [-0.0159,0.25875,8.7812,0.06084,0.31203,0.85282,1.07991],
  [0.23381,-0.003,9.12036,0.06221,0.29261,-1.38567,1.02317]],"flag":[[2.66,-0.006,-0.018,0.002,-0.018,0.017,0.031,0.013],
  [2.848,-0.003,-0.015,-0.016,-0.002,0.011,0.033,0.032],
  [3.035,-0.032,-0.016,-0.002,-0.001,0.025,0.023,0.031],
  [3.222,-0.01,-0.017,-0.019,0.015,0.03,0.014,0.034],
  [3.41,-0.001,0.003,-0.005,0.016,0.025,0.018,0.026],
  [3.598,-0.005,0.01,0.01,0.008,0.014,0.021,0.028],
  [3.785,-0.004,0.005,0.009,0.011,0.014,0.025,0.025],
  [3.972,-0.006,0.002,0.008,0.009,0.011,0.017,0.026],
  [4.16,-0.001,0.005,0.008,0.015,0.018,0.02,0.025]],"tone":[[[48,50,50],
  [80,84,81],
  [86,100,104],
  [84,92,92],
  [78,86,80],
  [81,82,76],
  [79,77,67]],
  [[67,65,59],
  [84,84,66],
  [70,71,54],
  [72,83,58],
  [73,75,58],
  [83,81,74],
  [91,91,81]],
  [[82,78,81],
  [152,143,128],
  [100,100,107],
  [108,127,128],
  [81,77,89],
  [92,95,90],
  [94,99,91]],
  [[81,79,79],
  [97,94,100],
  [97,99,104],
  [135,150,180],
  [99,108,124],
  [96,100,100],
  [99,102,95]],
  [[74,66,70],
  [98,92,96],
  [105,106,114],
  [106,103,109],
  [108,111,109],
  [99,107,113],
  [101,106,107]],
  [[59,47,55],
  [131,77,86],
  [139,118,116],
  [127,117,107],
  [127,116,107],
  [97,98,93],
  [100,98,96]],
  [[79,54,65],
  [124,75,85],
  [127,92,102],
  [128,102,107],
  [127,108,103],
  [109,92,83],
  [97,86,79]],
  [[59,55,62],
  [98,85,94],
  [104,92,98],
  [103,94,99],
  [108,95,98],
  [103,96,90],
  [94,92,85]],
  [[54,56,56],
  [74,76,73],
  [97,99,93],
  [91,94,83],
  [90,92,78],
  [88,88,75],
  [89,90,75]]],"arm":4.209}]
export function plazaLampBlocked(x,z){
  for(const {foot:[px,pz,dx,dz,r],box:[u,v,y,w,,d,a]} of columns){
    if(Math.abs(x-px)>.63||Math.abs(z-pz)>.63)continue
    if((x-px)**2+(z-pz)**2<(r+.19)**2)return true
    const i=x-px-u-dx*y,j=z-pz-v-dz*y,c=Math.cos(a),s=Math.sin(a)
    const l=Math.max(0,Math.abs(i*c+j*s)-d*.5),b=Math.max(0,Math.abs(i*s-j*c)-w*.5)
    if(l*l+b*b<.19**2)return true
  }
  return false
}

export function plazaLamps(scene,light,nav,batch){
  const paint=(tint=[1,1,1],vertex=false)=>{
    const m=light.material(5,null,tint,vertex)
    // 同形の西ゲート外と同様に、筒自身の照り返しと舗装用の雨だれを避ける。
    m.fragmentShader=m.fragmentShader.replace('if((kind==9||kind==10','if((kind==5||kind==9||kind==10')
      .replace('vec3 nearLight=nearFixtures(', 'vec3 nearLight=(1.-smoothstep(4.6,7.1,P.y))*nearFixtures(')
      .replace('base=weathered(base,n,P,dist,sampleGrit);','base*=1.-.072*exp(-2.8*max(P.y,0.));')
    return m
  }
  const steel=paint(),shaftFinish=paint([.226,.233,.27]),cloth=paint([1,1,1],true)
  const diffuser=incandescent(light,[1,.791,.551],1.56,.32)
  const round=new T.CylinderGeometry(.5,.5,1,20)
  const scans=columns.map(({id,foot:[x,z,dx,dz,r,dr,top],box,heads,flag,tone,arm})=>{
    const g=new T.Group(),floor=nav.ground(x,z)
    g.name='広場の六灯・'+id
    scene.add(g)
    const center=(h,u=0,v=0)=>new T.Vector3(x+dx*h+u,floor+h,z+dz*h+v)
    const foot=contacts(g)
    foot(x,z,2*r,2*r,.47,0,floor+.002,.159)
    foot.add()
    const bar=batch(g,steel),tube=batch(g,steel,round),lens=batch(g,diffuser,round)
    const profile=[[0,0],[r,0],[r+.04*dr,.04],[r+dr*(top-.04),top-.04],[r+dr*top,top],[0,top]]
    const body=new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),28)
    const pos=body.attributes.position
    for(let i=0;i<pos.count;i++){
      const h=pos.getY(i)
      pos.setXYZ(i,pos.getX(i)+dx*h,h,pos.getZ(i)+dz*h)
    }
    body.computeVertexNormals()
    const shaft=new T.Mesh(body,shaftFinish)
    shaft.name='テーパー支柱'
    shaft.position.set(x,floor,z)
    g.add(shaft)
    const [u,v,H,w,b,d,a]=box
    const land=center(H,u,v)
    bar(land.x,land.y,land.z,d,b,w,0x343640,-a)
    for(const y of [H-b*.34,H+b*.34])tube.bar(center(y),center(y,u,v),.035,0x30333d)

    // 幕は測量した9段の断面と色の中央値。印刷図柄は復元しない。
    const xyz=[],rgb=[],tri=[]
    for(const [i,[h,...offset]] of flag.entries()){
      for(let j=0;j<7;j++){
        const t=i*7+j
        xyz.push(...center(h,offset[j],-.139-.668*j/6).toArray())
        rgb.push(...tone[i][j].map(k=>k/255))
        if(i&&j)tri.push(t-8,t-7,t,t-8,t,t-1)
      }
    }
    const plane=new T.BufferGeometry()
    plane.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    plane.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    plane.setIndex(tri)
    plane.computeVertexNormals()
    const fabric=new T.Mesh(plane,cloth)
    fabric.name='幟の断面'
    g.add(fabric)
    const edge=(j,i=8)=>new T.Vector3().fromArray(xyz,3*(i*7+j))
    const head=j=>center(arm,flag[8][j+1],-.139-.668*j/6)
    tube.bar(center(arm),head(6),.024,0x30333d)
    for(const j of [0,6])tube.bar(head(j),edge(j),.011,0x30333d)
    for(let i=0;i<6;i++)tube.bar(edge(i,0),edge(i+1,0),.012,0x30333d)
    for(const [u,v,h,r,len,az,down] of heads){
      const axis=new T.Vector3(Math.cos(az)*Math.cos(down),-Math.sin(down),Math.sin(az)*Math.cos(down))
      const at=t=>center(h,u,v).addScaledVector(axis,t)
      const joint=at(-.038),tip=at(len*.5)
      tube.bar(center(joint.y-floor),joint,.028,0x30333d)
      tube.bar(at(-len*.5),tip,2*r,0x555965)
      tube.bar(at(len*.5-.026),tip,2.06*r,0x272a33)
      lens.bar(tip,at(len*.5+.005),1.73*r,0xfffcf6)
      // 照度・光度分布の実測値は未確認。同形柱の表示係数を共用。
      const power=h*h*.637/6
      light.rig.line(tip.toArray(),at(len*.5+.025).toArray(),[power,power*.791,power*.551],h*2.103,.833,.978,axis.toArray())
    }
    bar.add().name='側箱'
    tube.add().name='灯筒と金具'
    lens.add().name='六面のレンズ'
    return {x,z,g}
  })
  return eye=>{
    for(const {x,z,g} of scans)g.visible=(eye.x-x)**2+(eye.z-z)**2<151**2&&eye.y<67
  }
}
