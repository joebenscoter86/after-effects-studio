// The reader gets pixels only. Never send the expected copy as a hint.
import Foundation
import CoreGraphics
import Vision

struct Reading: Encodable {
    let text: String
    let box: [Double]
    let confidence: Float
}
func fail(_ message: String) -> Never {
    FileHandle.standardError.write(Data((message + "\n").utf8))
    exit(1)
}
let args = CommandLine.arguments
guard args.count == 3, let width = Int(args[1]), let height = Int(args[2]),
      (32...4096).contains(width), (32...4096).contains(height) else { fail("Check the review size.") }
let input = FileHandle.standardInput
let limit = width * height * 4
let space = CGColorSpaceCreateDeviceRGB()
let opts = CGBitmapInfo(rawValue: CGImageAlphaInfo.noneSkipLast.rawValue)
let request = VNRecognizeTextRequest()
request.recognitionLevel = .accurate
request.recognitionLanguages = ["en-US"]
request.usesLanguageCorrection = false
request.minimumTextHeight = 0.008
let encoder = JSONEncoder()
do {
    while true {
        var bytes = Data()
        while bytes.count < limit {
            let chunk = input.readData(ofLength: limit - bytes.count)
            if chunk.isEmpty { break }
            bytes.append(chunk)
        }
        if bytes.isEmpty { break }
        guard bytes.count == limit else { fail("Incomplete picture.") }
        try autoreleasepool {
            guard let source = CGDataProvider(data: bytes as CFData),
                  let image = CGImage(width: width, height: height, bitsPerComponent: 8, bitsPerPixel: 32,
                    bytesPerRow: width * 4, space: space, bitmapInfo: opts, provider: source, decode: nil,
                    shouldInterpolate: false, intent: .defaultIntent) else { fail("Invalid raster.") }
            try VNImageRequestHandler(cgImage: image, orientation: .up).perform([request])
            let lines = (request.results ?? []).compactMap { block -> Reading? in
                guard let hit = block.topCandidates(1).first else { return nil }
                let r = block.boundingBox
                return Reading(text: hit.string, box: [r.minX, 1 - r.maxY, r.width, r.height],
                               confidence: hit.confidence)
            }
            guard lines.count <= 64 else { fail("Limit the scene to 64 text regions per frame.") }
            var json = try encoder.encode(lines)
            json.append(10)
            FileHandle.standardOutput.write(json)
        }
    }
} catch { fail("Vision could not read the frames. \(error.localizedDescription)") }
