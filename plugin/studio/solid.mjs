// Right-handed world. Y up. Distances are in model units. All surfaces go
// through a perspective z buffer and a separate orthographic light camera.
import {glyphs} from './ink.mjs'
export const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],tau=Math.PI*2
export const add=(a,b,t=1)=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t]
export const mul=(a,t)=>[a[0]*t,a[1]*t,a[2]*t]
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const cross=([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
export const unit=p=>mul(p,1/(Math.hypot(...p)||1))
export const sat=t=>Math.max(0,Math.min(1,t))
export const curve=t=>sat(t)**3*(10+sat(t)*(-15+6*sat(t)))
export const step=(t,a,b)=>curve((t-a)/(b-a))
const basis=axis=>unit(cross(Math.abs(axis[2])<.9?Z:Y,axis))

export function geometry(font='stroke'){
  const points=[],faces=[],anchors={},names=['table']
  let object=0
  function part(name){
    if(!names.includes(name))names.push(name)
    object=names.indexOf(name)
  }
  function mark(name,p){anchors[name]=p}
  function face(a,b,c,mat){faces.push([a,b,c,mat,object])}
  function vertex(p,n){return points.push([p,n])-1}
  function strip(a,b,mat){
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      face(a[i],a[j],b[j],mat);face(a[i],b[j],b[i],mat)
    }
  }
  function revolve(center,axis,profile,mat,count=48){
    const u=basis(axis),v=cross(axis,u)
    const spokes=Array.from({length:count},(_,i)=>add(mul(u,Math.cos(i*tau/count)),v,Math.sin(i*tau/count)))
    for(let j=1;j<profile.length;j++){
      const [r0,h0]=profile[j-1],[r1,h1]=profile[j]
      const r=h1-h0,axial=r0-r1
      const dir=spokes.map(s=>unit(add(mul(s,r),axis,axial)))
      function ring(radius,h){
        const base=add(center,axis,h)
        return spokes.map((s,i)=>vertex(add(base,s,radius),dir[i]))
      }
      strip(ring(r0,h0),ring(r1,h1),mat)
    }
  }
  function rod(a,b,r,material,count=16,bevel=0){
    const delta=add(b,a,-1),h=Math.hypot(...delta)
    if(h<.00001)return
    const e=Math.min(bevel,r*.8,h*.4)
    const profile=e?[[0,0],[r-e,0],[r,e],[r,h-e],[r-e,h],[0,h]]:[[0,0],[r,0],[r,h],[0,h]]
    revolve(a,mul(delta,1/h),profile,material,count)
  }
  function block(center,size,mat,radius=.025,bevel=.015,axis=Y,right=X){
    const [w,h,d]=size.map(s=>s/2),deep=cross(right,axis)
    const rad=Math.min(w,d,radius),bev=Math.min(rad*.9,h*.8,bevel)
    const pos=(x,y,z)=>add(add(mul(right,x),axis,y),deep,z)
    const outline=[]
    for(let i=0;i<4;i++){
      const x=(i===0||i===3?1:-1)*(w-rad),z=(i<2?1:-1)*(d-rad)
      const steps=rad>.04?7:2
      for(let j=0;j<=steps;j++){
        const t=(i+j/steps)*Math.PI/2
        outline.push([x,z,Math.cos(t),Math.sin(t)])
      }
    }
    const ring=(dy,r,tilt)=>outline.map(([x,z,nx,nz])=>vertex(add(center,pos(x+nx*r,dy,z+nz*r)),
      pos(nx*Math.cos(tilt),Math.sin(tilt),nz*Math.cos(tilt))))
    const low=ring(-h+bev,rad,0),high=ring(h-bev,rad,0)
    strip(low,high,mat)
    for(const s of [-1,1]){
      const lid=ring(h*s,rad-bev,s*Math.PI/2)
      if(bev>0){
        const mid=ring((h-.293*bev)*s,rad-.293*bev,s*Math.PI/4)
        strip(s>0?high:low,mid,mat);strip(mid,lid,mat)
      }
      const centerPoint=vertex(add(center,axis,h*s),mul(axis,s))
      for(let i=0;i<lid.length;i++)face(centerPoint,lid[i],lid[(i+1)%lid.length],mat)
    }
  }
  function polygon(pts,normal,mat){
    const ids=pts.map(p=>vertex(p,normal))
    for(let i=2;i<ids.length;i++)face(ids[0],ids[i-1],ids[i],mat)
  }
  // A pigment stroke sits on an actual plane. The plane participates in
  // depth and light tests, including text seen through an articulated part.
  function label(str,origin,x,up,height,mat,weight=.132){
    const normal=cross(x,up)
    const narrow=font==='condensed'
    if(narrow)weight*=.82
    const at=(u,v)=>add(add(origin,x,height*u*(narrow?.72:1)),up,height*v)
    for(let i=0;i<str.length;i++){
      if(str[i]===' ')continue
      const left=(i-(str.length-1)*.5)*.98-.34
      for(const chain of glyphs[str[i]].split('|')){
        let prev
        for(const p of chain.split(' ')){
          const next=at(left+p[0]*.68/6,.5-p[1]/8)
          if(prev){
            const delta=add(next,prev,-1),side=mul(unit(cross(normal,delta)),height*weight*.5)
            const forward=mul(unit(delta),height*weight*.42)
            const a=add(prev,forward,-1),b=add(next,forward)
            polygon([add(a,side),add(a,side,-1),add(b,side,-1),add(b,side)],normal,mat)
          }
          prev=next
        }
      }
    }
  }
  return {points,faces,names,anchors,part,mark,rod,block,revolve,polygon,label}
}

function camera(eye,target,width,height,focal,shift=0){
  const z=unit(add(eye,target,-1)),x=unit(cross(Y,z)),y=cross(z,x)
  const project=p=>{
    const q=add(p,eye,-1),depth=-dot(q,z)
    if(depth<=.01)throw Error('Geometry crossed the camera')
    return [width/2+focal*dot(q,x)/depth,height*(.5+shift)-focal*dot(q,y)/depth,1/depth]
  }
  return {x,y,z,eye,project,focal}
}

function pass(mesh,w,h,project,shadow=false){
  const z=new Float32Array(w*h)
  if(shadow)z.fill(-100)
  const nx=shadow?null:new Float32Array(w*h),ny=shadow?null:new Float32Array(w*h),nz=shadow?null:new Float32Array(w*h)
  const ids=shadow?null:new Uint16Array(w*h),materials=shadow?null:new Uint16Array(w*h)
  const p=mesh.points.map(([point,normal])=>{
    const [u,v,d]=project(point)
    return [u,v,d,normal[0]*d,normal[1]*d,normal[2]*d]
  })
  for(const [aa,bb,cc,mat,id] of mesh.faces){
    const a=p[aa],b=p[bb],c=p[cc]
    const ax=a[0],ay=a[1],bx=b[0]-ax,by=b[1]-ay,cx=c[0]-ax,cy=c[1]-ay
    const area=bx*cy-by*cx
    if(Math.abs(area)<.000001)continue
    const left=Math.max(0,Math.ceil(Math.min(ax,b[0],c[0])-.5)),right=Math.min(w-1,Math.floor(Math.max(ax,b[0],c[0])-.5))
    const top=Math.max(0,Math.ceil(Math.min(ay,b[1],c[1])-.5)),bottom=Math.min(h-1,Math.floor(Math.max(ay,b[1],c[1])-.5))
    if(left>right||top>bottom)continue
    const du=cy/area,dv=-by/area
    for(let j=top;j<=bottom;j++){
      let u=(left+.5-ax)*du-(j+.5-ay)*cx/area
      let v=(left+.5-ax)*dv+(j+.5-ay)*bx/area
      for(let x=left,k=j*w+left;x<=right;x++,k++,u+=du,v+=dv){
        const r=1-u-v
        if(u<-.0000001||v<-.0000001||r<-.0000001)continue
        const depth=a[2]*r+b[2]*u+c[2]*v
        if(z[k]>=depth)continue
        z[k]=depth
        if(shadow)continue
        nx[k]=a[3]*r+b[3]*u+c[3]*v
        ny[k]=a[4]*r+b[4]*u+c[4]*v
        nz[k]=a[5]*r+b[5]*u+c[5]*v
        ids[k]=id;materials[k]=mat
      }
    }
  }
  return {z,nx,ny,nz,ids,materials}
}

const light=unit([-.74,1.25,.78]),lx=unit(cross(Y,light)),ly=cross(light,lx)
const mapSize=640,scale=mapSize/8
const lamp=p=>[mapSize/2+scale*dot(p,lx),mapSize/2-scale*dot(p,ly),dot(p,light)]
function occlusion(map,x,y,z,bias){
  const u=mapSize/2+scale*(x*lx[0]+y*lx[1]+z*lx[2])|0
  const v=mapSize/2-scale*(x*ly[0]+y*ly[1]+z*ly[2])|0
  if(u<5||v<5||u>=mapSize-5||v>=mapSize-5)return 0
  const k=v*mapSize+u,depth=x*light[0]+y*light[1]+z*light[2]+bias
  let count=0
  for(let b=-2;b<=2;b++){
    const i=k+b*mapSize
    count+=(map[i-2]>depth)+(map[i-1]>depth)+(map[i]>depth)+(map[i+1]>depth)+(map[i+2]>depth)
  }
  return count/25
}
const clip=q=>Math.max(0,Math.min(255,q+.5))
// At small preview sizes a pixel centre can fall across a joint from the
// intended anchor. Keep both readings. Intersect the exact camera ray in
// normalized picture space, independent of the size of the raster.
function probe(mesh,view,w,h){
  const {project}=camera(view.eye,view.target,1,h/w,view.focal,view.shift)
  const points=mesh.points.map(([point])=>project(point))
  return Object.fromEntries(Object.entries(mesh.anchors).map(([id,point])=>{
    const [x,y]=project(point)
    let nearest=0,part=0
    for(const [aa,bb,cc,,object] of mesh.faces){
      const a=points[aa],b=points[bb],c=points[cc]
      if(x<Math.min(a[0],b[0],c[0])||x>Math.max(a[0],b[0],c[0])||
        y<Math.min(a[1],b[1],c[1])||y>Math.max(a[1],b[1],c[1]))continue
      const bx=b[0]-a[0],by=b[1]-a[1],cx=c[0]-a[0],cy=c[1]-a[1]
      const area=bx*cy-by*cx
      if(Math.abs(area)<1e-14)continue
      const u=((x-a[0])*cy-(y-a[1])*cx)/area,v=((y-a[1])*bx-(x-a[0])*by)/area
      if(u<0||v<0||u+v>1)continue
      const q=a[2]*(1-u-v)+b[2]*u+c[2]*v
      if(q>nearest){nearest=q;part=object}
    }
    return [id,mesh.names[part]]
  }))
}
export function photograph(mesh,materials,view,w,h){
  const {eye,target,focal}=view
  const cam=camera(eye,target,w,h,focal*w,view.shift)
  const stage=mesh.stage
  const shadow=pass(mesh,mapSize,mapSize,stage?p=>lamp([p[0]-4,p[1],p[2]].map(s=>s*.52)):lamp,true).z
  const shadeAt=stage?(x,y,t,bias)=>occlusion(shadow,(x-4)*.52,y*.52,t*.52,bias):(
    (x,y,t,bias)=>occlusion(shadow,x,y,t,bias))
  const {z,nx,ny,nz,ids,materials:mat}=pass(mesh,w,h,cam.project)
  if(mesh.sensor)mesh.sensor({z,ids,names:mesh.names})
  const buf=Buffer.allocUnsafe(w*h*3),f=cam.focal,dx=cam.x,dy=cam.y,dz=cam.z
  const counts=mesh.names.map(()=>0)
  let floorShadow=0,occluded=0,seed=12345
  for(let j=0,k=0,l=0;j<h;j++){
    const sy=(h*(.5+(view.shift??0))-.5-j)/f
    for(let i=0;i<w;i++,k++){
      const sx=(i+.5-w/2)/f
      const vx=dz[0]-sx*dx[0]-sy*dy[0],vy=dz[1]-sx*dx[1]-sy*dy[1],vz=dz[2]-sx*dx[2]-sy*dy[2]
      const surface=z[k]>0
      const d=surface?1/z[k]:eye[1]/Math.max(.0001,vy)
      const x=eye[0]-d*vx,y=surface?eye[1]-d*vy:0,t=eye[2]-d*vz
      seed=(Math.imul(1664525,seed)+1013904223)>>>0
      const grain=(seed/4294967296-.5)
      counts[ids[k]]++
      if(!surface){
        const r=(stage?Math.min(x*x,(x-4)**2,(x-8)**2):x*x)+t*t
        const shade=r<24?shadeAt(x,y,t,.016)*sat((24-r)*.125):0
        if(shade>.5)floorShadow++
        const lightPool=1/(1+.19*r)
        const foot=1/(1+.13*r**4)
        const a=(1-shade*.57)*(1-.79*foot)
        const level=(.11+.89*lightPool)*a
        const surfaceGrain=grain*7
        buf[l++]=clip(6+level*51+surfaceGrain)
        buf[l++]=clip(10+level*65+surfaceGrain)
        buf[l++]=clip(14+level*77+surfaceGrain)
        continue
      }
      const inv=1/Math.sqrt(nx[k]*nx[k]+ny[k]*ny[k]+nz[k]*nz[k]||1)
      const a=nx[k]*inv,b=ny[k]*inv,c=nz[k]*inv
      const facing=sat((a*vx+b*vy+c*vz)/Math.sqrt(1+sx*sx+sy*sy))
      const ndl=sat(a*light[0]+b*light[1]+c*light[2])
      const shade=ndl>.01?shadeAt(x,y,t,.018+.037*(1-ndl)):0
      if(shade>.6)occluded++
      const material=materials[mat[k]],m=material[3],rough=material[4]
      const invView=1/Math.sqrt(1+sx*sx+sy*sy)
      const rx=2*facing*a-vx*invView,ry=2*facing*b-vy*invView,rz=2*facing*c-vz*invView
      const fresnel=(1-facing)**4
      const rim=sat(.51*a+.45*b-.73*c)
      const key=sat(rx*light[0]+ry*light[1]+rz*light[2])
      const bounce=.32+.18*b+.07*rim
      const direct=ndl*(1-shade*.81)
      // The long soft boxes on either side give polished edges readable
      // reflections even when the surface normal turns away from the key.
      const stripe=sat(1-Math.abs(rx+.64)/(rough*.46+.089))*sat(.69+.68*ry)
      const strip2=sat(1-Math.abs(rz+.47)/(.085+rough*.30))*sat(rx+.6)
      const glint=key**(12+100*(1-rough))*(1-shade*.88)
      const metallic=.3+.36*ry+.8*stripe+.72*strip2+.38*rim
      // A short screen-space contact term only darkens recessed fragments.
      // Ignore remote occluders and the background.
      let nearby=0
      const s=Math.max(1,Math.round(w/174))
      if(i>4*s&&i<w-4*s&&j>4*s&&j<h-4*s){
        for(let r=s;r<=s*4;r*=2){
          const distance=r*d/f
          const du=k+r,dv=k+r*w
          const aa=d-1/z[du],bb=d-1/z[k-r],cc=d-1/z[dv],dd=d-1/z[k-r*w]
          nearby+=sat(aa/distance-.77)*sat(1-aa*1.85)+sat(bb/distance-.77)*sat(1-bb*1.85)
          nearby+=sat(cc/distance-.77)*sat(1-cc*1.85)+sat(dd/distance-.77)*sat(1-dd*1.85)
        }
      }
      const ambient=(.68+.32*sat(y*4))*(1-.042*nearby)
      const reflect=m*(metallic+.45*direct)+(.68*direct+bounce)*(1-m)
      const value=material[5]!==undefined?Math.max(material[5],ambient*reflect):
        stage&&(mat[k]===8||mat[k]===10||mat[k]===4&&y>2)?Math.max(.97,ambient*reflect):ambient*reflect
      const highlight=glint*(126+90*m)+(1-rough)*((stripe+strip2)*43+fresnel*92)+rim**4*41
      let texture=grain*(3+6*rough)+m*Math.sin(y*1592+x*.5)*2
      if(material[6]==='wood'){
        const line=19*x+Math.sin(t*2+x*.34)*1.2+2*Math.cos(7*t-.85*x)
        texture+=Math.sin(line)*3+Math.sin(5*line)*2+Math.cos(19*line)*2
      }
      if(material[6]==='cloth')texture+=5*Math.sin(310*x)*Math.cos(252*y)+grain*14
      buf[l++]=clip(material[0]*value+highlight+texture)
      buf[l++]=clip(material[1]*value+highlight+texture)
      buf[l++]=clip(material[2]*value+highlight*(1+.14*rim)+texture)
    }
  }
  const bounds=[1,1,0,0]
  for(const [point] of mesh.points){
    const [u,v]=cam.project(point)
    bounds[0]=Math.min(bounds[0],u/w);bounds[1]=Math.min(bounds[1],v/h)
    bounds[2]=Math.max(bounds[2],u/w);bounds[3]=Math.max(bounds[3],v/h)
  }
  const rays=mesh.checkRays?probe(mesh,view,w,h):null
  const landmarks=Object.fromEntries(Object.entries(mesh.anchors).map(([name,p])=>{
    const [u,v,q]=cam.project(p),i=Math.floor(v)*w+Math.floor(u)
    return [name,{world:p,screen:[u/w,v/h],depth:1/q,front:u>=0&&v>=0&&u<w&&v<h?mesh.names[ids[i]]:null,
      ...(rays?{ray:rays[name]}:{})}]
  }))
  return {pixels:buf,stats:{bounds,vertices:mesh.points.length,triangles:mesh.faces.length,floorShadow,occluded,
    visible:Object.fromEntries(mesh.names.map((s,i)=>[s,counts[i]])),landmarks}}
}
