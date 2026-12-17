// Optional separate screening comp. Load after studio.jsx in the same eval.run.
// CRStudioGuide(graph, {project, root, hash, compId, title, audio, captions, sound}).
// With sound, pass the cue manifest and its dialogue.wav as audio. The short
// WAVs beside it become separately movable layers. Never add the mix as well.
// The graph comes from CRStudio.readGraph. Audio is an authorized local WAV.
// All names and captions are data. The generated picture stays untouched.
function CRStudioGuide(graph, input) {
  function fail(reason) { throw new Error('Studio guide: '+reason); }
  var project=app.project;
  if (!project || !project.file || project.file.fsName!==input.project) fail('Project changed');
  if (!graph || graph.root!==input.root || graph.hash!==input.hash) fail('Wrong graph');
  var actual=CRStudio.inspect(input.root);
  if (!actual.ok || actual.compId!==input.compId || actual.hash!==input.hash) fail('Wrong composition or build');
  var source=AE.findItemById(input.compId);
  if (!(source instanceof CompItem)) fail('Missing source composition');
  var frames=graph.format.frames, dt=source.frameDuration;
  if (Math.round(source.duration/dt)!==frames || Math.abs(dt-graph.format.rate[1]/graph.format.rate[0])>0.0000001 ||
      source.width!==graph.format.width || source.height!==graph.format.height) fail('Picture format changed');
  if (typeof input.title!=='string' || !/\S/.test(input.title) || /[\r\n]/.test(input.title) || input.title.length>95) fail('Supply a short unique title');
  var i, title=input.title, bin=title+' assets';
  for (i=1;i<=project.numItems;i++) {
    var name=project.item(i).name;
    if (name===title || name===bin) fail('That title already exists');
  }
  if (typeof input.audio!=='string' || !/\.wav$/i.test(input.audio)) fail('Use a local WAV');
  var file=File(input.audio);
  if (!file.exists || file.fsName!==input.audio) fail('Use the verified absolute WAV path');
  var cues=input.captions || [], cue, end=0;
  function integer(n) { return typeof n==='number' && isFinite(n) && Math.floor(n)===n; }
  if (!(cues instanceof Array)) fail('Expected an array of caption cues');
  for (i=0;i<cues.length;i++) {
    cue=cues[i];
    if (!cue || !(cue.span instanceof Array) || cue.span.length!==2 ||
        !integer(cue.span[0]) || !integer(cue.span[1]) || cue.span[0]<end ||
        cue.span[1]<=cue.span[0] || cue.span[1]>frames ||
        typeof cue.text!=='string' || !/\S/.test(cue.text)) fail('Bad caption '+i);
    end=cue.span[1];
  }
  var sound=input.sound, clips=[], tracks=[], clip, spec, used={}, reserved={};
  if (sound!==undefined) {
    if (!sound || sound.schema!==1 || sound.planHash!==graph.planHash ||
        sound.frames!==frames || sound.audioHz!==graph.format.audioHz ||
        !(sound.cues instanceof Array) || file.name!=='dialogue.wav')
      fail('Supply the matching cue manifest and its dialogue.wav');
    for (i=0;i<sound.cues.length;i++) {
      spec=sound.cues[i];
      if (!spec || !integer(spec.frame) || spec.frame<0 || spec.frame>=frames ||
          typeof spec.id!=='string' || !/^[a-z0-9_-]+$/i.test(spec.id) ||
          used['$'+spec.id] || !/^cue-[0-9]+\.wav$/.test(spec.file))
        fail('Invalid audio cue '+i);
      used['$'+spec.id]=true;
      if (sound.mute || spec.muted) continue;
      clip=File(file.parent.fsName+'/'+spec.file);
      if (!clip.exists) fail('Missing clip '+spec.file);
      clips.push({file:clip,frame:spec.frame,id:spec.id});
      reserved['$'+spec.frame]=true;
    }
  }
  var folder=project.items.addFolder(bin);
  var audio=project.importFile(new ImportOptions(file));
  audio.parentFolder=folder;
  if (!audio.hasAudio || Math.abs(audio.duration-source.duration)>dt) fail('Inspect the imported guide. Audio must match the picture duration.');
  var w=source.width, h=source.height;
  var comp=project.items.addComp(title,w,h,1,source.duration,source.frameRate);
  comp.parentFolder=folder;
  comp.comment='CRStudioGuide/1 '+JSON.stringify({source:input.compId,hash:actual.hash});
  var guide=comp.layers.add(audio);
  guide.name=sound ? 'Dialogue' : 'Guide audio';
  if (sound && sound.mute) guide.audioEnabled=false;
  for (i=0;i<clips.length;i++) {
    spec=clips[i];
    var sourceAudio=project.importFile(new ImportOptions(spec.file));
    sourceAudio.parentFolder=folder;
    if (!sourceAudio.hasAudio) fail('Check audio clip '+spec.id);
    var track=comp.layers.add(sourceAudio);
    track.name='Cue '+spec.id;
    track.startTime=spec.frame*dt;
    tracks.push({id:spec.id,name:track.name,layerId:track.id,frame:Math.round(track.inPoint/dt)});
  }
  comp.layers.add(source).name='Editable picture';
  var size=Math.round(Math.min(w,h)*0.056), names=[];
  function put(layer,key,value) { layer.property('ADBE Transform Group').property('ADBE '+key).setValue(value); }
  function fit(layer,label,a,b,y) {
    layer.name=label;
    layer.inPoint=a*dt;
    layer.outPoint=b*dt;
    put(layer,'Position',[w/2,y]);
  }
  function caption(text,a,b,top) {
    var layer=comp.layers.addText(text);
    var doc=layer.property('ADBE Text Properties').property('ADBE Text Document');
    var v=doc.value;
    v.resetCharStyle();
    v.fontSize=size;
    v.justification=ParagraphJustification.CENTER_JUSTIFY;
    v.applyFill=true; v.fillColor=[1,.965,.875]; v.applyStroke=false; v.fauxBold=true;
    v.autoLeading=false; v.leading=size*1.23;
    function width(t) { v.text=t; doc.setValue(v); return layer.sourceRectAtTime(0,false).width; }
    var lines=[], parts=text.split(/\r\n?|\n/);
    for (var p=0;p<parts.length;p++) {
      var words=parts[p].split(/\s+/), s='';
      for (var k=0;k<words.length;k++) if (words[k]) {
        var next=s ? s+' '+words[k] : words[k];
        if (s && width(next)>w*.82) { lines.push(s); s=words[k]; }
        else s=next;
      }
      if (s) lines.push(s);
    }
    width(lines.join('\r'));
    var rect=layer.sourceRectAtTime(0,false);
    var scale=Math.min(1,.82*w/Math.max(rect.width,1),h*.24/(lines.length*size*1.23));
    var bh=(lines.length*1.23+.45)*size*scale, bw=(rect.width+size)*scale;
    var y=top ? .09*h+bh/2 : .91*h-bh/2;
    var backing=comp.layers.addShape();
    var contents=backing.property('ADBE Root Vectors Group');
    var box=contents.addProperty('ADBE Vector Shape - Rect');
    box.property('ADBE Vector Rect Size').setValue([bw,bh]);
    box.property('ADBE Vector Rect Roundness').setValue(.26*size);
    contents.addProperty('ADBE Vector Graphic - Fill').property('ADBE Vector Fill Color').setValue([.067,.09,.078]);
    put(backing,'Opacity',93);put(backing,'Anchor Point',[0,0]);
    backing.moveAfter(layer);
    fit(backing,'Caption backing '+a,a,b,y);
    put(layer,'Anchor Point',[rect.left+rect.width/2,rect.top+rect.height/2]);
    put(layer,'Scale',[scale*100,scale*100]);
    fit(layer,'Caption '+a,a,b,y);
    names.push(layer.name);
  }
  // Never jump a caption across the screen halfway through a sentence.
  // Reserve the bottom of the reveal for the operator even if a cue starts early.
  for (i=0;i<cues.length;i++) {
    cue=cues[i];
    var reveal=graph.shots[2].span;
    var atTop=cue.span[0]<graph.shots[0].span[1] || (cue.span[0]<reveal[1] && cue.span[1]>reveal[0]);
    caption(cue.text,cue.span[0],cue.span[1],atTop);
  }
  // Leave room for sound.markers at each clip's actual in-point.
  for (i=0;i<graph.markers.length;i++) if (!reserved['$'+graph.markers[i].f])
    comp.markerProperty.setValueAtTime(graph.markers[i].f*dt,new MarkerValue(graph.markers[i].label));
  comp.openInViewer(); comp.time=0;
  return {ok:true,project:project.file.fsName,compId:comp.id,sourceId:source.id,hash:actual.hash,
    folderId:folder.id,audioId:audio.id,tracks:tracks,captions:names,frames:Math.round(comp.duration/comp.frameDuration)};
}
