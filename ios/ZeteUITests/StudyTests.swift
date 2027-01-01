import UIKit
import XCTest

@MainActor
final class StudyTests: XCTestCase {
    let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
        app.launchArguments = ["-offlineAnswers", "{}"]
        app.launch()
    }

    func testAnswerIsKeptAfterReopening() {
        find(app.navigationBars["Hoje"])
        capture("1-hoje")

        find(app.buttons["Resolver questão"]).tap()
        find(app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'A, '")).firstMatch).tap()
        capture("2-questao")
        find(app.buttons["Conferir resposta"]).tap()
        find(app.buttons["Continuar"])
        capture("3-resposta")
        app.buttons["Fechar questão"].tap()

        app.launchArguments = []
        app.terminate()
        app.launch()
        find(app.tabBars.buttons["Progresso"]).tap()
        find(app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH '1 de '")).firstMatch)
        capture("4-progresso")
    }

    func testSubjectTopics() {
        find(app.buttons.matching(NSPredicate(format: "label CONTAINS 'Física'")).firstMatch).tap()
        find(app.navigationBars["Física"])
        capture("5-assuntos")
    }

    func testOnlineAccount() {
        find(app.tabBars.buttons["Online"]).tap()
        capture("6-conta")
        find(app.buttons["Abrir zete online"]).tap()
        find(app.navigationBars["zete online"])
        // The site is outside this repository, so a network failure is captured but does not fail the build.
        _ = app.webViews.staticTexts.firstMatch.waitForExistence(timeout: 30)
        capture("7-online")
    }

    // Needs a simulator already in dark mode: setting XCUIDevice.appearance has no effect on iOS 26.5.
    func testDarkAppearance() {
        find(app.buttons["Resolver questão"])
        capture("8-hoje-escuro")
        XCTAssertLessThan(brightness(), 0.5, "Ative o modo escuro no simulador antes deste teste")
        app.buttons["Resolver questão"].tap()
        find(app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'A, '")).firstMatch).tap()
        find(app.buttons["Conferir resposta"])
        capture("9-questao-escuro")
        app.buttons["Fechar questão"].tap()
        find(app.tabBars.buttons["Progresso"]).tap()
        capture("10-progresso-escuro")
        find(app.tabBars.buttons["Online"]).tap()
        find(app.buttons["Abrir zete online"])
        capture("11-conta-escuro")
    }

    @discardableResult
    private func find(_ element: XCUIElement, line: UInt = #line) -> XCUIElement {
        XCTAssertTrue(element.waitForExistence(timeout: 15), "\(element) não apareceu", line: line)
        return element
    }

    private func brightness() -> Double {
        let context = CGContext(data: nil, width: 1, height: 1, bitsPerComponent: 8, bytesPerRow: 0,
                                space: CGColorSpaceCreateDeviceGray(), bitmapInfo: CGImageAlphaInfo.none.rawValue)!
        context.interpolationQuality = .medium
        context.draw(app.screenshot().image.cgImage!, in: CGRect(x: 0, y: 0, width: 1, height: 1))
        return Double(context.data!.load(as: UInt8.self)) / 255
    }

    private func capture(_ name: String) {
        Thread.sleep(forTimeInterval: 1)
        let attachment = XCTAttachment(screenshot: app.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
