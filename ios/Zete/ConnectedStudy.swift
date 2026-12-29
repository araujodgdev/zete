#if os(iOS)
import SwiftUI
import WebKit
import UIKit

struct ConnectedStudy: View {
    @Environment(\.dismiss) private var dismiss
    @State private var status = "loading"
    @State private var attempt = 0

    var body: some View {
        NavigationStack {
            Group {
            if status == "failed" {
                VStack {
                Spacer()
                Text("Confira a conexão para acessar sua conta.").padding()
                Button("Tentar novamente") { attempt += 1; status = "loading" }
                Spacer()
                }
            } else {
                StudyBrowser(status: $status).id(attempt)
            }
            }
            .navigationTitle("zete online")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement:.cancellationAction) {
                    Button { dismiss() } label: { Image(systemName:"xmark").accessibilityLabel("Fechar") }
                }
                if status == "loading" {
                    ToolbarItem(placement:.topBarTrailing) { ProgressView() }
                }
            }
        }
    }
}

private struct StudyBrowser: UIViewRepresentable {
    @Binding var status: String
    func makeCoordinator() -> Coordinator { Coordinator(status: $status) }
    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        let view = WKWebView(frame: .zero, configuration: configuration)
        view.navigationDelegate = context.coordinator
        view.allowsBackForwardNavigationGestures = true
        view.load(URLRequest(url: URL(string: address)!))
        return view
    }
    func updateUIView(_ view: WKWebView, context: Context) {}

    @MainActor final class Coordinator: NSObject, WKNavigationDelegate {
        @Binding var status: String
        init(status: Binding<String>) { _status = status }
        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let url = action.request.url, url.scheme == "https" else {
                decisionHandler(.cancel)
                return
            }
            if url.host == URL(string: address)?.host && (url.port == nil || url.port == 443) {
                decisionHandler(.allow)
            } else {
                decisionHandler(.cancel)
                if action.navigationType == .linkActivated { UIApplication.shared.open(url) }
            }
        }
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { status = "ready" }
        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            if (error as NSError).code != NSURLErrorCancelled { status = "failed" }
        }
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            if (error as NSError).code != NSURLErrorCancelled { status = "failed" }
        }
        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { status = "failed" }
    }
}
#endif
