// Local Core Text outlines. One tightly cropped 8-bit coverage map per line.
import Foundation
import CoreText
import CoreGraphics

struct Line:Decodable {let text:String;let font:String;let tracking:Double}
struct Result:Encodable {let font:String;let width:Int;let height:Int}
func reject(_ s:String)->Never {
    FileHandle.standardError.write(Data((s+"\n").utf8))
    exit(1)
}
let inputs=try JSONDecoder().decode([Line].self,from:FileHandle.standardInput.readDataToEndOfFile())
var report=[Result]()
for (index,entry) in inputs.enumerated(){
    let size:CGFloat=180
    let face=CTFontCreateWithName(entry.font as CFString,size,nil)
    if (CTFontCopyPostScriptName(face) as String) != entry.font {reject("Unavailable face "+entry.font)}
    let text=NSAttributedString(string:entry.text,attributes:[
        NSAttributedString.Key(kCTFontAttributeName as String):face,
        NSAttributedString.Key(kCTKernAttributeName as String):size*entry.tracking/1000
    ])
    let line=CTLineCreateWithAttributedString(text)
    let path=CGMutablePath()
    for run in CTLineGetGlyphRuns(line) as! [CTRun]{
        let attributes=CTRunGetAttributes(run) as NSDictionary
        let actual=attributes[kCTFontAttributeName] as! CTFont
        if (CTFontCopyPostScriptName(actual) as String) != entry.font {reject("Unexpected substitute in "+entry.font)}
        for i in 0..<CTRunGetGlyphCount(run){
            var glyph=CGGlyph(),p=CGPoint()
            CTRunGetGlyphs(run,CFRange(location:i,length:1),&glyph)
            CTRunGetPositions(run,CFRange(location:i,length:1),&p)
            if glyph==0 {reject("Missing glyph in "+entry.font)}
            if let outline=CTFontCreatePathForGlyph(actual,glyph,nil) {
                path.addPath(outline,transform:CGAffineTransform(translationX:p.x,y:p.y))
            }
        }
    }
    let b=path.boundingBoxOfPath
    if b.isEmpty || b.width>20000 || b.height>600 {reject("Empty or excessive line")}
    let scale=min(3,2600/b.width)
    let w=Int(ceil(b.width*scale))+4,h=Int(ceil(b.height*scale))+4
    guard let c=CGContext(data:nil,width:w,height:h,bitsPerComponent:8,bytesPerRow:w,
        space:CGColorSpaceCreateDeviceGray(),bitmapInfo:CGImageAlphaInfo.none.rawValue) else {reject("Type raster failed")}
    c.setFillColor(gray:0,alpha:1);c.fill(CGRect(x:0,y:0,width:w,height:h))
    c.translateBy(x:2-b.minX*scale,y:2-b.minY*scale)
    c.scaleBy(x:scale,y:scale)
    c.addPath(path);c.setFillColor(gray:1,alpha:1);c.fillPath()
    try Data(bytes:c.data!,count:w*h).write(to:URL(fileURLWithPath:String(index)+".gray"),options:.withoutOverwriting)
    report.append(Result(font:entry.font,width:w,height:h))
}
FileHandle.standardOutput.write(try JSONEncoder().encode(report))
