// three.js の法線・包囲箱・包囲球の計算を、頂点ごとの一時オブジェクトと関数呼び出し無しで行う。
// 式と計算の順序は three.js r187 と同じで、結果は1ビットも変わらない。
// 扱うのは会場の大半を占める Float32Array の位置だけ。それ以外の形は元の処理に任せる。
const plain=a=>a?.array instanceof Float32Array&&a.itemSize===3&&!a.normalized&&!a.isInterleavedBufferAttribute
export function quickGeometry({BufferGeometry,BufferAttribute,Box3,Sphere}){
  const P=BufferGeometry.prototype
  if(P.quick)return
  const {computeVertexNormals,normalizeNormals,computeBoundingSphere,computeBoundingBox}=P
  P.quick=true
  const min=[0,0,0],max=[0,0,0]
  function extent(v,n){
    let ax=Infinity,ay=Infinity,az=Infinity,bx=-Infinity,by=-Infinity,bz=-Infinity
    for(let i=0;i<n;i+=3){
      const x=v[i],y=v[i+1],z=v[i+2]
      ax=Math.min(ax,x);ay=Math.min(ay,y);az=Math.min(az,z)
      bx=Math.max(bx,x);by=Math.max(by,y);bz=Math.max(bz,z)
    }
    min[0]=ax;min[1]=ay;min[2]=az;max[0]=bx;max[1]=by;max[2]=bz
  }
  P.computeBoundingBox=function(){
    const p=this.attributes.position
    if(!plain(p)||this.morphAttributes.position)return computeBoundingBox.call(this)
    extent(p.array,p.count*3)
    // 値が壊れているときの警告は元の処理が出す。
    if(min[0]!==min[0]||min[1]!==min[1]||min[2]!==min[2])return computeBoundingBox.call(this)
    this.boundingBox??=new Box3()
    this.boundingBox.min.fromArray(min)
    this.boundingBox.max.fromArray(max)
  }
  P.computeBoundingSphere=function(){
    const p=this.attributes.position
    if(!plain(p)||this.morphAttributes.position)return computeBoundingSphere.call(this)
    const v=p.array,n=p.count*3
    extent(v,n)
    const empty=max[0]<min[0]||max[1]<min[1]||max[2]<min[2]
    const x=empty?0:(min[0]+max[0])*.5,y=empty?0:(min[1]+max[1])*.5,z=empty?0:(min[2]+max[2])*.5
    let far=0
    for(let i=0;i<n;i+=3){
      const a=x-v[i],b=y-v[i+1],c=z-v[i+2]
      far=Math.max(far,a*a+b*b+c*c)
    }
    if(far!==far)return computeBoundingSphere.call(this)
    this.boundingSphere??=new Sphere()
    this.boundingSphere.center.set(x,y,z)
    this.boundingSphere.radius=Math.sqrt(far)
  }
  P.normalizeNormals=function(){
    const normal=this.attributes.normal
    if(!plain(normal))return normalizeNormals.call(this)
    const v=normal.array
    for(let i=0,n=normal.count*3;i<n;i+=3){
      const x=v[i],y=v[i+1],z=v[i+2],s=1/(Math.sqrt(x*x+y*y+z*z)||1)
      v[i]=x*s;v[i+1]=y*s;v[i+2]=z*s
    }
  }
  P.computeVertexNormals=function(){
    const p=this.attributes.position,index=this.index
    let old=this.attributes.normal
    if(!plain(p)||index&&(index.isInterleavedBufferAttribute||index.normalized||index.itemSize!==1))return computeVertexNormals.call(this)
    if(!old||old.count!==p.count){
      old=new BufferAttribute(new Float32Array(p.count*3),3)
      this.setAttribute('normal',old)
    }else if(plain(old))old.array.fill(0,0,old.count*3)
    else return computeVertexNormals.call(this)
    const v=p.array,o=old.array
    if(index){
      const order=index.array
      for(let k=0,n=index.count;k<n;k+=3){
        const a=order[k]*3,b=order[k+1]*3,c=order[k+2]*3
        const bx=v[b],by=v[b+1],bz=v[b+2]
        const cx=v[c]-bx,cy=v[c+1]-by,cz=v[c+2]-bz,ax=v[a]-bx,ay=v[a+1]-by,az=v[a+2]-bz
        const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax
        // 同じ頂点を2度使う三角形でも元と同じ値になるよう、3点を読んでから書く。
        const px=o[a]+x,py=o[a+1]+y,pz=o[a+2]+z,qx=o[b]+x,qy=o[b+1]+y,qz=o[b+2]+z,rx=o[c]+x,ry=o[c+1]+y,rz=o[c+2]+z
        o[a]=px;o[a+1]=py;o[a+2]=pz
        o[b]=qx;o[b+1]=qy;o[b+2]=qz
        o[c]=rx;o[c+1]=ry;o[c+2]=rz
      }
    }else for(let a=0,n=p.count*3;a<n;a+=9){
      const b=a+3,c=a+6
      const bx=v[b],by=v[b+1],bz=v[b+2]
      const cx=v[c]-bx,cy=v[c+1]-by,cz=v[c+2]-bz,ax=v[a]-bx,ay=v[a+1]-by,az=v[a+2]-bz
      const x=cy*az-cz*ay,y=cz*ax-cx*az,z=cx*ay-cy*ax
      o[a]=o[b]=o[c]=x;o[a+1]=o[b+1]=o[c+1]=y;o[a+2]=o[b+2]=o[c+2]=z
    }
    this.normalizeNormals()
    old.needsUpdate=true
  }
}
