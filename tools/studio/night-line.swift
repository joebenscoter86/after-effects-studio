// Original illustrated source for the reversible edit fixture. Prints BGRA frames.
// swiftc -O night-line.swift -o night-line && ./night-line journey 190 > journey.bgra
import AppKit

let W=720, H=1280, ink=0x102331, paper=0xffefc9, gold=0xffb941, red=0xe6512d
let rgb=CGColorSpaceCreateDeviceRGB()
let c=CGContext(data:nil,width:W,height:H,bitsPerComponent:8,bytesPerRow:4*W,space:rgb,
    bitmapInfo:CGImageAlphaInfo.premultipliedFirst.rawValue | CGBitmapInfo.byteOrder32Little.rawValue)!
c.translateBy(x:0,y:1280); c.scaleBy(x:1,y:-1)
let gc=NSGraphicsContext(cgContext:c,flipped:true)
func color(_ v:Int,_ alpha:Double=1)->NSColor {
    NSColor(deviceRed:Double((v>>16)&255)/255,green:Double((v>>8)&255)/255,blue:Double(v&255)/255,alpha:alpha)
}
func box(_ x:Double,_ y:Double,_ w:Double,_ h:Double,_ v:Int,_ rad:Double=0){
    c.setFillColor(color(v).cgColor)
    let r=CGRect(x:x,y:y,width:w,height:h)
    if rad==0 { c.fill(r) } else { c.addPath(CGPath(roundedRect:r,cornerWidth:rad,cornerHeight:rad,transform:nil));c.fillPath() }
}
func dot(_ x:Double,_ y:Double,_ r:Double,_ v:Int){
    c.setFillColor(color(v).cgColor);c.fillEllipse(in:CGRect(x:x-r,y:y-r,width:r*2,height:r*2))
}
func line(_ x:Double,_ y:Double,_ X:Double,_ Y:Double,_ w:Double,_ v:Int){
    c.setStrokeColor(color(v).cgColor);c.setLineWidth(w);c.move(to:CGPoint(x:x,y:y));c.addLine(to:CGPoint(x:X,y:Y));c.strokePath()
}
func text(_ value:String,_ x:Double,_ y:Double,_ size:Double,_ v:Int,_ face:String="HelveticaNeue-Bold",_ spacing:Double=0,_ fit:Double=680){
    let font=NSFont(name:face,size:size) ?? NSFont.systemFont(ofSize:size,weight:.bold)
    let run=NSAttributedString(string:value,attributes:[.font:font,.foregroundColor:color(v),.kern:spacing])
    c.saveGState();c.translateBy(x:x,y:y);c.scaleBy(x:min(1,fit/run.size().width),y:1)
    run.draw(at:.zero);c.restoreGState()
}
func grad(_ from:Int,_ to:Int,_ y:Double,_ Y:Double){
    let g=CGGradient(colorsSpace:rgb,colors:[color(from).cgColor,color(to).cgColor] as CFArray,locations:[0,1])!
    c.drawLinearGradient(g,start:CGPoint(x:0,y:y),end:CGPoint(x:0,y:Y),options:[.drawsBeforeStartLocation,.drawsAfterEndLocation])
}
func ease(_ t:Double)->Double {let u=max(0,min(1,t));return u*u*(3-2*u)}
func mast(_ v:Int){
    for i in 0..<3 {let x=Double(i)*13+65;line(x,92,x+14,64,8,v)}
    text("NIGHTLINE",122,60,28,v,"HelveticaNeue-Bold",2)
    text("NL   –   048",497,61,24,v,"Menlo-Bold",0)
    line(63,119,657,119,2,v)
}
func train(_ f:Double){
    let front=30+f*7.3
    c.saveGState();c.translateBy(x:front,y:826);c.rotate(by:-0.05)
    for j in 0..<5{
        let x = -Double(j+1)*255
        box(x,0,251,48,0x132836,6)
        box(x+1,2,248,37,0xfff1c6,5)
        box(x,8,250,25,0xc44020,3)
        for k in 0..<9{
            let xx=x+9+Double(k)*26
            box(xx,11,18,16,0x122735,2)
            box(xx+2,12,14,11,k%3==0 ? 0xdc8239:0xffca57,1)
            if k%3 != 1 {dot(xx+9,20,4,0x122735)}
        }
        box(x+4,43,250,7,ink)
        if j==0{
            box(-32,0,30,42,red,5)
            box(-19,7,18,20,ink,4)
            c.setShadow(offset:.zero,blur:30,color:color(paper).cgColor);dot(-3,34,5,paper)
            c.setShadow(offset:.zero,blur:0,color:nil)
        }
    }
    c.restoreGState()
}
func ridge(_ base:Double,_ height:Double,_ offset:Double,_ v:Int){
    c.beginPath(); c.move(to:CGPoint(x:-4,y:1280))
    for x in stride(from:-4.0,through:728.0,by:4.0){
        let t=x+offset
        let wave=0.48*sin(t*0.011)+0.23*sin(t*0.026)+0.08*sin(t*0.06)+0.02*cos(t*0.39)
        c.addLine(to:CGPoint(x:x,y:base+height*wave))
    }
    c.addLine(to:CGPoint(x:728,y:1280));c.setFillColor(color(v).cgColor);c.fillPath()
}
func view(_ f:Double){
    c.saveGState();c.clip(to:CGRect(x:0,y:0,width:720,height:910))
    grad(0xffe7b9,0xec6737,50,790)
    dot(490,574,155,0xfff0be)
    for k in 0..<7{
        let x=Double(k)*43+15+f*0.21,y=481+sin(Double(k)*0.6)*40
        line(x,y,x+8,y+5,2,ink);line(x+8,y+5,x+20,y-2,2,ink)
    }
    ridge(656,196,90+f*0.15,0xd75a36)
    ridge(746,215,327+f*0.32,0x864338)
    ridge(817,130,153+f*0.61,0x344553)
    for i in 0..<80 {
        let x=Double((i*197)%940)-f*0.9
        let y=815+sin(Double(i)*3)*32
        box(x,y,Double(9+i%7),104,0x293c46)
        if i%3 != 0 {box(x+2,y+8,3,4,0xffbd56)}
    }
    c.restoreGState()
    c.saveGState(); c.clip(to:CGRect(x:0,y:910,width:720,height:370))
    grad(0xd47854,0x254757,910,1160)
    for k in 0..<100{
        let x=Double(k*257%216)+344+sin(Double(k)+f*0.03)*44
        box(x,911+Double(k*53%186),Double(k%31+12),2,0xe9a15e)
    }
    c.restoreGState()
    let dx=f*1.8
    for n in -1...6{
        let x=Double(n)*182-dx,y=878-0.05*(x-30-f*7.3)
        box(x-16,y,32,310,ink)
        box(x-16,y+56,32,7,0xa55238)
        for p in 0..<2 {
            let d=p==0 ? -1.0:1.0
            for u in stride(from:0.0,through:91.0,by:2.0){
                let h=104-sqrt(max(0,91*91-(91-u)*(91-u)))
                box(x+d*u-1.5,y-d*u*0.05-15,3,17+h,ink)
            }
        }
        line(x,y-2,x,y-135,3,ink)
        line(x-11,y-125,x+20,y-125,3,ink)
        line(x,y-100,x+18,y-125,2,ink)
    }
    let h=875+0.05*(30+f*7.3)
    line(-5,h-122,730,h-159,1.5,ink);line(-5,h,730,h-37,14,ink)
    train(f)
    ridge(1090,179,365+f*2.1,0x153644)
    ridge(1180,175,200+f*3.2,ink)
    mast(ink)
    text("Meridian",53,146,166,ink,"HelveticaNeue-Bold",-8,596)
    text("THE LAST TRAIN",65,344,28,ink,"HelveticaNeue-Bold",3)
    text("23:48",538,338,37,ink,"Menlo-Bold",-1)
    line(64,323,656,323,2,ink)
}
func board(_ f:Double,_ digit:String){
    grad(0x2b414b,0x08141c,0,1280)
    mast(paper)
    text("Meridian",58,171,124,paper,"HelveticaNeue-Bold",-6,604)
    text("PLATFORM",64,390,44,gold,"HelveticaNeue-Bold",3)
    for j in 0...1{
        let x=Double(j)*307+61
        let t=ease((f-Double(j)*3)/9)
        box(x-4,484,302,390,0x040c11,16)
        box(x,488,294,378,0x202b33,13)
        box(x+1,489,292,184,0x2d3b42,11)
        c.saveGState();c.translateBy(x:x,y:677);c.scaleBy(x:1,y:max(0.001,t))
        text(j==0 ? "0":digit,23,-215,362,gold,"Menlo-Bold",0,255)
        c.restoreGState()
        box(x,674,294,7,0x060e12)
        box(x,683,294,2,0x475256)
        for offset in [5.0,278.0]{box(x+offset,651,11,54,0x081016,4)}
    }
    line(63,949,657,949,2,0x728087)
    text("23:48",60,983,62,paper,"Menlo-Bold",-2)
    dot(456,1024,9,0x7ad0a5)
    text("ON TIME",481,1002,33,paper,"HelveticaNeue-Bold",1)
}
func route(_ f:Double){
    // The passenger waits at the junction through the explanation, then
    // follows the connection rather than riding past the interchange.
    let p=ease((f-96)/39)
    grad(0x182e3b,0x081821,10,1280)
    mast(paper)
    let a=1-ease((f-61)/8),b=ease((f-69)/10)
    c.saveGState();c.setAlpha(a)
    text("No stop at",58,161,104,paper,"HelveticaNeue-Bold",-4)
    text("Harbor",56,259,146,0xff794e,"HelveticaNeue-Bold",-6)
    c.restoreGState()
    c.saveGState();c.setAlpha(b)
    text("Change at",58,161,104,paper,"HelveticaNeue-Bold",-4)
    text("Union",56,259,146,gold,"HelveticaNeue-Bold",-6)
    c.restoreGState()
    c.saveGState();c.clip(to:CGRect(x:0,y:457,width:720,height:823))
    for k in 0..<29{
        let x=Double(k)*33-70-f*0.075
        line(x,440,x-203,1330,1,0x2b414b)
        let y=Double(k)*33+459
        line(0,y,720,y+163,1,0x2b414b)
    }
    line(142,457,142,1104,22,gold)
    let start=CGPoint(x:142,y:620),end=CGPoint(x:510,y:862)
    func branch(_ v:Int){
        c.move(to:start);c.addCurve(to:end,control1:CGPoint(x:309,y:620),control2:CGPoint(x:342,y:862))
        c.setLineWidth(15);c.setStrokeColor(color(v).cgColor);c.strokePath()
    }
    let q=1-p
    let x=142*q*q*q+3*309*q*q*p+3*342*q*p*p+510*p*p*p
    let y=620+242*p*p*(3-2*p)
    c.saveGState();c.setLineDash(phase:0,lengths:[12,10]);branch(0x506574);c.restoreGState()
    c.saveGState();c.clip(to:CGRect(x:142,y:595,width:x-142,height:290));branch(0x81d5c5);c.restoreGState()
    let pulse=sin(ease((f-67)/30)*Double.pi)
    dot(142,620,37+12*pulse,ink);dot(142,620,30+9*pulse,paper);dot(142,620,15+4*pulse,ink)
    text("Union",204,535,54,paper,"HelveticaNeue-Bold",-2)
    dot(510,862,31,ink);dot(510,862,23,p>0.92 ? 0x81d5c5:0x506574)
    dot(510,862,12,ink)
    text("Harbor",419,914,52,paper,"HelveticaNeue-Bold",-1,230)
    dot(142,1104,35,gold);dot(142,1104,15,ink)
    text("Meridian",204,1068,54,paper,"HelveticaNeue-Bold",-2)
    let dy=470+ease(f/42)*150+(y-620)
    dot(x,dy,13,ink);dot(x,dy,9,p<0.01 ? gold:0x81d5c5)
    c.restoreGState()
}

let kind=CommandLine.arguments[1], frames=Int(CommandLine.arguments[2])!
var state:UInt32=4898
let grain=(0..<(W*H+4096)).map{_ -> Int in
    state=state &* 1664525 &+ 1013904223
    return Int(state>>28)-8
}
NSGraphicsContext.current=gc
let data=c.data!.assumingMemoryBound(to:UInt8.self)
for frame in 0..<frames {
    autoreleasepool {
        let f=Double(frame)
        if kind=="sign" {board(f,"3")}
        else if kind=="last" {route(f)}
        else if kind=="reject" && frame>=56 {board(f-56,"5")}
        else {view(f)}
        c.flush()
        for i in 0..<(W*H){
            let value=(grain[i]*3+grain[i+((frame*3121)&4095)])/4
            for j in 0..<3 {let k=4*i+j;data[k]=UInt8(clamping:Int(data[k])+value)}
        }
        FileHandle.standardOutput.write(Data(bytesNoCopy:data,count:W*H*4,deallocator:.none))
    }
}
