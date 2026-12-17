// Compile alongside the desktop resolver section of setup.swift (see readme).
import Foundation

@main struct Checks {
    static func main() throws {
        let file = FileManager.default
        let dir = file.temporaryDirectory.appendingPathComponent("Host checks " + UUID().uuidString)
        try file.createDirectory(at:dir,withIntermediateDirectories:false)
        defer {try? file.removeItem(at:dir)}
        func bundle(_ name:String,_ id:String) throws -> URL {
            let app = dir.appendingPathComponent(name+".app")
            let contents = app.appendingPathComponent("Contents")
            try file.createDirectory(at:contents,withIntermediateDirectories:true)
            let meta = ["CFBundleIdentifier":id,"CFBundlePackageType":"APPL","CFBundleShortVersionString":"26.1111.21308"]
            try PropertyListSerialization.data(fromPropertyList:meta,format:.xml,options:0)
                .write(to:contents.appendingPathComponent("Info.plist"))
            return app.resolvingSymlinksInPath()
        }
        let classic = try bundle("ChatGPT","com.openai.chat")
        let desktopApp = try bundle("Work apps/ChatGPT 2","com.openai.codex")
        let other = try bundle("Other","org.example.other")
        let rejected = try bundle("Codex","com.openai.codex")
        func validate(_ url:URL) throws {
            if url==rejected { throw SetupError(text:"signature") }
            precondition(url==desktopApp)
        }
        func fails(_ candidates:[URL], _ text:String) {
            do { _ = try desktop(candidates,validate:validate);fatalError("accepted invalid host") }
            catch let e as SetupError {precondition(e.text.contains(text))}
            catch {fatalError("unexpected error")}
        }
        fails([],"Choose")
        fails([other],"Choose")
        fails([other,classic],"Classic")
        fails([classic,rejected],"signature")
        let selected=try desktop([classic,rejected,other,desktopApp],validate:validate)
        precondition(selected==desktopApp)
        // No mock identity can pass the real signature check.
        do { _ = try desktop([desktopApp]);fatalError("accepted unsigned app") }
        catch let e as SetupError {precondition(e.text.contains("signature"))}
        print("Passed missing, unrelated, Classic, failed signature, alternate path, and forged identity cases")
        if CommandLine.arguments.count > 1 {
            let copy=URL(fileURLWithPath:CommandLine.arguments[1]).resolvingSymlinksInPath()
            let actual=try desktop([classic,desktopApp,copy])
            precondition(actual==copy)
            print("Verified the selected signed application under a different name")
        }
    }
}
