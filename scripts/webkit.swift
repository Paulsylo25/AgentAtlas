import AppKit
import WebKit

@MainActor final class Check: NSObject, WKNavigationDelegate {
    let web: WKWebView
    let routes: [String]
    var index = 0
    override init() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        web = WKWebView(frame: NSRect(x:0,y:0,width:390,height:844),configuration:config)
        let data = try! Data(contentsOf:URL(fileURLWithPath:"dist/manifest.json"))
        routes = try! JSONDecoder().decode([String].self,from:data).filter{$0.hasSuffix("index.html")}
        super.init()
        web.navigationDelegate = self
    }
    func next() {
        if index == routes.count { exit(0) }
        let url = URL(string:"http://127.0.0.1:4173/AgentAtlas/"+routes[index])!
        web.load(URLRequest(url:url))
    }
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        web.evaluateJavaScript("[!!document.querySelector('h1'),innerWidth,document.documentElement.scrollWidth,!document.querySelector('#progress').hidden,document.styleSheets.length]") { value,error in
            print(self.routes[self.index],value ?? "failed")
            guard let a = value as? [Int], a == [1,390,390,1,1] else { exit(1) }
            self.index += 1
            self.next()
        }
    }
}
MainActor.assumeIsolated {
let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let check = Check()
DispatchQueue.main.asyncAfter(deadline:.now()+30){exit(2)}
check.next()
withExtendedLifetime(check){app.run()}
}
