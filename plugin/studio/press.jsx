// Function body for the inspected local eval.run controller. No switching,
// file writes, external scripts, expressions, queue or nested undo groups.
var P=app.project, j=args.job, poses=args.poses, W=j.width, H=j.height, K=W/4.65;
var comp,old,i,L,T,rate=30,zero=[0,0],gold=2,ink=5,red=6,paper=4,paint=1,chrome=3;
function requirePress(ok,message){if(!ok)throw Error(message);}
requirePress(P && P.file && P.file.fsName===args.project && P.dirty===false &&
  P.renderQueue.numItems===0 && !P.renderQueue.rendering && P.bitsPerChannel===8,"Check saved 8 bpc scratch project and queue");
requirePress(app.fonts.getFontsByPostScriptName("HelveticaNeue-CondensedBlack").length,"Check Helvetica Neue Condensed Black");
if(args.prior){
  requirePress(P.numItems===(args.plate?3:2),"Expected the original transfer alone");
  for(i=1;i<=P.numItems;i++)if(P.item(i) instanceof CompItem)old=P.item(i);
  requirePress(old && old.comment===args.prior && old.width===W && old.height===H &&
    old.frameRate===rate && Math.round(rate*old.duration)===j.frames,"Expected exact prior composition");
  comp=old.duplicate();
}else{
  requirePress(P.numItems===0,"Start with an empty saved scratch project");
  comp=P.items.addComp("Press",W,H,1,j.frames/rate,rate);
}
comp.name=(args.plate?"Linked ":"Illustrated ")+j.id+" v"+j.revision;
comp.comment=args.identity;

function xyz(x,y,z){return [W/2+x*K,H/2-y*K,-z*K];}
function world(a){return xyz(a[0],a[1],a[2]);}
function color(n){
  var c=args.materials[n];
  return [c[0]/255,c[1]/255,c[2]/255];
}
function move(layer,pos,rx){
  if(pos.length===3)layer.threeDLayer=true;
  layer.transform.position.setValue(pos);
  if(rx)layer.transform.xRotation.setValue(rx);
}
function path(name,pos,w,h,r,mat,rx,vertices){
  var layer=comp.layers.addShape(),group=layer.property("ADBE Root Vectors Group"),s,line,t;
  layer.name=name;layer.comment="material-"+mat;
  if(vertices){
    line=group.addProperty("ADBE Vector Shape - Group");
    s=new Shape();s.vertices=vertices;s.closed=true;
    line.property("ADBE Vector Shape").setValue(s);
  }else{
    line=group.addProperty("ADBE Vector Shape - Rect");
    line.property("ADBE Vector Rect Size").setValue([w*K,h*K]);
    line.property("ADBE Vector Rect Roundness").setValue(r*K);
  }
  group.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(color(mat));
  move(layer,pos,rx);
  return layer;
}
function textValue(layer,size,maxWidth){
  var p=layer.property("ADBE Text Properties").property("ADBE Text Document"),d=p.value,b;
  d.text=j.title;d.font="HelveticaNeue-CondensedBlack";d.fontSize=size;
  d.applyFill=true;d.fillColor=color(red);d.applyStroke=false;d.tracking=55;
  d.justification=ParagraphJustification.CENTER_JUSTIFY;p.setValue(d);
  b=layer.sourceRectAtTime(j.hit/rate,false);
  if(b.width>maxWidth){d.fontSize=size*maxWidth/b.width;p.setValue(d);b=layer.sourceRectAtTime(j.hit/rate,false);}
  layer.transform.anchorPoint.setValue(layer.threeDLayer?[b.left+b.width/2,b.top+b.height/2,0]:[b.left+b.width/2,b.top+b.height/2]);
}
function caption(name,pos,rx){
  var l=comp.layers.addText(j.title);l.name=name;move(l,pos,rx);
  textValue(l,rx ? .31*K:.43*K,rx?1.23*K:2*K);
  return l;
}
function media(name,path,seq){
  var opt=new ImportOptions(new File(path)),item,l;
  if(seq){opt.sequence=true;opt.forceAlphabetical=false;}
  item=P.importFile(opt);
  if(seq){
    item.mainSource.conformFrameRate=30;
    item.mainSource.alphaMode=AlphaMode.STRAIGHT;
    requirePress(item.width===W && item.height===H && Math.round(rate*item.duration)===j.frames,"Check plate sequence");
  }else requirePress(item.hasAudio && Math.abs(item.duration-j.frames/rate)<.0001,"Check impact mix");
  if(old){l=comp.layer(name);l.replaceSource(item,false);}
  else {l=comp.layers.add(item);l.name=name;}
  return l;
}
function draw(){
  var q,side,v,k,pts=[],cam=comp.layers.addCamera("Orbit",[W/2,H/2]);
  for(k=0;k<j.frames;k++){
    v=poses[k].view;
    cam.transform.position.setValueAtTime(k/rate,world(v.eye));
    cam.transform.pointOfInterest.setValueAtTime(k/rate,world(v.target));
  }
  cam.property("ADBE Camera Options Group").property("ADBE Camera Zoom").setValue(W*v.focal);
  path("Orbit shadow",xyz(.08,-.02,-.09),3.04,2.56,.32,ink,-90).transform.opacity.setValue(args.plate?7:16);
  if(args.plate){
    media("Blender linked plate",args.plate,true);
    return;
  }
  for(side=-1;side<=1;side+=2){
    path("Foot "+side,xyz(side,.064,.82),.34,.14,.05,ink);
    path("Foot rear "+side,xyz(side,.064,-.82),.34,.14,.05,ink);
  }
  path("Base edge",xyz(0,.25,1.15),2.64,.34,.06,paint);
  path("Base pinstripe",xyz(0,.24,1.16),2.62,.033,.01,gold);
  for(side=-1;side<=1;side+=2)path("Side "+side,xyz(1.31*side,.25,0),2.28,.34,.04,ink).transform.yRotation.setValue(90);
  path("Base",xyz(0,.421,0),2.65,2.33,.1,paint,-90);
  path("Bed",xyz(0,.46,.22),1.97,1.65,.05,ink,-90);
  path("Card",xyz(0,.501,.27),1.76,1.55,.035,paper,-90);
  for(q=0;q<3;q++)path("Card line "+q,xyz(-.58,.508,.8-.06*q),.26+.07*q,.024,0,ink,-90);
  for(q=0;q<10;q++)path("Index "+q,xyz(.36+.04*q,.509,.8),q%2 ? .025:.013,.17,0,ink,-90);
  caption("Imprint",xyz(0,.507,.215),-90);
  path("Rear",xyz(0,1.7,-.92),.83,2.47,.14,gold);
  path("Tower",xyz(0,1.7,-.66),.77,2.47,.12,paint);
  path("Tower inset",xyz(0,1.28,-.62),.21,1.18,.1,ink);
  path("Bridge",xyz(0,2.4,-.2),.73,1.5,.15,paint,-90);
  path("Bridge lip",xyz(0,2.39,.54),.8,.52,.095,paint);
  for(q=0;q<3;q++)path("Inlay "+q,xyz(0,2.315+q*.075,.56),.27,.031,.01,gold);
  path("Guide",xyz(0,2.63,.2),.48,.085,.03,gold);
  path("Socket",xyz(0,2.12,.2),.48,.06,.015,gold);
  path("Seat",xyz(0,1.3,.2),.4,.125,.025,gold);
  path("Die",xyz(0,1,.58),1.58,.136,.025,ink);
  path("Die edge",xyz(0,1,.6),1.65,.18,.036,gold);
  path("Die lip",xyz(0,1,.61),1.65,.063,.02,paint);
  path("Die top",xyz(0,1,.2),1.64,.81,.08,gold,-90);
  path("Piston",xyz(0,2,.18),.202,2,0,chrome);
  path("Rod light",xyz(-.06,2,.195),.034,2,0,paper);
  for(q=0;q<5;q++){
    pts=[[0,-.022*K],[.29*K,-.076*K],[.29*K,-.022*K],[0,.046*K],[-.29*K,.093*K],[-.29*K,.041*K]];
    path("Spring "+q,xyz(0,1,.32),0,0,0,chrome,0,pts);
  }
  for(side=-1;side<=1;side+=2){
    path("Arm "+side,xyz(side*.2,2.86,-.78),.13,1.76,.05,gold).transform.anchorPoint.setValue([0,-.88*K,0]);
    path("Grip "+side,xyz(side*.55,3,0),.58,.333,.15,red);
    path("Ferrule "+side,xyz(side*.32,3,0),.061,.32,.03,gold);
  }
  path("Pin",xyz(0,2.86,-.78),.92,.174,.07,chrome);
  path("Handle",xyz(0,3,0),1.68,.185,.06,chrome);
}
function keys(layer,times,values){
  var k=layer.numKeys;
  while(k)layer.removeKey(k--);
  layer.setValuesAtTimes(times,values);
}
function stamp(){
  var f,a,g,side,name,clock=[],track={},q,k,t,p,base=j.hit/rate;
  function push(n,v){if(!track[n])track[n]=[];track[n].push(v);}
  if(!args.plate){
    comp.layer("Imprint").inPoint=base;
    for(f=0;f<j.frames;f++){
      clock.push(f/rate);a=poses[f].anchors;g=a.contact[1];p=a.handle;
      push("Seat",xyz(0,g+.32,.2));push("Die",xyz(0,g+.068,.58));
      push("Die edge",xyz(0,g+.177,.6));push("Die top",xyz(0,g+.273,.2));push("Die lip",xyz(0,g+.254,.61));
      push("Piston",xyz(0,(g+3.16+poses[f].gap)/2,.18));
      push("Rod light",xyz(-.06,(g+3.16+poses[f].gap)/2,.195));
      for(q=0;q<5;q++)push("Spring "+q,xyz(0,g+.34+(2.09-g-.34)*(q+.5)/5,.32));
      push("Handle",world(p));
      for(side=-1;side<=1;side+=2){
        push("Grip "+side,xyz(side*.55,p[1],p[2]+.035));push("Ferrule "+side,xyz(side*.32,p[1],p[2]+.044));
        push("Arm "+side,-90-poses[f].joint*180/Math.PI);
      }
    }
    for(name in track)if(track.hasOwnProperty(name)){
      t=comp.layer(name).transform;
      keys(name.indexOf("Arm ")===0?t.xRotation:t.position,clock,track[name]);
    }
  }
  // The strike is the cause. The audience should discover the mark on the
  // paper before reading the larger type. Follow the lift on a revised cue.
  base=args.reveal/rate;
  var l=comp.layer("Caption");
  l.inPoint=base;
  keys(l.transform.scale,[base,base+3/rate,base+8/rate],[[118,65],[97,108],[100,100]]);
  for(side=-1;side<=1;side+=2){
    l=comp.layer("Rule "+side);l.inPoint=base;
    keys(l.transform.scale,[base,base+7/rate],[[0,100],[100,100]]);
  }
}
if(!old){
  path("Field",[W/2,H/2],4.7,6.3,0,paper);
  media("Impact",args.sound,false);
  draw();
  caption("Caption",[W*.5,H*.93],0);
  for(i=-1;i<=1;i+=2)path("Rule "+i,[W*(.5+i*.334),H*.93],.72,.03,.01,red);
  stamp();
}else{
  if(args.plate)media("Blender linked plate",args.plate,true);
  if(args.delta.title){
    textValue(comp.layer("Caption"),.43*K,2*K);
    if(!args.plate)textValue(comp.layer("Imprint"),.31*K,1.23*K);
  }
  if(args.delta.hit)media("Impact",args.sound,false);
  stamp();
  if(!args.plate && (args.delta.paint || args.delta.alloy)){
    for(i=1;i<=comp.numLayers;i++){
      L=comp.layer(i);
      if(L.comment==="material-1" || L.comment==="material-2"){
        T=L.property("ADBE Root Vectors Group").property("ADBE Vector Graphic - Fill");
        T.property("ADBE Vector Fill Color").setValue(color(Number(L.comment.slice(9))));
      }
    }
  }
}
return {comp:comp.id,identity:comp.comment,name:comp.name,layers:comp.numLayers,project:P.file.fsName};
