import SwiftUI

@main
struct ZeteApp: App {
    var body: some Scene {
        WindowGroup { Study() }
    }
}

struct Item {
    let id: String
    let subject: String
    let topic: String
    let source: String
    let text: String
    let choices: [String]
    let correct: Int
    init(_ id: String, _ subject: String, _ topic: String, _ source: String, _ text: String, _ choices: [String], _ correct: Int) {
        self.id = id
        self.subject = subject
        self.topic = topic
        self.source = source
        self.text = text
        self.choices = choices
        self.correct = correct
    }
}
let subjects = ["Matemática","Física","Química","Biologia"]
let letters = ["A","B","C","D","E"]
let blue = Color(red: 0.06, green: 0.13, blue: 0.66)
let night = Color(red: 0.08, green: 0.10, blue: 0.18)
let mint = Color(red: 0, green: 0.44, blue: 0.31)
let redInk = Color(red: 0.76, green: 0.18, blue: 0.16)

let address = "https://gabarita-enem-2027.duskycinch128.chatgpt.site/"
let swatches = [blue, Color(red:0.62,green:0.37,blue:0.02),Color(red:0.70,green:0.13,blue:0.39),mint]
let symbols = ["π","λ","H₂","DNA"]
let mist = Color(red:0.94,green:0.95,blue:0.98)

struct Study: View {
    @State var showingTopics = false
    @State var topic = ""
    @State var subject = ""
    @State var page = 0
    @State var index = -1
    @State var group = ""
    @State var pick = -1
    @State var checked = false
    @State var review = false
    @State var connected = false
    @State var answers = loadAnswers()
    @Environment(\.colorScheme) private var scheme
    var dark: Bool { scheme == .dark }
    var ink: Color { dark ? .white : night }
    var paper: Color { dark ? night : .white }
    var tint: Color { dark ? Color.white.opacity(0.09) : mist }
    var card: Color {
        #if os(iOS)
        Color(uiColor:.secondarySystemGroupedBackground)
        #else
        tint
        #endif
    }
    var muted: Color { ink.opacity(0.7) }
    var accent: Color { dark ? Color(red:0.69,green:0.76,blue:1) : blue }
    var done: Int { bank.filter { answers[$0.id] != nil }.count }
    var misses: [Item] { bank.filter { answers[$0.id] != nil && answers[$0.id] != $0.correct } }
    var upcoming: Item { bank.first { answers[$0.id] == nil && $0.subject == "Matemática" } ?? bank.first { answers[$0.id] == nil } ?? bank[0] }

    func begin(_ item: Item, _ subject: String, _ wrongOnly: Bool = false, _ focus: String = "") {
        topic = focus
        group = subject
        review = wrongOnly
        pick = -1
        checked = false
        index = bank.firstIndex { $0.id == item.id } ?? -1
    }
    func advance() {
        let pool = review ? misses : bank.filter { (group.isEmpty || $0.subject == group) && (topic.isEmpty || $0.topic == topic) }
        if let next = pool.first(where: { answers[$0.id] == nil }) ?? pool.first(where: { answers[$0.id] != $0.correct && $0.id != bank[index].id }) {
            begin(next,group,review,topic)
        } else { index = -1; showingTopics = false; page = 1 }
    }
    var body: some View {
        #if os(iOS)
        nativeRoot
        #else
        ZStack {
            paper.ignoresSafeArea()
            VStack(spacing:0) {
                if index >= 0 { exercise(bank[index]) }
                else {
                    ScrollView {
                        VStack(alignment:.leading,spacing:20) {
                            HStack {
                                Text("zete").font(.system(size:34,weight:.black,design:.rounded)).italic()
                                Spacer()
                                Button("Minha conta") { page = 2 }.font(.subheadline).bold().foregroundColor(accent)
                            }
                            if page == 0 { home }
                            if page == 1 { history }
                            if page == 2 { account }
                            if page == 3 { topics }
                        }.padding(20).frame(maxWidth:620)
                    }.id(page)
                    HStack(spacing:4) {
                        tab("Hoje",0)
                        tab("Progresso",1)
                        tab("Online",2)
                    }.padding(5).background(paper.opacity(0.94)).cornerRadius(36)
                    .shadow(color: night.opacity(0.16), radius: 14, x: 0, y: 4)
                    .padding(.horizontal,16).padding(.bottom,8)
                }
            }.foregroundColor(ink).buttonStyle(.plain)
        }
        #endif
    }
    func tab(_ label:String,_ n:Int) -> some View {
        Button { page = n } label: {
            VStack(spacing:3) {
                TabSymbol(number:n)
                Text(label).font(.caption).bold()
            }.foregroundColor((page == n || (page == 3 && n == 0)) ? accent : muted)
                .frame(maxWidth:.infinity).padding(.vertical,8)
                .background((page == n || (page == 3 && n == 0)) ? tint : Color.clear).cornerRadius(30)
        }
    }
    var home: some View {
        VStack(alignment:.leading,spacing:20) {
            #if !os(iOS)
            HStack {
                Text("Hoje").font(.title).bold()
                Spacer()
                Text("Enem 2027").font(.subheadline).foregroundColor(muted)
            }
            #endif
            VStack(alignment:.leading,spacing:16) {
                HStack(spacing:6) {
                    VStack(alignment:.leading,spacing:8) {
                        Text(upcoming.subject).font(.subheadline).bold()
                        Text(upcoming.topic).font(.title2).bold().fixedSize(horizontal:false,vertical:true)
                        Text(upcoming.source).font(.caption)
                    }
                    Spacer(minLength:0)
                    Jaguar(width:96,onBlue:true)
                }
                Button { begin(upcoming,"") } label: {
                    #if os(iOS)
                    Label(done == 0 ? "Resolver questão" : "Continuar treino", systemImage:"arrow.right.circle.fill").bold()
                    #else
                    Text(done == 0 ? "Resolver questão" : "Continuar treino").bold().foregroundColor(.white)
                        .padding(.horizontal,20).padding(.vertical,13).background(Color.white.opacity(0.22)).cornerRadius(28)
                    #endif
                }.heroAction()
            }.foregroundColor(.white).padding(20).background(blue).cornerRadius(24)
            HStack {
                Text("Treinar por matéria").font(.headline)
                Spacer()
                Text("Offline").font(.caption).foregroundColor(muted)
            }
            VStack(spacing:0) {
                ForEach(0..<4,id:\.self) { i in
                    subjectRow(i)
                    if i != 3 { Divider().padding(.leading,58) }
                }
            }
            #if os(iOS)
            .padding(.horizontal,14).background(card,in:RoundedRectangle(cornerRadius:24,style:.continuous))
            #endif
            if !misses.isEmpty { reviewButton }
        }
    }
    func subjectRow(_ i:Int) -> some View {
        let list = bank.filter { $0.subject == subjects[i] }
        let count = list.filter { answers[$0.id] != nil }.count
        let color = swatches[i]
        return Button {
            subject = subjects[i]
            #if os(iOS)
            showingTopics = true
            #else
            page = 3
            #endif
        } label: {
            HStack(spacing:14) {
                #if os(iOS)
                Image(systemName:["function", "atom", "flask.fill", "leaf.fill"][i])
                    .foregroundStyle(dark ? Color.white : color)
                    .frame(width:44,height:44).background(color.opacity(dark ? 0.6 : 0.12), in: RoundedRectangle(cornerRadius:14))
                #else
                Text(symbols[i]).font(i == 3 ? .caption : .title2).bold().foregroundColor(dark ? .white : color)
                    .frame(width:44,height:44).background(color.opacity(dark ? 0.6 : 0.12)).cornerRadius(14)
                #endif
                VStack(alignment:.leading,spacing:5) {
                    Text(subjects[i]).font(.headline)
                    Text("\(count) de \(list.count) questões").font(.caption).foregroundColor(muted)
                }
                Spacer()
                #if os(iOS)
                Image(systemName:"chevron.right").font(.footnote.weight(.semibold)).foregroundStyle(.tertiary)
                #else
                Text("›").font(.title2).foregroundColor(muted)
                #endif
            }.padding(.vertical,11).contentShape(Rectangle())
        }
    }
    var topics: some View {
        let list = bank.filter { $0.subject == subject }
        let names = list.reduce(into: [String]()) { result, item in
            if !result.contains(item.topic) { result.append(item.topic) }
        }
        return VStack(alignment:.leading,spacing:16) {
            #if !os(iOS)
            Button("‹  Matérias") { page = 0 }.bold().foregroundColor(accent)
            Text(subject).font(.title).bold()
            #endif
            Button {
                if let item = list.first(where: { answers[$0.id] == nil }) ?? list.first { begin(item,subject) }
            } label: { actionLabel("Treinar todos os assuntos") }.primaryAction(accent)
            Text("Por assunto").font(.headline)
            ForEach(names, id: \.self) { name in
                let subset = list.filter { $0.topic == name }
                Button {
                    if let item = subset.first(where: { answers[$0.id] == nil }) ?? subset.first { begin(item,subject,false,name) }
                } label: {
                    HStack {
                        Text(name).multilineTextAlignment(.leading)
                        Spacer()
                        Text("\(subset.filter { answers[$0.id] != nil }.count)/\(subset.count)  ›").foregroundColor(muted)
                    }.frame(minHeight:44)
                }
                Divider()
            }
        }
    }
    var reviewButton: some View {
        Button { if let item = misses.first { begin(item,"",true) } } label: {
            Text("Revisar erros (\(misses.count))").bold().foregroundColor(accent).frame(maxWidth:.infinity)
                .padding(.vertical,16).background(card).cornerRadius(16)
        }
    }
    var history: some View {
        VStack(alignment:.leading,spacing:18) {
            #if !os(iOS)
            Text("Progresso").font(.title).bold()
            #endif
            VStack(alignment:.leading,spacing:10) {
                Text("Treino offline").font(.headline)
                Text("\(done) de \(bank.count) questões").font(.title2).bold()
                Text("\(done - misses.count) acertos na última tentativa").foregroundColor(muted)
            }.frame(maxWidth:.infinity,alignment:.leading).padding(20).background(card).cornerRadius(20)
            if misses.isEmpty {
                Text(done == 0 ? "Responda à primeira questão para iniciar seu histórico." : "Tudo em dia. Nenhum erro para revisar.").foregroundColor(muted)
                Button("Treinar agora") { begin(upcoming,"") }.bold().foregroundColor(accent)
            } else { reviewButton }
            if done > 0 {
                Text("Questões respondidas").font(.headline)
                ForEach(bank.filter { answers[$0.id] != nil },id:\.id) { item in
                    Button { begin(item,item.subject) } label: {
                        HStack {
                            VStack(alignment:.leading,spacing:5) {
                                Text(item.topic).bold()
                                Text(item.source).font(.caption)
                            }
                            Spacer()
                            Text(answers[item.id] == item.correct ? "Acertou" : "Rever").font(.subheadline).bold()
                        }.padding(.vertical,6)
                    }
                    Divider()
                }
            }
        }
    }
    var account: some View {
        VStack(alignment:.leading,spacing:20) {
            #if !os(iOS)
            Text("Minha conta").font(.title).bold()
            #endif
            HStack {
                Text("Continue seus estudos no zete").font(.title2).bold()
                Spacer()
                Jaguar(width:94)
            }.padding(18).background(card).cornerRadius(20)
            Text("Entre com a mesma conta do site para acessar seu plano e seu histórico.")
            onlineButton
            Text("No modo online").font(.headline)
            Text("247 questões com figuras e explicações do Claude")
            Divider()
            Text("Provas do Inep, cronômetro e nota estimada")
            Divider()
            Text("Redação por foto ou texto e plano personalizado")
            Text("As respostas do treino offline ficam separadas da conta.").font(.footnote).foregroundColor(muted)
        }
    }
    var onlineButton: some View {
        #if os(iOS)
        Button { connected = true } label: { actionLabel("Abrir zete online") }.primaryAction(accent)
        #else
        Text("Na prévia do Cloud, o treino vale para esta sessão. Para entrar, use o link do site na conversa.").font(.subheadline).foregroundColor(muted)
        #endif
    }
    func actionLabel(_ text:String) -> some View {
        #if os(iOS)
        Text(text).bold().foregroundStyle(paper).frame(maxWidth:.infinity,minHeight:28)
        #else
        Text(text).bold().foregroundColor(accent)
            .frame(maxWidth:.infinity,minHeight:54)
            .background(
                LinearGradient(colors:[paper.opacity(0.84),accent.opacity(0.12),accent.opacity(0.18),paper.opacity(0.7)],
                               startPoint:.topLeading,endPoint:.bottomTrailing)
            )
            .cornerRadius(28)
            .overlay {
                RoundedRectangle(cornerRadius:28)
                    .stroke(LinearGradient(colors:[Color.white.opacity(0.96),accent.opacity(0.26),Color.white.opacity(0.94)],
                                           startPoint:.top,endPoint:.bottom),lineWidth:1.5)
                    .allowsHitTesting(false)
            }
            .shadow(color:night.opacity(0.15),radius:9,x:0,y:3)
            .contentShape(Rectangle())
        #endif
    }
    func exercise(_ item:Item) -> some View {
        VStack(spacing:0) {
            #if !os(iOS)
            Text(item.subject).font(.headline)
                .frame(maxWidth:.infinity,minHeight:52)
                .overlay(alignment:.leading) {
                    Button("‹  Voltar") { index = -1 }
                        .bold().foregroundColor(accent).frame(minHeight:44).padding(.leading,16)
                }
            Divider()
            #endif
            ScrollView {
                VStack(alignment:.leading,spacing:18) {
                    VStack(alignment:.leading,spacing:6) {
                        Text(item.source).font(.subheadline).foregroundColor(muted)
                        Text(item.topic).font(.title2).bold()
                    }
                    Text(item.text).lineSpacing(3).fixedSize(horizontal:false,vertical:true)
                    VStack(spacing:10) {
                        ForEach(0..<5,id:\.self) { i in option(item,i) }
                    }
                }.padding(.horizontal,18).padding(.top,20).padding(.bottom,56).frame(maxWidth:620)
            }.id(item.id)
            #if os(iOS)
            .safeAreaInset(edge:.bottom,spacing:0) { controls(item) }
            #endif
            #if !os(iOS)
            controls(item)
            #endif
        }
    }
    func controls(_ item:Item) -> some View {
        let correct = pick == item.correct
        return VStack(alignment:.leading,spacing:10) {
            if checked && letters.indices.contains(pick) {
                Text(correct ? "Acertou!" : "Você marcou \(letters[pick]). A correta é \(letters[item.correct]).")
                    .bold().foregroundColor(feedbackColor(correct))
                    .padding(.vertical,6).padding(.horizontal,12).background(paper).cornerRadius(16)
            }
            if pick < 0 {
                Text("Escolha uma alternativa")
                    .font(.headline).foregroundColor(muted)
                    .frame(maxWidth:.infinity,minHeight:52).background(tint).background(paper).cornerRadius(28)
            } else {
                Button {
                    if checked { advance() }
                    else if letters.indices.contains(pick) {
                        answers[item.id] = pick
                        saveAnswers(answers)
                        checked = true
                    }
                } label: { actionLabel(checked ? "Continuar" : "Conferir resposta") }
                .primaryAction(accent)
            }
        }.padding(.horizontal,16).padding(.vertical,12).frame(maxWidth:620)
    }
    func feedbackColor(_ correct:Bool) -> Color {
        if dark {
            return correct ? Color(red:0.39,green:0.92,blue:0.72) : Color(red:1,green:0.62,blue:0.59)
        }
        return correct ? mint : redInk
    }
    func option(_ item:Item,_ i:Int) -> some View {
        let right = checked && item.correct == i
        let selected = pick == i
        let marked = right || selected
        let color = checked ? feedbackColor(right) : accent
        return Button { if !checked { pick = i } } label: {
            Text(item.choices[i]).multilineTextAlignment(.leading)
                .fixedSize(horizontal:false,vertical:true)
                .frame(maxWidth:.infinity,minHeight:32,alignment:.leading)
                .padding(.leading,44)
                .overlay(alignment:.topLeading) {
                    Text(letters[i]).font(.subheadline).bold()
                        .foregroundColor(marked ? (dark ? night : .white) : ink)
                        .frame(width:32,height:32)
                        .background(marked ? color : paper).cornerRadius(16)
                        .allowsHitTesting(false)
                }
                .padding(12)
                .background(marked ? color.opacity(0.13) : tint).cornerRadius(18)
                .overlay {
                    RoundedRectangle(cornerRadius:18).stroke(marked ? color : Color.clear,lineWidth:2)
                        .allowsHitTesting(false)
                }
                .contentShape(Rectangle())
        }.buttonStyle(.plain)
        #if os(iOS)
        .accessibilityLabel("\(letters[i]), \(item.choices[i])")
        .accessibilityValue(right ? "Correta" : selected ? (checked ? "Incorreta" : "Selecionada") : "")
        .accessibilityAddTraits(selected ? .isSelected : [])
        .allowsHitTesting(!checked)
        #endif
    }
}
