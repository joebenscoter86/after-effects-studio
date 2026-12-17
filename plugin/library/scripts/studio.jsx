// CR Studio. Load in one eval.run call. The graph is data from compile(plan).
// Do not use evalFile on graph data. Inspect the saved project before apply.
var CRStudio = (function () {
  var tag = 'CRStudio/1 ', verified = null;
  function fail(message) { throw new Error('CR Studio: ' + message); }
  function bytes(text) { return unescape(encodeURIComponent(text)); }
  function rotr(x, n) { return (x >>> n) | (x << (32 - n)); }
  // SHA-256 over the exact compact JSON produced by the compiler, excluding its
  // final hash field. Hash the UTF-8 before AE can round or reorder any values.
  function sha256(text) {
    var h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var k = [
      0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
      0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
      0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
      0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
      0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var data = bytes(text), n = data.length * 8, i, j, t, w = [], result = '';
    data += String.fromCharCode(128);
    while (data.length % 64 !== 56) data += String.fromCharCode(0);
    data += String.fromCharCode(0,0,0,0,(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255);
    for (i = 0; i < data.length; i += 64) {
      var a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], z = h[7];
      for (j = 0; j < 64; j++) {
        if (j < 16) {
          t = i + j * 4;
          w[j] = (data.charCodeAt(t)<<24) | (data.charCodeAt(t+1)<<16) | (data.charCodeAt(t+2)<<8) | data.charCodeAt(t+3);
        } else {
          var x = w[j-15], y = w[j-2];
          w[j] = (w[j-16] + (rotr(x,7)^rotr(x,18)^(x>>>3)) + w[j-7] + (rotr(y,17)^rotr(y,19)^(y>>>10))) | 0;
        }
        var t1 = z + (rotr(e,6)^rotr(e,11)^rotr(e,25)) + ((e&f)^((~e)&g)) + k[j] + w[j];
        var t2 = (rotr(a,2)^rotr(a,13)^rotr(a,22)) + ((a&b)^(a&c)^(b&c));
        z=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
      }
      var end = [a,b,c,d,e,f,g,z];
      for (j=0; j<8; j++) h[j] = (h[j]+end[j])|0;
    }
    for (i=0; i<8; i++) result += ('00000000'+(h[i]>>>0).toString(16)).slice(-8);
    return result;
  }
  function verify(text, hash) {
    var tail = ',"hash":"' + hash + '"}';
    if (!/^[0-9a-f]{64}$/.test(hash) || text.slice(-tail.length) !== tail ||
        sha256(text.slice(0, -tail.length) + '}') !== hash) fail('Altered graph. Recompile the plan.');
  }
  // Graph files and comments are untrusted. Some hosts' JSON.parse fallback
  // evaluates source after a regex check. Decode these paths as data only.
  function decode(source) {
    var pos=0, length=source.length;
    function invalid() { fail('Invalid JSON at character '+pos); }
    function skip() {
      while (pos<length && ' \n\t\r'.indexOf(source.charAt(pos))>=0) pos++;
    }
    function str() {
      var out='', c, hex, index;
      if (source.charAt(pos++)!=='"') invalid();
      while (pos<length) {
        c=source.charAt(pos++);
        if (c==='"') return out;
        if (c<' ') invalid();
        if (c==='\\') {
          c=source.charAt(pos++);
          if (c==='u') {
            hex = source.substr(pos,4);
            if (!/^[a-fA-F0-9]{4}$/.test(hex)) invalid();
            pos+=4; c=String.fromCharCode(parseInt(hex,16));
          } else {
            index='"\\/bfnrt'.indexOf(c);
            if (index<0) invalid();
            c='"\\/\b\f\n\r\t'.charAt(index);
          }
        }
        out+=c;
      }
      invalid();
    }
    function value(depth) {
      skip();
      if (depth>32 || pos>=length) invalid();
      var c=source.charAt(pos), obj=c==='{', close=obj?'}':']', start, token, result, key;
      if (c==='"') return str();
      if (obj || c==='[') {
        pos++; skip();
        result=obj?{}:[];
        if (source.charAt(pos)===close) { pos++; return result; }
        while (pos<length) {
          if (obj) {
            key=str(); skip();
            if (key==='__proto__' || key==='constructor' || key==='hasOwnProperty' ||
                result.hasOwnProperty(key) || source.charAt(pos++)!==':') invalid();
            result[key]=value(depth+1);
          } else result.push(value(depth+1));
          skip(); c=source.charAt(pos++);
          if (c===close) return result;
          if (c!==',') invalid();
          skip();
        }
        invalid();
      }
      start=pos;
      while (pos<length && ' \n\t\r,}]'.indexOf(source.charAt(pos))<0) pos++;
      token=source.slice(start,pos);
      if (token==='null') return null;
      if (token==='true') return true;
      if (token==='false') return false;
      if (!/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(token) || !isFinite(Number(token))) invalid();
      return Number(token);
    }
    var result=value(0);
    skip();
    if (pos!==length) invalid();
    return result;
  }
  function readGraph(path) {
    var file = new File(path);
    if (!file.exists || file.length > 4000000) fail('Expected a local graph file under 4 MB.');
    file.encoding = 'UTF-8';
    if (!file.open('r')) fail('Cannot open graph.');
    var source;
    try { source = file.read(); } finally { file.close(); }
    var compact = source.replace(/"(?:[^"\\]|\\.)*"|\s+/g, function (s) { return s.charAt(0) === '"' ? s : ''; });
    var graph = decode(source);
    verify(compact, graph.hash);
    verified = {graph:graph, data:JSON.stringify(graph)};
    return graph;
  }

  function primitive(group, op) {
    var shape, i, p;
    if (op[0] === 'r' || op[0] === 'e') {
      var rect = op[0] === 'r', name = rect ? 'Rect' : 'Ellipse';
      shape = group.addProperty('ADBE Vector Shape - ' + name);
      shape.property('ADBE Vector ' + name + ' Size').setValue(rect ? [op[3], op[4]] : [op[3]*2, op[4]*2]);
      shape.property('ADBE Vector ' + name + ' Position').setValue(rect ?
        [op[1]+op[3]/2, op[2]+op[4]/2] : [op[1],op[2]]);
      if (rect && op[5]) shape.property('ADBE Vector Rect Roundness').setValue(op[5]);
      return;
    }
    var vertices = [], ins = [], outs = [];
    for (i=0; i<op[1].length; i++) {
      p = op[1][i];
      vertices.push([p[0],p[1]]); ins.push([p[2]||0,p[3]||0]); outs.push([p[4]||0,p[5]||0]);
    }
    shape = new Shape();
    shape.vertices = vertices; shape.inTangents = ins; shape.outTangents = outs;
    return shape;
  }
  function draw(layer, parts) {
    var root = layer.property('ADBE Root Vectors Group'), i, j, p;
    // The first AE shape group is in front. Paint the front group first.
    for (i=parts.length-1; i>=0; i--) {
      var color=parts[i][0], stroke=parts[i][1], ops=parts[i][2];
      var group = root.addProperty('ADBE Vector Group');
      group.name = (stroke ? 'Stroke ' : 'Fill ') + color;
      var contents = group.property('ADBE Vectors Group');
      for (j=0; j<ops.length; j++) {
        p = primitive(contents, ops[j]);
        if (p) {
          p.closed = !stroke;
          contents.addProperty('ADBE Vector Shape - Group').property('ADBE Vector Shape').setValue(p);
        }
      }
      var type = stroke ? 'Stroke' : 'Fill', paint = contents.addProperty('ADBE Vector Graphic - ' + type);
      var name = 'ADBE Vector ' + type + ' ';
      function channel(index) { return parseInt(color.substr(index,2),16)/255; }
      paint.property(name+'Color').setValue([channel(1),channel(3),channel(5)]);
      if (color.length === 9) paint.property(name+'Opacity').setValue(channel(7)*100);
      if (stroke) {
        paint.property(name+'Width').setValue(stroke);
        paint.property(name+'Line Cap').setValue(2);
        paint.property(name+'Line Join').setValue(2);
      }
    }
  }
  function prop(layer, name) { return layer.property('ADBE Transform Group').property('ADBE '+name); }
  function keys(layer, name, rows, dt) {
    if (!rows) return;
    var times=[], values=[], i, p = prop(layer,name);
    for (i=0; i<rows.length; i++) {
      var r = rows[i], v = r[1];
      if (name === 'Position') v = [r[1],r[2]];
      if (name === 'Scale') v = [r[1],r.length>2 ? r[2] : r[1]];
      times.push(r[0]*dt); values.push(v);
    }
    if (times.length === 1) p.setValue(values[0]);
    else p.setValuesAtTimes(times,values);
  }
  function frameOf(prop, i, dt) { return Math.round(prop.keyTime(i) / dt); }
  function projectPath() { return app.project && app.project.file ? app.project.file.fsName : null; }
  function metadata(item) {
    var s = item.comment || '';
    if (s.indexOf(tag) !== 0) return null;
    try { return decode(s.slice(tag.length).split('\n')[0]); } catch (err) { return null; }
  }
  function owned(root) {
    var hits = [], i, item, info;
    for (i=1; i<=app.project.numItems; i++) {
      item = app.project.item(i);
      info = metadata(item);
      if (item.name === root || (info && info.root === root && info.kind === 'root')) hits.push(item);
    }
    return hits;
  }
  function refuse(root, reason) {
    return {ok:false,project:projectPath(),root:root,applied:[],conflicts:[reason],warnings:[]};
  }
  function sample(layer, f, dt, id) {
    var t = f*dt, p = prop(layer,'Position').valueAtTime(t,false);
    var x = p[0], y = p[1], parent = layer.parent;
    if (parent) {
      var a = prop(parent,'Anchor Point').valueAtTime(t,false), b = prop(parent,'Position').valueAtTime(t,false);
      var scale = prop(parent,'Scale').valueAtTime(t,false);
      var r = prop(parent,'Rotate Z').valueAtTime(t,false)*Math.PI/180;
      var u = (x-a[0])*scale[0]/100, v = (y-a[1])*scale[1]/100;
      x = b[0] + Math.cos(r)*u - Math.sin(r)*v;
      y = b[1] + Math.sin(r)*u + Math.cos(r)*v;
    }
    return {id:id,f:f,xy:[x,y],index:layer.index,visible:layer.enabled && t>=layer.inPoint && t<layer.outPoint &&
      prop(layer,'Opacity').valueAtTime(t,false)>0};
  }
  var transforms={position:'Position',scale:'Scale',rotation:'Rotate Z',opacity:'Opacity',anchor:'Anchor Point'};
  function valueOfKey(v) {
    if (v && v.vertices) return [v.vertices,v.inTangents,v.outTangents,v.closed];
    return v;
  }
  function easeValues(array) {
    var out=[];
    for (var i=0;i<array.length;i++) out.push([array[i].speed,array[i].influence]);
    return out;
  }
  function propertyState(p,dt,changes,path) {
    var rows=[], timing=[], n=p.numKeys, i, value, details;
    if (p.canSetExpression && p.expression) changes.push(path);
    for (i=1;i<=n;i++) {
      value=valueOfKey(p.keyValue(i));
      rows.push([p.keyTime(i)/dt].concat(value));
      if (p.keyInInterpolationType) {
        details=[String(p.keyInInterpolationType(i)),String(p.keyOutInterpolationType(i)),
          easeValues(p.keyInTemporalEase(i)),easeValues(p.keyOutTemporalEase(i))];
        if (p.isSpatial && (p.propertyValueType===PropertyValueType.TwoD_SPATIAL ||
                            p.propertyValueType===PropertyValueType.ThreeD_SPATIAL)) {
          details.push(p.keyInSpatialTangent(i),p.keyOutSpatialTangent(i),p.keyRoving(i));
        }
        timing.push(details);
      }
    }
    if (!n) rows.push([0].concat(valueOfKey(p.value)));
    return {values:rows,timing:timing};
  }
  // Only vectors owned by this renderer can be replaced. Include every
  // descendant, so an extra user shape or key also invalidates replacement.
  function vectors(group,dt,changes,out) {
    if (!group) return;
    var i,p;
    for (i=1;i<=group.numProperties;i++) {
      p=group.property(i);
      if (p.numProperties!==undefined) {
        out.push([p.matchName,p.name,p.numProperties,p.enabled]);
        vectors(p,dt,changes,out);
      } else if (p.propertyValueType!==PropertyValueType.NO_VALUE && p.propertyValueType!==PropertyValueType.CUSTOM_VALUE) {
        out.push([p.matchName,propertyState(p,dt,changes,'art')]);
      } else fail('Unsupported vector property '+p.matchName);
    }
  }
  function details(layer, data, dt) {
    var fields={}, expr=[], k, p, state;
    for (k in transforms) if (transforms.hasOwnProperty(k)) {
      p=prop(layer,transforms[k]);
      if (p.isSeparationLeader && p.dimensionsSeparated) fail('Separated dimensions on '+data.id+'.'+k);
      state=propertyState(p,dt,expr,k);
      fields[k]={values:state.values,timing:sha256(JSON.stringify(state.timing))};
    }
    // A lane count edit can replace the rails and the leads, and must
    // preserve the final locked image. Other art is never rewritten.
    var contents=[];
    var slash=data.id.indexOf('/');
    var rail=slash>0 && slash===data.id.lastIndexOf('/') && Number(data.id.substring(slash+1))>0;
    if (layer.locked || rail || data.id.slice(-6)==='/guide') {
      vectors(layer.property('ADBE Root Vectors Group'),dt,expr,contents);
      fields.art=sha256(JSON.stringify(contents));
    } else fields.art='untouched';
    data.fields=fields;
    data.expressions=expr;
    data.effects=layer.property('ADBE Effect Parade').numProperties||0;
    data.enabled=layer.enabled;
    data.tagHash=metadata(layer).hash;
  }
  function inspect(root, requests, detailed) {
    var found=owned(root), folder=found[0], i, p, info, comp, item, layer, id;
    if (found.length !== 1 || !(folder instanceof FolderItem)) return refuse(root,found.length ? 'Ambiguous root' : 'Missing root');
    info=metadata(folder);
    if (!info || info.kind !== 'root' || info.root !== root) return refuse(root,'Unmanaged root');
    for (i=1; i<=folder.numItems; i++) {
      item = folder.item(i);
      if (item instanceof CompItem) {
        if (comp) return refuse(root,'Multiple compositions in root');
        comp=item;
      }
    }
    var compInfo = comp && metadata(comp);
    if (info.pending) return refuse(root,'Unresolved write '+info.pending+'. Inspect the saved copy before any further write.');
    if (!compInfo || compInfo.hash !== info.hash || compInfo.kind !== 'comp') return refuse(root,'Missing or changed composition');
    var layers=[], ids={}, markers=[], landmarks=[], conflicts=[], dt=comp.frameDuration;
    for (i=1; i<=comp.numLayers; i++) {
      layer=comp.layer(i);
      p=metadata(layer); id=p && p.id;
      if (id && ids['$'+id]) conflicts.push('Duplicate tag '+id);
      if (id) ids['$'+id]=layer;
      layers.push({id:id || null,layerId:layer.id,index:i,name:layer.name,locked:layer.locked,
        parentId:layer.parent ? layer.parent.id : null,span:[Math.round(layer.inPoint/dt),Math.round(layer.outPoint/dt)]});
      if (detailed && id) details(layer,layers[layers.length-1],dt);
    }
    p=comp.markerProperty;
    for (i=1; i<=p.numKeys; i++) markers.push({f:frameOf(p,i,dt),label:p.keyValue(i).comment});
    if (requests) for (i=0; i<requests.length; i++) {
      var request=requests[i];
      if (!ids['$'+request.id]) conflicts.push('Missing landmark layer '+request.id);
      else landmarks.push(sample(ids['$'+request.id],request.f,dt,request.id));
    }
    var receipt={ok:!conflicts.length,project:projectPath(),root:root,rootId:folder.id,compId:comp.id,
      hash:info.hash,planHash:info.planHash,sceneHash:info.sceneHash,revision:info.revision,
      layers:layers,markers:markers,landmarks:landmarks,warnings:[],conflicts:conflicts};
    if (detailed) {
      receipt.format=[comp.width,comp.height,Math.round(comp.duration/dt),dt];
      receipt.proof=sha256(JSON.stringify([receipt.project,receipt.rootId,comp.id,info.hash,receipt.format,layers,markers]));
    }
    return receipt;
  }

  function retag(item, data) {
    var s=item.comment||'', e=s.search(/[\r\n]/);
    item.comment=tag+JSON.stringify(data)+(e<0?'':s.slice(e));
  }
  function replaceKeys(layer, field, rows, dt) {
    var p=prop(layer,transforms[field]);
    for (var i=p.numKeys; i>0; i--) p.removeKey(i);
    keys(layer,transforms[field],rows,dt);
  }
  function edit(patch) {
    var e=patch.expected, root=patch.root, g=patch.graph, i,j,d,l,old,change;
    if (!patch.ok || patch.status!=='ready' || !e || !g || g.root!==root || g.revision!==patch.base+1 ||
        !patch.updated || !patch.added || patch.conflicts.length) return refuse(root,'Not a ready patch');
    // Catch a replay cheaply, before the more expensive fingerprint walk.
    var roots=owned(root), folder=roots[0], info=folder && metadata(folder);
    if (roots.length!==1 || !info || info.pending || info.hash!==e.hash ||
        info.revision!==patch.base || folder.id!==e.rootId || projectPath()!==e.project)
      return refuse(root,'Stale base, pending write or different project. Inspect before retrying.');
    var live=inspect(root,null,true);
    if (!live.ok || live.compId!==e.compId || live.proof!==e.proof)
      return refuse(root,'Project changed after planning. Inspect again and resolve the affected fields.');
    var comp;
    for (i=1;i<=folder.numItems;i++) if (folder.item(i).id===live.compId) comp=folder.item(i);
    var dt=comp.frameDuration, existing={}, desired={}, added={}, before={}, touched={}, first={};
    for (i=0;i<live.layers.length;i++) {
      old=live.layers[i];
      if (!old.id) continue;
      existing['$'+old.id]=comp.layer(old.index);
      before['$'+old.id]=old;
      if (old.expressions.length || old.effects) return refuse(root,'Unexpected expression or effect on '+old.id);
    }
    for (i=0;i<patch.added.length;i++) {
      var key='$'+patch.added[i];
      if (existing[key] || added[key]) return refuse(root,'Duplicate creation request');
      added[key]=true;
    }
    for (i=0;i<g.layers.length;i++) {
      d=g.layers[i];
      if (desired['$'+d.id] || (!existing['$'+d.id] && !added['$'+d.id]) ||
          (d.parent && !desired['$'+d.parent]) || (d.art && !g.art[d.art])) return refuse(root,'Broken layer graph');
      if (added['$'+d.id] && (!d.art || d.locked || d.text || !d.parent)) return refuse(root,'Unsupported child');
      desired['$'+d.id]=d;
    }
    for (i=0;i<patch.added.length;i++) if (!desired['$'+patch.added[i]]) return refuse(root,'Missing child');
    for (i=0;i<patch.updated.length;i++) {
      change=patch.updated[i]; old=before['$'+change.id]; d=desired['$'+change.id];
      if (!old || !d || old.layerId!==change.layerId || old.locked || d.locked || touched['$'+d.id])
        return refuse(root,'Missing, repeated or locked layer: '+change.id);
      touched['$'+d.id]=true;
      for (j=0;j<change.fields.length;j++) {
        var field=change.fields[j];
        if (!/^(position|scale|rotation|opacity|art|span)$/.test(field) || !d[field] ||
            (field==='art' && old.fields.art==='untouched')) return refuse(root,'Unsupported field: '+field);
      }
    }

    // From here failures must throw to the controller. An interrupted partial
    // write carries the pending ID until the new identity is committed last.
    info.pending=patch.hash;
    retag(folder,info);
    var applied=[], previous=null;
    for (i=0;i<g.layers.length;i++) {
      d=g.layers[i];
      if (added['$'+d.id]) {
        if (first['$'+d.art]) l=first['$'+d.art].duplicate();
        else {
          l=comp.layers.addShape();
          draw(l,g.art[d.art]);
          first['$'+d.art]=l;
        }
        l.name=d.name;
        l.comment=tag+JSON.stringify({id:d.id,hash:g.hash});
        existing['$'+d.id]=l;
        // Insert new children. Never reorder or rename an old or unmanaged layer.
        if (previous && l.index!==previous.index-1) l.moveBefore(previous);
      }
      previous=existing['$'+d.id];
    }
    for (i=0;i<patch.added.length;i++) {
      d=desired['$'+patch.added[i]]; l=existing['$'+d.id];
      l.setParentWithJump(existing['$'+d.parent]);
      prop(l,'Anchor Point').setValue([0,0]);
      keys(l,'Position',d.position,dt);
      keys(l,'Scale',d.scale,dt);
      keys(l,'Rotate Z',d.rotation,dt);
      keys(l,'Opacity',d.opacity,dt);
      l.inPoint=d.span[0]*dt; l.outPoint=d.span[1]*dt;
      applied.push(d.id);
    }
    for (i=0;i<patch.updated.length;i++) {
      change=patch.updated[i]; d=desired['$'+change.id]; l=existing['$'+d.id];
      for (j=0;j<change.fields.length;j++) {
        var name=change.fields[j];
        if (name==='span') { l.inPoint=d.span[0]*dt; l.outPoint=d.span[1]*dt; }
        else if (name==='art') {
          var contents=l.property('ADBE Root Vectors Group');
          for (var m=contents.numProperties;m>0;m--) contents.property(m).remove();
          draw(l,g.art[d.art]);
        } else replaceKeys(l,name,d[name],dt);
      }
      applied.push(d.id);
    }
    if (live.layers.length+patch.added.length!==comp.numLayers) fail('Unexpected layer count after patch');
    retag(comp,{kind:'comp',hash:g.hash});
    retag(folder,{kind:'root',root:root,hash:g.hash,sceneHash:g.sceneHash,planHash:g.planHash,
      revision:g.revision,lastWrite:patch.hash});
    var receipt=inspect(root,g.landmarks);
    if (!receipt.ok) fail('Postcondition failed. Inspect the owned composition.');
    receipt.applied=applied;
    receipt.writeId=patch.hash;
    receipt.omissions=[];
    receipt.preserved=patch.preserved;
    return receipt;
  }

  // A timing study and the final plate assembly are separate comps. Style
  // point text against the resolved native font, then center its actual ink.
  function setStudyText(layer, style, scale) {
    var doc=layer.property('ADBE Text Properties').property('ADBE Text Document');
    var value=doc.value, fill=style.color, rows=[], i;
    value.resetCharStyle();
    value.resetParagraphStyle();
    value.font=style.font;
    value.fontSize=style.size;
    if(style.tracking!==undefined)value.tracking=style.tracking;
    value.justification=ParagraphJustification.CENTER_JUSTIFY;
    value.applyFill=true;
    value.applyStroke=false;
    value.fillColor=[parseInt(fill.substr(1,2),16)/255,parseInt(fill.substr(3,2),16)/255,parseInt(fill.substr(5,2),16)/255];
    doc.setValue(value);
    var rect=layer.sourceRectAtTime(0,false);
    if (doc.value.font!==style.font || !(rect.width>0 && rect.height>0)) fail('Inspect font and copy for '+layer.name);
    prop(layer,'Anchor Point').setValue([rect.left+rect.width/2,rect.top+rect.height/2]);
    var fit=Math.min(1,style.maxWidth/rect.width);
    for(i=0;i<scale.length;i++) rows.push([scale[i][0],scale[i][1]*fit,scale[i][2]*fit]);
    return rows;
  }
  function studyInterpolation(layer) {
    var names=['Position','Scale','Rotate Z','Opacity'],i,k,p,tangent;
    for(i=0;i<names.length;i++) {
      p=prop(layer,names[i]);
      for(k=1;k<=p.numKeys;k++) {
        p.setInterpolationTypeAtKey(k,KeyframeInterpolationType.LINEAR,KeyframeInterpolationType.LINEAR);
        if (p.isSpatial) {
          tangent=p.value.length===3?[0,0,0]:[0,0];
          p.setSpatialAutoBezierAtKey(k,false);
          p.setSpatialContinuousAtKey(k,false);
          p.setSpatialTangentsAtKey(k,tangent,tangent);
        }
      }
    }
  }
  function localFile(file) {
    var f=new File(file.path);
    if(!f.exists || f.length!==file.bytes) fail('Check local file '+file.path);
    return f;
  }
  function importSingle(file, folder) {
    var opt=new ImportOptions(localFile(file));
    opt.sequence=false;
    var item=app.project.importFile(opt);
    item.parentFolder=folder;
    return item;
  }
  function matchFile(item,file) {
    if(!item || !item.file || item.useProxy || item.footageMissing ||
       item.file.fsName!==localFile(file).fsName) fail('Unexpected or missing media '+file.path);
  }
  function sameSize(item,f) {
    return item.width===f.width && item.height===f.height && item.pixelAspect===1;
  }
  function matchSpeaker(g,c,requireKey) {
    var f=g.format,dt=f.rate[1]/f.rate[0],l,t;
    if(!c || !(c instanceof CompItem) || c.comment!=='CRSpeaker/1 '+g.hash || c.useProxy ||
       !sameSize(c,f) || Math.abs(c.frameDuration-dt)>0.0000001 || Math.round(c.duration/dt)!==f.frames ||
       c.numLayers!==1) fail('Wrong speaker composition');
    l=c.layer(1);
    matchFile(l.source,g.source);
    if(!l.enabled || l.audioEnabled || l.solo || l.stretch!==100 || l.startTime!==0 || l.inPoint!==0 ||
        Math.round(l.outPoint/dt)!==f.frames || l.timeRemapEnabled!==(g.hold>0)) fail('Speaker timing changed');
    if(g.hold) {
      t=l.property('ADBE Time Remapping');
      if(t.numKeys!==2 || t.keyTime(1)!==0 || t.keyValue(1)!==0 ||
         Math.abs(t.keyTime(2)/dt-g.picture+1)>.01 || Math.abs(t.keyValue(2)/dt-g.picture+1)>.01)
        fail('Expected a last-frame hold');
    }
    if(requireKey){
      var effects=l.property('ADBE Effect Parade'),key=effects.property(1);
      if(!key || key.matchName!=='Keylight 906' || !key.enabled || !l.effectsActive)
        fail('Inspect the keyed speaker before staging');
    }
    return {compId:c.id,layerId:l.id,footageId:l.source.id,hold:g.hold,frames:f.frames,hash:g.hash};
  }
  function prepareSpeaker(path,expected) {
    var g=readGraph(path),p=app.project,f=g.format,dt=f.rate[1]/f.rate[0],i,m,t;
    if(!expected || !expected.project || projectPath()!==expected.project || g.kind!=='speaker' ||
      g.hash!==expected.hash || p.dirty || p.renderQueue.numItems || g.picture<2 || g.picture+g.hold!==f.frames ||
      owned(g.root).length) fail('Check saved project, queue, existing speaker and recording');
    localFile(g.source);
    var folder=p.items.addFolder(g.root), item=importSingle(g.source,folder);
    if(!sameSize(item,f) || Math.abs(item.frameDuration-dt)>.0000001 || Math.round(item.duration/dt)!==g.picture)
      fail('Conform the speaker and check the imported footage');
    var c=p.items.addComp(g.root+' / portrait',f.width,f.height,1,f.frames*dt,1/dt);
    c.parentFolder=folder;c.comment='CRSpeaker/1 '+g.hash;
    var l=c.layers.add(item);
    l.audioEnabled=false;
    if(g.hold>0) {
      l.timeRemapEnabled=true;
      t=l.property('ADBE Time Remapping');
      t.removeKey(2);
      t.setValueAtTime((g.picture-1)*dt,(g.picture-1)*dt);
      l.outPoint=f.frames*dt;
    }
    if(expected.crop){
      var shape=new Shape();shape.vertices=expected.crop;shape.closed=true;
      m=l.property('ADBE Mask Parade').addProperty('ADBE Mask Atom');
      m.property('ADBE Mask Shape').setValue(shape);
    }
    return matchSpeaker(g,c,false);
  }
  function inspectFilm(path,expected) {
    var g=readGraph(path),p=app.project,i,d,l,doc,fonts={},tracks=[],count=0;
    if(!expected || !expected.project || projectPath()!==expected.project || g.kind!=='production' ||
       g.hash!==expected.hash || g.root!==expected.root)fail('Wrong film, project or hash');
    var live=inspect(g.root), c=live.ok && p.itemByID(live.compId),f=g.format,dt=f.rate[1]/f.rate[0];
    if(!c || live.hash!==g.hash || (expected.compId && expected.compId!==c.id) || c.useProxy ||
       !sameSize(c,f) || Math.abs(c.frameDuration-dt)>.0000001 || Math.round(c.duration/dt)!==f.frames ||
       c.numLayers!==g.layers.length+1 || live.markers.length!==g.markers.length)fail('Incomplete master');
    var sources={};
    for(i=0;i<g.media.length;i++)sources['$'+g.media[i].id]=g.media[i];
    for(i=0;i<g.markers.length;i++){
      if(live.markers[i].f!==g.markers[i].f || live.markers[i].label!==g.markers[i].label)fail('Changed marker');
    }
    for(i=0;i<g.layers.length;i++){
      d=g.layers[i];l=c.layer(g.layers.length-i);
      var observed=live.layers[l.index-1];
      if(d.id!==observed.id || observed.span[0]!==d.span[0] || observed.span[1]!==d.span[1] ||
         !l.enabled || l.solo || l.stretch!==100 || l.timeRemapEnabled || l.parent || (l.hasAudio&&l.audioEnabled))
        fail('Check timeline at '+d.id);
      if(d.text){
        doc=l.property('ADBE Text Properties').property('ADBE Text Document').value;
        if(doc.text!==d.text || doc.font!==d.style.font || (d.style.tracking!==undefined && doc.tracking!==d.style.tracking))fail('Inspect copy and font on '+d.id);
        fonts['$'+doc.font]=(fonts['$'+doc.font]||0)+1;count++;
      }
      if(d.media){
        if(Math.abs(l.startTime/dt-d.span[0]+d.offset)>.01)fail('Source offset changed on '+d.id);
        if(d.media==='speaker'){
          if(!l.source || l.source.id!==expected.speaker)fail('Wrong speaker ID');
          matchSpeaker(g.speaker,l.source,expected.keyed);
        }else matchFile(l.source,sources['$'+d.media]);
        tracks.push({id:d.id,layerId:l.id,source:l.source.id,span:d.span,offset:d.offset});
      }
    }
    l=c.layer(c.numLayers); matchFile(l.source,g.audio);
    if(!l.audioEnabled || l.solo || l.stretch!==100 || l.inPoint!==0 || l.startTime!==0 ||
       Math.abs(l.outPoint/dt-f.frames)>.01)fail('Missing or shifted master sound');
    return {schema:1,hash:g.hash,compId:c.id,format:f,tracks:tracks,layers:c.numLayers,fonts:fonts,text:count,audio:l.source.id,markers:live.markers.length};
  }
  function apply(g, expected) {
    var i, j, k, d, item, layer, seen={}, first={}, format=g.format;
    if (!expected || !expected.project || projectPath() !== expected.project)
      return refuse(g.root,'Expected the exact saved project');
    if (!g.root || g.schema !== 1 || g.root !== expected.root || g.hash !== expected.hash)
      return refuse(g.root,'Unexpected root, schema or graph hash');
    var serialized=JSON.stringify(g);
    if (!verified || verified.graph !== g || verified.data !== serialized) verify(serialized,g.hash);
    if (g.kind==='patch') return edit(g);
    var film=g.kind==='production',styled=film || g.kind==='animatic',sources={};
    if (styled && (app.project.dirty || app.project.renderQueue.numItems!==0))
      return refuse(g.root,'Expected a clean saved project and empty render queue');
    if (owned(g.root).length) return refuse(g.root,'Root already exists');
    if (!g.layers.length || !format || !format.rate[0] || !format.rate[1] || !format.frames)
      return refuse(g.root,'Incomplete graph');
    for (i=0; i<g.layers.length; i++) {
      d=g.layers[i];
      if (!d.id || seen['$'+d.id] || (d.parent && !seen['$'+d.parent])) return refuse(g.root,'Invalid layer or parent');
      seen['$'+d.id]=true;
      if (!d.art) continue;
      if (!g.art[d.art]) return refuse(g.root,'Missing vector art');
      for (j=0;j<g.art[d.art].length;j++) {
        var ops=g.art[d.art][j][2];
        for (k=0;k<ops.length;k++) if (!/^(r|e|p)$/.test(ops[k][0])) return refuse(g.root,'Unsupported vector primitive');
      }
    }
    if(film){
      if(g.speaker){
        if(typeof expected.speaker!=='number' || typeof expected.keyed!=='boolean')fail('Bind the verified speaker and state whether keyed');
        sources.$speaker=app.project.itemByID(expected.speaker);
        matchSpeaker(g.speaker,sources.$speaker,expected.keyed);
      }
      localFile(g.audio);
      for(i=0;i<g.media.length;i++)localFile(g.media[i]);
    }
    var folder=app.project.items.addFolder(g.root);
    folder.comment=tag+JSON.stringify({kind:'root',root:g.root,hash:g.hash,sceneHash:g.sceneHash,planHash:g.planHash,revision:g.revision});
    var rate=format.rate[0]/format.rate[1], dt=1/rate;
    var comp=app.project.items.addComp(g.root+' - Film',format.width,format.height,1,format.frames*dt,rate);
    comp.parentFolder=folder;
    comp.comment=tag+JSON.stringify({kind:'comp',hash:g.hash});
    dt=comp.frameDuration;
    if(film){
      for(i=0;i<g.media.length;i++){
        d=g.media[i];item=importSingle(d,folder);
        if(!sameSize(item,format) || (!d.still && (Math.abs(item.frameDuration-dt)>.0000001 ||
          Math.round(item.duration/dt)!==d.frames)))fail('Inspect source conformance for '+d.id);
        sources['$'+d.id]=item;
      }
      item=importSingle(g.audio,folder);
      if(!item.hasAudio || Math.abs(item.duration/dt-format.frames)>.51)fail('Wrong audio clock');
      layer=comp.layers.add(item);layer.name='Master sound';layer.audioEnabled=true;
      layer.comment=tag+JSON.stringify({id:'$master',hash:g.hash});
    }
    // Duplicate only still, unparented artwork. A layer's keys and logical tag
    // belong to that one layer, even when forms share the same design.
    var byId={}, applied=[];
    for (i=0;i<g.layers.length;i++) {
      d=g.layers[i];
      try {
        if(film && d.media) {
          layer=comp.layers.add(sources['$'+d.media]);
          if(layer.hasAudio) layer.audioEnabled=false;
          layer.startTime=(d.span[0]-d.offset)*dt;
        } else if (d.text) layer=comp.layers.addText(d.text);
        else if (d.art && first['$'+d.art]) {
          layer=first['$'+d.art].duplicate();
          layer.moveToBeginning();
        } else {
          layer=comp.layers.addShape();
          if (d.art) { draw(layer,g.art[d.art]); first['$'+d.art]=layer; }
        }
        layer.name=d.name;
        layer.comment=tag+JSON.stringify({id:d.id,hash:g.hash});
        byId['$'+d.id]=layer;
        applied.push(d.id);
      } catch (err) { fail('Drawing '+d.id+': '+String(err)+' at '+err.line); }
    }
    for (i=0;i<g.layers.length;i++) {
      d=g.layers[i]; layer=byId['$'+d.id];
      try {
        if (d.parent) layer.setParentWithJump(byId['$'+d.parent]);
        prop(layer,'Anchor Point').setValue([0,0]);
        keys(layer,'Position',d.position,dt);
        var sizes=styled && d.text ? setStudyText(layer,d.style,d.scale) : d.scale;
        keys(layer,'Scale',sizes,dt);
        keys(layer,'Rotate Z',d.rotation,dt);
        keys(layer,'Opacity',d.opacity,dt);
        if (styled) studyInterpolation(layer);
        layer.inPoint=d.span[0]*dt;
        layer.outPoint=d.span[1]*dt;
        if (d.locked) layer.locked=true;
      } catch (err2) { fail('Keying '+d.id+': '+String(err2)+' at '+err2.line); }
    }
    for (i=0;i<g.markers.length;i++) comp.markerProperty.setValueAtTime(g.markers[i].f*dt,new MarkerValue(g.markers[i].label));
    var receipt=inspect(g.root,g.landmarks);
    receipt.applied=applied;
    receipt.omissions=[];
    receipt.warnings=g.warnings;
    return receipt;
  }
  // Bind the director's abstract source names to independently checked item IDs.
  // Only make a new master. A retry must inspect even a partially created comp.
  function reel(path, expected, inspectOnly) {
    var g=readGraph(path), p=app.project, f=g.format, i, d, s, item, layer, matte;
    var sources={}, used={}, made=[], receipt=[], dt, c, marker, id;
    if (!expected || !expected.project || projectPath()!==expected.project ||
        g.schema!==1 || g.kind!=='reel' || g.hash!==expected.hash || !expected.items)
      fail('Wrong project or cut');
    if (!inspectOnly && (p.dirty || p.renderQueue.numItems!==0)) fail('Expected a clean saved project and empty render queue');
    if (typeof expected.title!=='string' || !/\S/.test(expected.title) ||
        /[\r\n]/.test(expected.title) || expected.title.length>95) fail('Need a short master title');
    if (!f || !g.layers.length || !g.sources.length || !(f.rate[0]>0 && f.rate[1]>0)) fail('Incomplete reel');
    dt=f.rate[1]/f.rate[0];
    for (i=1;i<=p.numItems;i++) {
      item=p.item(i);
      if (item.name===expected.title || item.comment==='CRReel/1 '+g.hash) {
        if (!inspectOnly) fail('Master already exists. Inspect it first.');
        if (c || !(item instanceof CompItem) || item.name!==expected.title ||
            item.comment!=='CRReel/1 '+g.hash) fail('Conflicting reel identity. Stop and inspect.');
        c=item;
      }
    }
    for (i=0;i<g.sources.length;i++) {
      s=g.sources[i];
      id=expected.items[s.id];
      if (typeof id!=='number' || used['$'+id]) fail('Supply distinct source IDs for '+s.id);
      item=p.itemByID(id);
      if (!item || (!(item instanceof CompItem) && !(item instanceof FootageItem)) ||
          item.footageMissing || item.useProxy || item.duration/dt<s.minFrames-0.01) fail('Missing, proxied or short source '+s.id);
      if (s.id==='mix') {
        if (!item.hasAudio) fail('Missing audio mix');
      } else if (!item.hasVideo || item.width!==f.width || item.height!==f.height ||
                 item.pixelAspect!==1 || Math.abs(item.frameDuration-dt)>0.0000001)
        fail('Conform size, pixel aspect and rate for '+s.id);
      used['$'+id]=true;
      sources['$'+s.id]=item;
    }
    for (i=0;i<g.layers.length;i++) {
      d=g.layers[i];
      item=sources['$'+d.source];
      if (!item || !(d.start>=0 && d.end>d.start && d.end<=f.frames && d.offset>=0) ||
          item.duration/dt<d.offset+d.end-d.start-0.01) fail('Bad span for '+d.source);
      if (d.mate!==null && (d.mate!==i-1 || i===0 || g.layers[i-1].source!==d.source+'-matte'))
        fail('Missing luma pair for '+d.source);
    }
    if (inspectOnly) {
      if (!c) fail('No matching master. Do not assume a pending write failed.');
      if (c.width!==f.width || c.height!==f.height || c.pixelAspect!==1 ||
          Math.abs(c.frameDuration-dt)>0.0000001 || Math.round(c.duration/dt)!==f.frames ||
          c.numLayers!==g.layers.length || c.markerProperty.numKeys!==g.markers.length)
        fail('Incomplete or changed master. Inspect before recovery.');
    } else {
      c=p.items.addComp(expected.title,f.width,f.height,1,f.frames*dt,1/dt);
      c.comment='CRReel/1 '+g.hash;
    }
    dt=c.frameDuration;
    for (i=0;i<g.layers.length;i++) {
      d=g.layers[i];
      layer=inspectOnly?c.layer(g.layers.length-i):c.layers.add(sources['$'+d.source]);
      made.push(layer);
      if (!inspectOnly) {
        layer.name=d.source+(d.mate===null?'':' foreground');
        layer.startTime=(d.start-d.offset)*dt;
        layer.inPoint=d.start*dt;
        layer.outPoint=d.end*dt;
        if (d.source==='mix') {
          layer.enabled=false;
          layer.audioEnabled=true;
        } else if (layer.hasAudio) layer.audioEnabled=false;
        if (d.mate!==null) {
          matte=made[d.mate];
          layer.setTrackMatte(matte,TrackMatteType.LUMA);
          matte.enabled=false;
        }
      }
      if (!layer.source || layer.source.id!==sources['$'+d.source].id ||
          Math.abs(layer.inPoint/dt-d.start)>0.01 || Math.abs(layer.outPoint/dt-d.end)>0.01 ||
          Math.abs(layer.startTime/dt-(d.start-d.offset))>0.01 ||
          layer.stretch!==100 || layer.timeRemapEnabled || layer.solo ||
          (d.source==='mix' ? !layer.audioEnabled : (layer.hasAudio && layer.audioEnabled)) ||
          (d.mate!==null ? (!layer.trackMatteLayer || layer.trackMatteLayer.id!==made[d.mate].id ||
           layer.trackMatteType!==TrackMatteType.LUMA) : !!layer.trackMatteLayer))
        fail('Unexpected source, timing or matte for '+d.source+'. Inspect before recovery.');
      receipt.push({id:layer.id,source:layer.source.id,role:d.source,
        start:Math.round(layer.inPoint/dt),end:Math.round(layer.outPoint/dt),
        offset:Math.round((layer.inPoint-layer.startTime)/dt),mate:d.mate===null?null:layer.trackMatteLayer.id});
    }
    for (i=0;i<made.length;i++) {
      d=g.layers[i];
      if (made[i].enabled!==(!/^(mix|studio-matte|split-matte)$/.test(d.source)))
        fail('Unexpected visibility for '+d.source);
    }
    for (i=0;i<g.markers.length;i++) {
      marker=g.markers[i];
      if (!inspectOnly) c.markerProperty.setValueAtTime(marker.frame*dt,new MarkerValue(marker.notes.join(' / ')));
      if (Math.abs(c.markerProperty.keyTime(i+1)/dt-marker.frame)>0.01 ||
          c.markerProperty.keyValue(i+1).comment!==marker.notes.join(' / ')) fail('Review markers changed');
    }
    return {project:projectPath(),hash:g.hash,compId:c.id,layers:receipt,markers:c.markerProperty.numKeys};
  }
  // Read-only. Recover a guide without assuming the write completed. Check
  // native source, type and guide offsets after reopening as well as creation.
  function inspectStudy(path, expected) {
    var g=readGraph(path), p=app.project, f=g.format, dt=f.rate[1]/f.rate[0], i,j,layer,d,doc,item,guide;
    if (!expected || !expected.project || projectPath()!==expected.project || !expected.title ||
        g.kind!=='animatic' || g.hash!==expected.hash || !expected.audio || !expected.sound ||
        expected.sound.planHash!==g.planHash) fail('Wrong study, soundtrack or project');
    var picture=inspect(g.root), comp=picture.ok && p.itemByID(picture.compId);
    if (!picture.ok || picture.hash!==g.hash || !comp || comp.numLayers!==g.layers.length ||
        picture.markers.length!==g.markers.length) fail('Missing or changed study. Inspect before recovery.');
    for(i=1;i<=p.numItems;i++){
      item=p.item(i);
      if(item.name===expected.title){
        if(guide || !(item instanceof CompItem)) fail('Conflicting study title');
        guide=item;
      }
    }
    if(!guide || guide.numLayers<2 || !guide.layer(1).source || guide.layer(1).source.id!==comp.id ||
       !guide.layer(1).enabled || guide.layer(1).timeRemapEnabled || guide.layer(1).stretch!==100 ||
       Math.abs(guide.layer(1).startTime/dt)>.01 || Math.abs(guide.layer(1).inPoint/dt)>.01 ||
       Math.abs(guide.layer(1).outPoint/dt-f.frames)>.01) fail('Missing, retimed or changed picture in guide.');
    var fonts={}, count=0, tracks=[], sound=expected.sound, audio=File(expected.audio);
    for(i=0;i<2;i++){
      item=i?guide:comp;
      if(item.width!==f.width || item.height!==f.height || Math.abs(item.frameDuration-dt)>.0000001 ||
         Math.abs(item.duration/dt-f.frames)>.01 || item.useProxy) fail('Study format changed');
    }
    for(i=0;i<g.markers.length;i++) {
      if(g.markers[i].f!==picture.markers[i].f || g.markers[i].label!==picture.markers[i].label) fail('Study marker changed');
    }
    for(i=0;i<g.layers.length;i++) {
      d=g.layers[i];
      j=g.layers.length-i;
      layer=comp.layer(j);
      var observed=picture.layers[j-1];
      if(d.id!==observed.id || d.span[0]!==observed.span[0] || d.span[1]!==observed.span[1] ||
         !layer.enabled || layer.solo || layer.stretch!==100 || layer.parent) fail('Check study layer '+d.id);
      if(d.text) {
        doc=layer.property('ADBE Text Properties').property('ADBE Text Document').value;
        if(doc.text!==d.text || doc.font!==d.style.font) fail('Check native copy and font on '+d.id);
        fonts['$'+doc.font]=(fonts['$'+doc.font]||0)+1;
        count++;
      }
    }
    function checkAudio(index,file,frame,name) {
      var l=guide.layer(index);
      if(!l || !l.source || l.source.footageMissing || l.source.useProxy || !l.source.file ||
         l.source.file.fsName!==file.fsName || !l.audioEnabled || l.solo || l.stretch!==100 ||
         Math.abs(l.startTime/dt-frame)>.01 || Math.abs(l.inPoint/dt-frame)>.01 ||
         Math.abs(l.outPoint-Math.min(guide.duration,l.source.duration+l.startTime))>dt*.51)
        fail('Study audio changed. Inspect '+name);
      tracks.push({id:name,frame:Math.round(l.inPoint/dt),layerId:l.id});
    }
    checkAudio(guide.numLayers,audio,0,'dialogue');
    if (Math.abs(guide.layer(guide.numLayers).outPoint/dt-f.frames)>.51) fail('Incomplete voice');
    j=guide.numLayers-1;
    for(i=0;i<sound.cues.length;i++){
      var cue=sound.cues[i];
      if(!cue.muted && !sound.mute) {
        if(j<2 || !/^cue-[0-9]+\.wav$/.test(cue.file)) fail('Unexpected cue');
        checkAudio(j--,File(audio.parent.fsName+'/'+cue.file),cue.frame,cue.id);
      }
    }
    if(j!==1) fail('Unexpected guide layers');
    return {schema:1,compId:guide.id,format:{width:f.width,height:f.height,rate:f.rate,frames:f.frames},
      hash:g.hash,pictureId:comp.id,layers:comp.numLayers,text:count,fonts:fonts,tracks:tracks};
  }
  function assemble(path,expected) { return reel(path,expected,false); }
  function inspectReel(path,expected) { return reel(path,expected,true); }
  return {readGraph:readGraph,inspect:inspect,apply:apply,prepareSpeaker:prepareSpeaker,inspectFilm:inspectFilm,assemble:assemble,inspectReel:inspectReel,inspectStudy:inspectStudy};
})();
