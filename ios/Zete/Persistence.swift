#if os(iOS)
import Foundation
#endif

func loadAnswers() -> [String:Int] {
    #if os(iOS)
    return UserDefaults.standard.dictionary(forKey:"offlineAnswers") as? [String:Int] ?? [:]
    #else
    return [:]
    #endif
}
func saveAnswers(_ values:[String:Int]) {
    #if os(iOS)
    UserDefaults.standard.set(values,forKey:"offlineAnswers")
    #endif
}
