import SwiftUI

#if os(iOS)
extension Study {
    var nativeRoot: some View {
        TabView(selection: $page) {
            NavigationStack {
                nativePage(home, title: "Hoje")
                    .toolbar {
                        ToolbarItem(placement: .topBarTrailing) {
                            Button { page = 2 } label: {
                                Image(systemName: "person.crop.circle").accessibilityLabel("Minha conta")
                            }
                        }
                    }
                    .navigationDestination(isPresented: $showingTopics) {
                        nativePage(topics, title: subject)
                    }
            }
            .tabItem { Label("Hoje", systemImage: "house.fill") }.tag(0)

            NavigationStack { nativePage(history, title: "Progresso") }
                .tabItem { Label("Progresso", systemImage: "chart.bar.fill") }.tag(1)

            NavigationStack { nativePage(account, title: "Minha conta") }
                .tabItem { Label("Online", systemImage: "globe") }.tag(2)
        }
        .tint(accent)
        .fullScreenCover(isPresented: $connected) { ConnectedStudy() }
        .sheet(isPresented: Binding(get: { index >= 0 }, set: { if !$0 { index = -1 } })) {
            NavigationStack {
                if bank.indices.contains(index) {
                    let item = bank[index]
                    exercise(item)
                        .navigationTitle(item.subject)
                        .navigationBarTitleDisplayMode(.inline)
                        .toolbar {
                            ToolbarItem(placement: .cancellationAction) {
                                Button { index = -1 } label: { Image(systemName:"xmark").accessibilityLabel("Fechar questão") }
                            }
                        }
                        .sensoryFeedback(.selection, trigger: pick)
                        .sensoryFeedback(trigger: checked) { _, newValue in
                            guard newValue else { return nil }
                            return pick == item.correct ? .success : .warning
                        }
                }
            }
            .presentationDragIndicator(.visible)
        }
    }

    func nativePage<Content: View>(_ content: Content, title: String) -> some View {
        ScrollView {
            content.frame(maxWidth: 620).padding(.horizontal, 20).padding(.vertical, 12)
        }
        .background(Color(uiColor: .systemGroupedBackground))
        .navigationTitle(title)
        .foregroundStyle(.primary)
        .buttonStyle(.plain)
    }
}
#endif

extension View {
    @ViewBuilder
    func primaryAction(_ color: Color) -> some View {
        #if os(iOS)
        if #available(iOS 26.0, *) {
            self.buttonStyle(.glassProminent).tint(color).controlSize(.large).buttonBorderShape(.capsule)
        } else {
            self.buttonStyle(.borderedProminent).tint(color).controlSize(.large).buttonBorderShape(.capsule)
        }
        #else
        self
        #endif
    }

    @ViewBuilder
    func heroAction() -> some View {
        #if os(iOS)
        if #available(iOS 26.0, *) {
            self.buttonStyle(.glass).controlSize(.large).environment(\.colorScheme, .dark)
        } else {
            self.buttonStyle(.borderedProminent).tint(.white).foregroundStyle(night).buttonBorderShape(.capsule)
        }
        #else
        self
        #endif
    }
}

struct TabSymbol: View {
    let number: Int
    var body: some View {
        Path { p in
            if number == 0 {
                p.move(to: CGPoint(x:1,y:10))
                p.addLine(to:CGPoint(x:11,y:2))
                p.addLine(to:CGPoint(x:21,y:10))
                p.move(to:CGPoint(x:4,y:8))
                p.addLine(to:CGPoint(x:4,y:20))
                p.addLine(to:CGPoint(x:9,y:20))
                p.addLine(to:CGPoint(x:9,y:13))
                p.addLine(to:CGPoint(x:13,y:13))
                p.addLine(to:CGPoint(x:13,y:20))
                p.addLine(to:CGPoint(x:18,y:20))
                p.addLine(to:CGPoint(x:18,y:8))
            } else if number == 1 {
                for x in 0..<3 {
                    p.move(to:CGPoint(x:CGFloat(5+x*6),y:20))
                    p.addLine(to:CGPoint(x:CGFloat(5+x*6),y:CGFloat(13-x*5)))
                }
            } else {
                p.addEllipse(in:CGRect(x:2,y:2,width:18,height:18))
                p.addEllipse(in:CGRect(x:7,y:2,width:8,height:18))
                p.move(to:CGPoint(x:2,y:11))
                p.addLine(to:CGPoint(x:20,y:11))
            }
        }.stroke(lineWidth:number == 1 ? 3.5 : 1.8).frame(width:22,height:22).allowsHitTesting(false)
    }
}
