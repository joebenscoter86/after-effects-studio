// A single Vision sequence per take. All frames travel over local pipes.
// Resize the model's output to the source raster before emitting a luma plane.
import Foundation
import CoreVideo
import Vision
import Accelerate

let args = CommandLine.arguments
let input = FileHandle.standardInput, output = FileHandle.standardOutput, log = FileHandle.standardError
func report(_ s:String) { log.write(Data((s+"\n").utf8)) }
guard args.count == 3, let w=Int(args[1]), let h=Int(args[2]), w>0, h>0, w<=8192, h<=8192 else {report("Pass width and height, then BGRA on stdin.");exit(2)}
let request = VNGeneratePersonSegmentationRequest()
request.qualityLevel = .accurate
request.outputPixelFormat = kCVPixelFormatType_OneComponent8
let handler = VNSequenceRequestHandler()
var frame=0
while true {
 var data=Data()
 while data.count < w*h*4 {
  let chunk=input.readData(ofLength: w*h*4-data.count)
  if chunk.isEmpty {break}
  data.append(chunk)
 }
 if data.isEmpty {break}
 guard data.count==w*h*4 else {report("Short frame \(frame)");exit(1)}
 try autoreleasepool {
  var buffer:CVPixelBuffer?
  let err=CVPixelBufferCreate(kCFAllocatorDefault,w,h,kCVPixelFormatType_32BGRA,[kCVPixelBufferIOSurfacePropertiesKey:[:] as CFDictionary] as CFDictionary,&buffer)
  guard err == 0, let src=buffer else {report("Buffer allocation failed");exit(1)}
  CVPixelBufferLockBaseAddress(src,[])
  let stride=CVPixelBufferGetBytesPerRow(src)
  data.withUnsafeBytes { bytes in
   for y in 0..<h {memcpy(CVPixelBufferGetBaseAddress(src)!.advanced(by:stride*y),bytes.baseAddress!.advanced(by:w*y*4),w*4)}
  }
  CVPixelBufferUnlockBaseAddress(src,[])
  try handler.perform([request], on:src,orientation:.up)
  guard let mask=request.results?.first?.pixelBuffer, CVPixelBufferGetPixelFormatType(mask)==kCVPixelFormatType_OneComponent8 else {report("No result \(frame)");exit(1)}
  let width=CVPixelBufferGetWidth(mask),height=CVPixelBufferGetHeight(mask),step=CVPixelBufferGetBytesPerRow(mask)
  CVPixelBufferLockBaseAddress(mask,.readOnly)
  var bytes=Data(count:w*h)
  let status: vImage_Error = bytes.withUnsafeMutableBytes { target in
   var src = vImage_Buffer(data:CVPixelBufferGetBaseAddress(mask),height:vImagePixelCount(height),width:vImagePixelCount(width),rowBytes:step)
   var dst = vImage_Buffer(data:target.baseAddress,height:vImagePixelCount(h),width:vImagePixelCount(w),rowBytes:w)
   return vImageScale_Planar8(&src,&dst,nil,vImage_Flags(kvImageHighQualityResampling))
  }
  CVPixelBufferUnlockBaseAddress(mask,.readOnly)
  guard status==kvImageNoError else {report("Resampling failed"); exit(1)}
  if frame%60==0 {report("\(frame) \(width)x\(height)")}
  output.write(bytes)
  frame+=1
 }
}
report("done \(frame)")
