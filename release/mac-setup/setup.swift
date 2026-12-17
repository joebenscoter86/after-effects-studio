import AppKit
import CryptoKit
import SwiftUI
import UniformTypeIdentifiers

private let accent = Color(red: 1, green: 0.42, blue: 0.23)
private let paper = Color(red: 0.98, green: 0.95, blue: 0.89)
private let ink = Color(red: 0.085, green: 0.083, blue: 0.08)

struct Mark: View {
    var body: some View {
        ZStack {
            ForEach(0..<4, id: \.self) { n in
                RoundedRectangle(cornerRadius: 9)
                    .fill(n == 3 ? accent : paper.opacity(0.28 + 0.2 * Double(n)))
                    .overlay(RoundedRectangle(cornerRadius: 9).stroke(ink, lineWidth: 1.5))
                    .frame(width: 54, height: 66)
                    .rotationEffect(.degrees(Double(n - 3) * 11), anchor: .bottomLeading)
                    .offset(x: CGFloat(n * 9 - 4))
            }
            Image(systemName: "play.fill").font(.system(size: 19)).foregroundStyle(ink).offset(x: 24)
        }.frame(width: 116, height: 100)
    }
}

struct SetupError: Error { let text: String }

// Locate a compatible app for the user interface only. Never execute a tool
// selected by filename from inside that app.
private let desktopID = "com.openai.codex"
private let openAITeam = "2DC432GLL2"
private let fm = FileManager.default

func checked(_ program: String, _ arguments: [String], _ failure: String) throws {
    let child = Process()
    child.executableURL = URL(fileURLWithPath: program)
    child.arguments = arguments
    child.standardOutput = FileHandle.nullDevice
    child.standardError = FileHandle.nullDevice
    child.environment = ["PATH":"/usr/bin:/bin:/usr/sbin:/sbin", "HOME":fm.homeDirectoryForCurrentUser.path]
    do { try child.run() } catch { throw SetupError(text:failure) }
    child.waitUntilExit()
    if child.terminationStatus != 0 { throw SetupError(text:failure) }
}

func signed(_ path: URL, _ identifier: String, _ team: String, _ error: String) throws {
    let requirement = "anchor apple generic and identifier \"" + identifier + "\" and certificate leaf[subject.OU] = \"" + team + "\""
    try checked("/usr/bin/codesign",["--verify","--strict","-R="+requirement,path.path],error)
}

func desktopChoices() -> [URL] {
    let ws = NSWorkspace.shared
    let running = NSRunningApplication.runningApplications(withBundleIdentifier:desktopID).compactMap(\.bundleURL)
    let defaults = [URL(fileURLWithPath:"/Applications"), fm.homeDirectoryForCurrentUser.appendingPathComponent("Applications")]
    let names = ["ChatGPT.app","Codex.app","ChatGPT Classic.app"]
    return running + defaults.flatMap { dir in names.map { dir.appendingPathComponent($0) } }
        + ws.urlsForApplications(withBundleIdentifier:desktopID)
        + ws.urlsForApplications(withBundleIdentifier:"com.openai.chat")
}

func desktop(_ choices: [URL], validate: (URL) throws -> Void = { url in
    try signed(url, desktopID, openAITeam, "Couldn’t verify the OpenAI signature. Choose a signed ChatGPT app or download a fresh copy.")
}) throws -> URL {
    var seen = Set<String>()
    var issue: Error?
    var old = false
    for candidate in choices {
        let url = candidate.resolvingSymlinksInPath().standardizedFileURL
        guard seen.insert(url.path).inserted, let bundle = Bundle(url:url) else {continue}
        if bundle.bundleIdentifier == "com.openai.chat" {old=true;continue}
        guard bundle.bundleIdentifier == desktopID else {continue}
        do {
            try validate(url)
            if url.path.contains("/AppTranslocation/") || (try? url.resourceValues(forKeys:[.volumeIsReadOnlyKey]).volumeIsReadOnly) == true {
                throw SetupError(text:"Copy ChatGPT from its disk image to Applications. Open that copy and try again.")
            }
            return url
        } catch {issue=error}
    }
    if let problem=issue {throw problem}
    if old {throw SetupError(text:"Found ChatGPT Classic. Choose the app with Codex, or get the new ChatGPT desktop app. You can keep Classic.")}
    throw SetupError(text:"Choose your ChatGPT or Codex app. If you don’t have the app with Codex, click Get ChatGPT.")
}

// Pin compressed and extracted bytes, then check the publisher with macOS.
// The private copies survive a move or update of the desktop app.
struct Tool {
    let file, url, archiveHash, member, digest, team, identifier: String
    let limit: Int

    func verify(_ file: URL) throws {
        guard (try? file.resourceValues(forKeys:[.isSymbolicLinkKey]).isSymbolicLink) == false,
              fm.isExecutableFile(atPath:file.path), try hash(file) == digest else {
            throw SetupError(text:"A studio component failed its integrity check. Remove the preview and install again.")
        }
        try signed(file,identifier,team,"macOS couldn’t verify the publisher of a studio component. Try again later.")
    }

    func hash(_ path: URL) throws -> String {
        let data = try Data(contentsOf:path,options:.mappedIfSafe)
        return SHA256.hash(data:data).map{ String(format:"%02x",$0) }.joined()
    }

    func prepare(_ root: URL, _ temp: URL, _ status: (String)->Void) throws -> URL {
        let cached = root.appendingPathComponent(file)
        if fm.fileExists(atPath:cached.path), (try? verify(cached)) != nil {return cached}
        let archive = temp.appendingPathComponent(identifier+".tgz")
        let extracted = temp.appendingPathComponent(member)
        status(identifier == "node" ? "Downloading the studio runtime…" : "Downloading the Codex setup tool…")
        try checked("/usr/bin/curl",["-q","--fail","--silent","--location","--proto","=https","--proto-redir","=https",
                    "--connect-timeout","15","--max-time","300","--retry","2","--max-filesize",String(limit),
                    "--output",archive.path,url],"The download from " + (URL(string:url)?.host ?? "the publisher") + " failed. Check your connection and try again.")
        guard try hash(archive) == archiveHash else {
            throw SetupError(text:"The downloaded file did not match this release. Setup stopped before opening it.")
        }
        try checked("/usr/bin/tar",["-xzf",archive.path,"-C",temp.path,member],"Couldn’t unpack the studio tools. Check free space on this Mac.")
        try verify(extracted)
        return extracted
    }
}

private let runtime = Tool(file:"bin/node",
    url:"https://nodejs.org/download/release/v24.24.0/node-v24.24.0-darwin-arm64.tar.gz",
    archiveHash:"a729e07b7a04780eaf657544ab0a6d6c25a64a06f835cbc4caf50d9fe4126e14",
    member:"node-v24.24.0-darwin-arm64/bin/node",digest:"83f766c7d54f39f0f8f99bf6ae4364c1db505399c2fb270155d3d975d2789c37",
    team:"HX7739G8FX",identifier:"node",limit:54000000)
private let manager = Tool(file:"codex",
    url:"https://github.com/openai/codex/releases/download/rust-v0.166.0/codex-aarch64-apple-darwin.tar.gz",
    archiveHash:"c48824462fc57681eafb0925d97b11b589010475613904f570b42fea53e240d5",
    member:"codex-aarch64-apple-darwin",digest:"39acf979729dd290f9a24ee38b2914e036c91b65952872e28ae2a6b88a7db7c1",
    team:openAITeam,identifier:"codex",limit:108000000)

func perform(_ action: String, home: String, status: @escaping (String)->Void) throws {
    guard let script = Bundle.main.url(forResource: "install", withExtension: "mjs") else {
        throw SetupError(text: "Setup is incomplete. Get a fresh copy.")
    }
    // A process-scoped lock releases even if the app is forcibly closed.
    let lockPath = FileManager.default.temporaryDirectory.appendingPathComponent("com.jbtechnology.comproom.setup.lock")
    let fd = open(lockPath.path, O_CREAT | O_RDWR | O_NOFOLLOW, 0o600)
    guard fd >= 0 else { throw SetupError(text:"Couldn’t create a private setup lock.") }
    defer { close(fd) }
    guard flock(fd, LOCK_EX | LOCK_NB) == 0 else { throw SetupError(text:"Another setup is running. Wait for it to finish.") }
    let root = URL(fileURLWithPath:home).appendingPathComponent("Library/Application Support/Comp Room/Mac Preview")
    let scratch = fm.temporaryDirectory.appendingPathComponent("studio-tools-" + UUID().uuidString)
    try fm.createDirectory(at:scratch,withIntermediateDirectories:false,attributes:[.posixPermissions:0o700])
    defer {try? fm.removeItem(at:scratch)}
    let node = try runtime.prepare(root,scratch,status)
    let cli = try manager.prepare(root,scratch,status)
    let task = Process(), pipe = Pipe(), errors = Pipe()
    task.executableURL = node
    task.arguments = [script.path,action,cli.path]
    task.currentDirectoryURL = URL(fileURLWithPath: home)
    task.environment = ["PATH":"/usr/bin:/bin:/usr/sbin:/sbin","HOME":home,
                        "CODEX_HOME":home + "/.codex","LANG":"en_US.UTF-8","TMPDIR":NSTemporaryDirectory()]
    task.standardOutput = pipe
    task.standardError = errors
    try task.run()
    while true {
        let data = pipe.fileHandleForReading.availableData
        if data.isEmpty { break }
        for line in String(decoding: data, as: UTF8.self).split(separator:"\n") {
            if line != "Done" { status(String(line)) }
        }
    }
    task.waitUntilExit()
    if task.terminationStatus != 0 {
        let message = String(decoding: errors.fileHandleForReading.readDataToEndOfFile(), as: UTF8.self)
            .trimmingCharacters(in: .whitespacesAndNewlines)
        throw SetupError(text: message.isEmpty || message.count > 185 ? "Setup stopped. Please check ChatGPT and try again." : message)
    }
}

final class StateModel: ObservableObject {
    @Published var busy = false
    @Published var ready = false
    @Published var message = ""
    @Published var failed = false
    @Published var confirm = false
    @Published var present = false
    @Published var selection: URL?
    @Published var selectedApp: URL?
    let home = FileManager.default.homeDirectoryForCurrentUser.path
    func choose() {
        let dialog = NSOpenPanel()
        dialog.allowedContentTypes = [.applicationBundle]
        dialog.directoryURL = URL(fileURLWithPath:"/Applications")
        dialog.prompt = "Choose App"
        dialog.message = "Select ChatGPT or Codex."
        if dialog.runModal() == .OK, let app=dialog.url {
            selection = app
            message = "Selected " + app.lastPathComponent + ". Click Install Comp Room to continue."
            failed = false
        }
    }
    func refresh() {
        present = FileManager.default.fileExists(atPath: home + "/Library/Application Support/Comp Room/Mac Preview/receipt.json")
    }
    func go(_ action: String) {
        guard !busy else {return}
        let candidates = selection.map { [$0] } ?? desktopChoices()
        busy = true
        failed = false
        message = "Checking ChatGPT…"
        DispatchQueue.global(qos:.userInitiated).async { [self] in
            do {
                let resolved = action == "install" ? try desktop(candidates) : nil
                try perform(action,home:home) { text in DispatchQueue.main.async { self.message = text } }
                DispatchQueue.main.async {
                    self.selectedApp = resolved
                    self.ready = action == "install"
                    self.message = self.ready ? "Installed and verified" : "Preview removed. Your projects are untouched."
                    self.busy = false
                    self.refresh()
                }
            } catch {
                let text = (error as? SetupError)?.text ?? "Setup couldn’t start. Check free space and permissions on this Mac."
                DispatchQueue.main.async {
                    self.message = text
                    self.selection = nil
                    self.failed = true
                    self.busy = false
                    self.refresh()
                }
            }
        }
    }
}

struct Panel: View {
    @ObservedObject var model: StateModel
    var body: some View {
        VStack(spacing: 0) {
            HStack {
                Text("COMP ROOM").font(.system(size: 12,weight:.bold)).tracking(2)
                Spacer()
                Text("MAC PREVIEW").font(.system(size: 10,weight:.medium,design:.monospaced)).tracking(1.4).foregroundStyle(accent)
            }
            Divider().padding(.top,16)
            Spacer()
            Mark()
            Text(model.ready ? "You're ready to edit." : "Comp Room for Codex")
                .font(.system(size: 30,weight:.semibold)).tracking(-0.9).padding(.top,8)
            Text(model.ready ?
                 "Quit and reopen ChatGPT. In Codex, choose a project folder and select Comp Room in a new chat." :
                 "Add a motion design studio to ChatGPT on this Mac. Setup downloads 194 MB of private tools and enables the plugin for your account.")
                .font(.system(size: 15)).lineSpacing(4).foregroundStyle(paper.opacity(0.8))
                .multilineTextAlignment(.center).frame(width:396,height:82)
            Spacer()
            HStack(spacing:10) {
                if model.busy {ProgressView().controlSize(.small)}
                if model.ready {Image(systemName:"checkmark.circle.fill").foregroundColor(accent)}
                Text(model.message.isEmpty ? "Requires ChatGPT with Codex on Apple silicon." : model.message)
                    .font(.system(size:13)).multilineTextAlignment(.center)
                    .foregroundStyle(model.failed ? accent : paper.opacity(0.8))
            }.frame(height:48)
            Button {
                if model.ready, let app = model.selectedApp { NSWorkspace.shared.open(app) }
                else { model.go("install") }
            } label: {
                Text(model.ready ? "Open ChatGPT" : model.busy ? "Working…" : model.failed ? "Try Again" : model.present ? "Check Installation" : "Install Comp Room")
                    .font(.system(size:16,weight:.semibold)).foregroundStyle(ink)
                    .frame(maxWidth:.infinity).frame(height:48)
                    .background(accent.opacity(model.busy ? 0.55 : 1),in:RoundedRectangle(cornerRadius:12))
                    .contentShape(Rectangle())
            }.buttonStyle(.plain).disabled(model.busy).keyboardShortcut(.defaultAction)
            HStack {
                Button("What gets installed?") {
                    let a = NSAlert()
                    a.messageText = "A private installation for this Mac"
                    a.informativeText = "Setup downloads a private Node.js runtime from nodejs.org and the OpenAI Codex CLI and Jellyfin video tools from GitHub. It verifies the download and uses a generated one-second test clip. It doesn’t send your projects anywhere.\n\nComp Room adds a local tool server that can edit files and control After Effects when requested. ChatGPT’s data settings apply to your chats. No system tools are replaced.\n\nReopen Setup to remove the preview."
                    a.runModal()
                }
                Spacer()
                if model.present {
                    Button("Remove Preview") {model.confirm = true}
                } else {
                    Button("Choose App…") { model.choose() }
                    Spacer()
                    Button("Get ChatGPT ↗") {NSWorkspace.shared.open(URL(string:"https://chatgpt.com/download/")!)}
                }
            }.buttonStyle(.plain).disabled(model.busy).font(.system(size:12)).foregroundStyle(paper.opacity(0.69)).padding(.top,18)
        }
        .padding(.horizontal,40).padding(.top,40).padding(.bottom,28)
        .frame(width:520,height:490).foregroundStyle(paper).background(ink).preferredColorScheme(.dark)
        .alert("Remove Comp Room Preview?",isPresented:$model.confirm) {
            Button("Cancel",role:.cancel){}
            Button("Remove",role:.destructive){model.ready=false;model.go("remove")}
        } message: {Text("Removes this preview and its video tools. Your projects stay in place.")}
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate {
    let model = StateModel()
    var window: NSWindow!
    func applicationDidFinishLaunching(_ notification: Notification) {
        model.refresh()
        window = NSWindow(contentRect:NSRect(x:0,y:0,width:520,height:490),
                          styleMask:[.titled,.closable,.miniaturizable,.fullSizeContentView],backing:.buffered,defer:false)
        window.titleVisibility = .hidden
        window.titlebarAppearsTransparent = true
        window.title = "Comp Room Setup"
        window.appearance = NSAppearance(named:.darkAqua)
        window.delegate = self
        window.contentView = NSHostingView(rootView:Panel(model:model))
        window.center()
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
    }
    func windowShouldClose(_ sender:NSWindow)->Bool { !model.busy }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender:NSApplication)->Bool {true}
    func applicationShouldTerminate(_ sender:NSApplication)->NSApplication.TerminateReply {
        model.busy ? .terminateCancel : .terminateNow
    }
}

@main struct Setup {
    @MainActor static func main() throws {
        // Rehearsal creates its own empty profile and cannot target an existing user.
        if CommandLine.arguments.dropFirst().first == "--rehearse" {
            _ = try desktop(desktopChoices())
            let dir = FileManager.default.temporaryDirectory.appendingPathComponent("Comp Room Trial " + UUID().uuidString)
            try FileManager.default.createDirectory(at:dir,withIntermediateDirectories:false)
            defer {try? FileManager.default.removeItem(at:dir)}
            do {
                for op in ["install","install","remove","install","remove"] {
                    print(op)
                    try perform(op,home:dir.path,status:{print($0)})
                    let receipt = dir.appendingPathComponent("Library/Application Support/Comp Room/Mac Preview/receipt.json")
                    guard FileManager.default.fileExists(atPath:receipt.path) == (op=="install") else {
                        throw SetupError(text:"Incorrect receipt state")
                    }
                }
                return
            } catch {
                let message = (error as? SetupError)?.text ?? error.localizedDescription
                FileHandle.standardError.write(Data(message.utf8))
                exit(1)
            }
        }
        if CommandLine.arguments.dropFirst().first == "--icon" {
            let _ = NSApplication.shared
            let view = Mark().scaleEffect(6.0).offset(x:32,y:8).frame(width:824,height:824)
                .background(ink,in:RoundedRectangle(cornerRadius:182,style:.continuous))
                .frame(width:1024,height:1024)
            let renderer = ImageRenderer(content:view)
            let image = NSBitmapImageRep(cgImage:renderer.cgImage!)
            try image.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:CommandLine.arguments[2]))
            return
        }
        if CommandLine.arguments.dropFirst().first == "--snapshot" {
            let _ = NSApplication.shared
            let view=NSHostingView(rootView:Panel(model: StateModel()))
            view.frame = NSRect(x:0,y:0,width:520,height:490)
            view.layoutSubtreeIfNeeded()
            let rep = view.bitmapImageRepForCachingDisplay(in:view.bounds)!
            view.cacheDisplay(in:view.bounds,to:rep)
            try rep.representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:CommandLine.arguments[2]))
            return
        }
        let app = NSApplication.shared, delegate = AppDelegate()
        app.delegate=delegate
        app.setActivationPolicy(.regular)
        app.run()
    }
}
