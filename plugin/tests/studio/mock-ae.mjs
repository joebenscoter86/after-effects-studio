import vm from 'node:vm'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const script = readFileSync(new URL('../../library/scripts/studio.jsx',import.meta.url),'utf8')

// Simulate only AE's item, layer and property surfaces used by the adapter.
// Linear interpolation here is a wiring test. Only native pixels can verify art.
export function host() {
  let id=0
  const items=[]
  const values = new WeakMap()
  class Property {
    children = new Map()
    rows = []
    removeKey(i) { this.rows.splice(i-1,1) }
    value = 0
    property(name) {
      if (!this.children.has(name)) this.children.set(name,new Property())
      return this.children.get(name)
    }
    addProperty() { return new Property() }
    setValue(v) { this.value=v }
    setValuesAtTimes(times, vals) { this.rows=Array.from(times,(t,i)=>[t,vals[i]]) }
    setValueAtTime(t,v) { this.rows.push([t,v]) }
    get numKeys() { return this.rows.length }
    keyTime(i) { return this.rows[i-1][0] }
    keyValue(i) { return this.rows[i-1][1] }
    valueAtTime(t) {
      if (!this.rows.length) return this.value
      const i=this.rows.findIndex(row=>row[0]>=t)
      if (i<=0) return this.rows.at(i)[1]
      const [a,u]=this.rows[i-1], [b,v]=this.rows[i]
      const mix=(x,y)=>x+(y-x)*(t-a)/(b-a)
      return Array.isArray(u) ? Array.from(u,(x,i)=>mix(x,v[i])) : mix(u,v)
    }
  }
  class FolderItem {
    id=++id
    constructor(name){ this.name=name }
    get contents(){ return items.filter(o=>o.parentFolder===this) }
    get numItems(){ return this.contents.length }
    item(i){ return this.contents[i-1] }
  }
  class Layer extends Property {
    enabled=true
    locked=false
    id=++id
    constructor(comp) {
      super()
      this.comp=comp
      this.property('ADBE Transform Group').property('ADBE Opacity').value=100
    }
    duplicate(){ return this.comp.layers.addShape() }
    moveBefore(other) {
      const layers=values.get(this.comp)
      layers.splice(this.index-1,1)
      layers.splice(other.index-1,0,this)
    }
    moveToBeginning(){ assert.equal(this.index,1) }
    setParentWithJump(layer){ this.parent=layer }
    get index(){ return values.get(this.comp).indexOf(this)+1 }
  }
  class CompItem {
    id=++id
    markerProperty=new Property()
    constructor(name,w,h,par,duration,rate) {
      this.name=name
      this.width=w
      this.height=h
      this.duration=duration
      this.frameDuration=1/rate
      values.set(this,[])
    }
    layers={addShape:()=>{
      const l=new Layer(this)
      values.get(this).unshift(l)
      return l
    }}
    get numLayers(){ return values.get(this).length }
    layer(i){ return values.get(this)[i-1] }
  }
  const add=item=>{ items.push(item);return item }
  const project={file:{fsName:'/owned/shot.aep'},
    item:i=>items[i-1],
    get numItems(){return items.length},
    items:{addFolder:name=>add(new FolderItem(name)),addComp:(...args)=>add(new CompItem(...args))}}
  const context={app:{project},FolderItem,CompItem,
    TrackMatteType:{LUMA:'luma'},
    Shape:class {},
    MarkerValue:class {constructor(comment){this.comment=comment}},
    File:class {exists=true;length=1;open(){return true}read(){return context.source}close(){}}}
  vm.runInNewContext(script,context,{codeGeneration:{strings:false,wasm:false}})
  return {project,api:context.CRStudio,load(source){context.source=source;return context.CRStudio.readGraph('owned/graph.json')}}
}
