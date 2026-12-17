// Original single-stroke alphabet. The drawing and the font both travel with
// the film. No system font discovery or platform rasterizer on the replay path.
export const glyphs={
 A:'08 30 68|16 56',B:'08 00 40 51 52 43 03|43 64 67 58 08',
 C:'61 50 20 01 07 18 58 67',D:'08 00 30 51 62 66 57 38 08',
 E:'60 00 08 68|04 44',F:'60 00 08|04 44',G:'61 50 10 01 07 18 58 67 64 34',
 H:'00 08|60 68|04 64',I:'10 50|30 38|18 58',J:'60 66 57 48 18 07 06',
 K:'08 00|60 04 68',L:'00 08 68',M:'08 00 35 60 68',N:'08 00 68 60',
 O:'10 50 61 67 58 18 07 01 10',P:'08 00 50 61 63 54 04',
 Q:'10 50 61 66 48 18 07 01 10|45 68',R:'08 00 50 61 63 54 04|34 68',
 S:'61 50 10 01 03 14 54 65 67 58 18 07',T:'00 60|30 38',
 U:'00 07 18 58 67 60',V:'00 38 60',W:'00 18 34 58 60',X:'00 68|60 08',
 Y:'00 34 60|34 38',Z:'00 60 08 68',
 0:'10 50 61 67 58 18 07 01 10',1:'02 30 38|18 58',2:'01 10 50 61 63 08 68',
 3:'01 10 50 61 63 54 24|54 65 67 58 18 07',
 4:'50 58|50 05 06 66',5:'60 00 04 14 54 65 67 58 18 07',
 6:'61 50 10 01 07 18 58 67 65 54 04',7:'00 60 28',8:'14 03 01 10 50 61 63 54 14 05 07 18 58 67 65 54',
 9:'64 14 03 01 10 50 61 67 58 18 07','-':'04 64','/':'60 08','.':'38 38'
}
export const printable=s=>typeof s==='string'&&s.trim()===s&&s.length>0&&s.length<=14&&[...s].every(c=>c===' '||Object.hasOwn(glyphs,c))
export const rgb=str=>[1,3,5].map(i=>parseInt(str.slice(i,i+2),16))
export const mix=(a,b,t)=>a+(b-a)*t
export const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))

// Convex vector fills with two vertical samples and exact horizontal coverage.
// Work at output size throughout. The origin is the panel's top left.
export function ink(width,height){
  const k=width/720,pixels=Buffer.alloc(width*height*3)
  function poly(points,color,opacity=1){
    if(opacity<=0)return
    const pts=points.map(([x,y])=>[k*x,k*y])
    let low=height,high=0
    for(const [,y] of pts){low=Math.min(y,low);high=Math.max(y,high)}
    const [r,g,b]=color
    for(let y=Math.max(0,Math.floor(low));y<Math.min(height,Math.ceil(high));y++){
      let lx=width,hx=0,n=0
      for(const off of [.25,.75]){
        const cy=y+off
        let x0=Infinity,x1=-Infinity
        for(let j=0,i=pts.length-1;j<pts.length;i=j++){
          const a=pts[i],z=pts[j]
          if((a[1]<=cy)===(z[1]<=cy))continue
          const x=mix(a[0],z[0],(cy-a[1])/(z[1]-a[1]))
          x0=Math.min(x0,x);x1=Math.max(x1,x)
        }
        if(x0<=x1){lx=n?(lx+x0)/2:x0;hx=n?(hx+x1)/2:x1;n++}
      }
      const start=Math.max(0,Math.floor(lx)),end=Math.min(width,Math.ceil(hx))
      const alpha=opacity*n/2
      for(let x=start,i=3*(width*y+start);x<end;x++,i+=3){
        const a=alpha*(Math.min(x+1,hx)-Math.max(x,lx))
        pixels[i]=mix(pixels[i],r,a)+.5
        pixels[i+1]=mix(pixels[i+1],g,a)+.5
        pixels[i+2]=mix(pixels[i+2],b,a)+.5
      }
    }
  }
  function box(x,y,w,h,c,a){
    poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],c,a)
  }
  function disc(x,y,r,c,a){
    if(r<=0)return
    const steps=Math.max(8,Math.min(64,Math.ceil(r*2)))
    poly(Array.from({length:steps},(_,i)=>[x+r*Math.cos(i*6.283185/steps),y+r*Math.sin(i*6.283185/steps)]),c,a)
  }
  function line(x,y,u,v,d,c,a){
    const l=Math.hypot(u-x,v-y)
    if(!l)return
    const i=(v-y)*d/(2*l),j=(x-u)*d/(2*l)
    poly([[x-i,y-j],[x+i,y+j],[u+i,v+j],[u-i,v-j]],c,a)
  }
  function type(copy,x,y,h,c,{alpha=1,width=.69,weight=.135,tracking=.22}={}){
    const step=h*(width+tracking),d=h*weight
    for(const ch of copy){
      if(ch!==' '){
        const lines=glyphs[ch].split('|')
        for(const path of lines){
          let prior
          for(const code of path.split(' ')){
            const p=[x+code[0]*h*width/6,y+code[1]*h/8]
            if(prior)line(...prior,...p,d,c,alpha)
            disc(...p,d*.5,c,alpha)
            prior=p
          }
        }
      }
      x+=step
    }
  }
  // A curved grotesk for display numerals. Sample cubic strokes in em units.
  function numeral(n,x,y,h,c,a=1){
    const paths={
      0:[[.32,0],[.06,0,0,.19,0,.5],[0,.81,.06,1,.32,1],[.58,1,.64,.81,.64,.5],[.64,.19,.58,0,.32,0]],
      2:[[0,.25],[.03,-.1,.63,-.1,.61,.26],[.6,.52,.16,.62,0,1],[.64,1]],
      5:[[.595,0],[.075,0],[.025,.485],[.29,.21,.665,.4,.632,.7],[.62,1.06,.14,1.105,0,.84]]
    }
    for(const ch of String(n)){
      const path=paths[ch]
      if(!path)throw Error('Missing display digit')
      let start=path[0]
      function stroke(u,v){
        line(x+start[0]*h,y+start[1]*h,x+u*h,y+v*h,.146*h,c,a)
        disc(x+u*h,y+v*h,.073*h,c,a)
        start=[u,v]
      }
      disc(x+h*start[0],y+start[1]*h,.073*h,c,a)
      for(const p of path.slice(1)){
        if(p.length===2){stroke(...p);continue}
        const [u,v]=start
        for(let j=1;j<=14;j++){
          const t=j/14,s=1-t
          stroke(u*s**3+3*p[0]*s*s*t+3*p[2]*s*t*t+p[4]*t**3,
            v*s**3+3*p[1]*s*s*t+3*p[3]*s*t*t+p[5]*t**3)
        }
      }
      x+=.887*h
    }
  }
  return {pixels,poly,box,disc,line,type,numeral}
}
