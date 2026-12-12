import WidgetKit
import SwiftUI
import AppIntents

private let appGroupId = "group.com.antigravity.cardduetracker"

@available(iOS 17.0, *)
struct PrevCardPageIntent: AppIntent {
    static var title: LocalizedStringResource = "上一頁信用卡"
    func perform() async throws -> some IntentResult {
        let defaults = UserDefaults(suiteName: appGroupId)
        let current = defaults?.integer(forKey: "widget_ios_page") ?? 0
        defaults?.set(max(0, current - 1), forKey: "widget_ios_page")
        return .result()
    }
}

@available(iOS 17.0, *)
struct NextCardPageIntent: AppIntent {
    static var title: LocalizedStringResource = "下一頁信用卡"
    func perform() async throws -> some IntentResult {
        let defaults = UserDefaults(suiteName: appGroupId)
        let current = defaults?.integer(forKey: "widget_ios_page") ?? 0
        defaults?.set(current + 1, forKey: "widget_ios_page")
        return .result()
    }
}

struct SharedCreditCard: Codable, Identifiable {
    let id: String
    let bank: String
    let name: String
    let last4: String?
    let dueDay: Int
    let color: String
    let createdCycle: String
}

struct SharedPaymentRecord: Codable {
    let id: String
    let cardId: String
    let cycleKey: String
    let amount: Double
    let paidAt: String
}

struct UnpaidWidgetRow: Identifiable {
    let id: String
    let bank: String
    let name: String
    let colorHex: String
    let dueDateLabel: String
    let daysRemaining: Int
    let countdownText: String
}

struct CardDueEntry: TimelineEntry {
    let date: Date
    let totalCards: Int
    let unpaidCount: Int
    let overdueCount: Int
    let items: [UnpaidWidgetRow]
    /// Paid cards with countdown to their NEXT cycle due date (nearest first)
    var paidItems: [UnpaidWidgetRow] = []
}

enum CycleCalculator {
    static func cycleKey(year: Int, month: Int) -> String {
        String(format: "%04d-%02d", year, month)
    }

    static func shiftMonth(year: Int, month: Int, delta: Int) -> (year: Int, month: Int, key: String) {
        let comps = DateComponents(year: year, month: month + delta, day: 1)
        let cal = Calendar.current
        let d = cal.date(from: comps) ?? Date()
        let ny = cal.component(.year, from: d)
        let nm = cal.component(.month, from: d)
        return (ny, nm, cycleKey(year: ny, month: nm))
    }

    static func dueDate(forCycle key: String, dueDay: Int) -> Date {
        let parts = key.split(separator: "-").compactMap { Int($0) }
        guard parts.count == 2 else { return Date() }
        let year = parts[0]
        let month = parts[1]
        let cal = Calendar.current
        let firstOfMonth = cal.date(from: DateComponents(year: year, month: month, day: 1)) ?? Date()
        let maxDay = cal.range(of: .day, in: .month, for: firstOfMonth)?.count ?? 28
        let clampedDay = min(max(1, dueDay), maxDay)
        return cal.date(from: DateComponents(year: year, month: month, day: clampedDay)) ?? Date()
    }

    static func diffDays(from: Date, to: Date) -> Int {
        let cal = Calendar.current
        let startFrom = cal.startOfDay(for: from)
        let startTo = cal.startOfDay(for: to)
        return cal.dateComponents([.day], from: startFrom, to: startTo).day ?? 0
    }

    static func isPaid(cardId: String, cycleKey: String, payments: [SharedPaymentRecord]) -> Bool {
        payments.contains { $0.cardId == cardId && $0.cycleKey == cycleKey }
    }

    static func buildEntry(referenceDate: Date, cards: [SharedCreditCard], payments: [SharedPaymentRecord]) -> CardDueEntry {
        let cal = Calendar.current
        let year = cal.component(.year, from: referenceDate)
        let month = cal.component(.month, from: referenceDate)
        let currKey = cycleKey(year: year, month: month)
        let prev = shiftMonth(year: year, month: month, delta: -1)
        let next = shiftMonth(year: year, month: month, delta: 1)

        var unpaidRows: [UnpaidWidgetRow] = []
        var paidRows: [UnpaidWidgetRow] = []

        for card in cards {
            if card.createdCycle <= prev.key && !isPaid(cardId: card.id, cycleKey: prev.key, payments: payments) {
                let prevDue = dueDate(forCycle: prev.key, dueDay: card.dueDay)
                let prevDiff = diffDays(from: referenceDate, to: prevDue)
                if prevDiff < 0 {
                    unpaidRows.append(makeRow(card: card, due: prevDue, daysRemaining: prevDiff))
                    continue
                }
            }

            let currDue = dueDate(forCycle: currKey, dueDay: card.dueDay)
            let currDiff = diffDays(from: referenceDate, to: currDue)
            if !isPaid(cardId: card.id, cycleKey: currKey, payments: payments) {
                unpaidRows.append(makeRow(card: card, due: currDue, daysRemaining: currDiff))
                continue
            }

            let nextDue = dueDate(forCycle: next.key, dueDay: card.dueDay)
            let nextDiff = diffDays(from: referenceDate, to: nextDue)
            if currDiff < 0 && nextDiff <= 10 && !isPaid(cardId: card.id, cycleKey: next.key, payments: payments) {
                unpaidRows.append(makeRow(card: card, due: nextDue, daysRemaining: nextDiff))
                continue
            }

            // Paid for this cycle: keep showing the countdown to the next cycle's due date
            paidRows.append(makeRow(card: card, due: nextDue, daysRemaining: nextDiff, isPaid: true))
        }

        paidRows.sort { $0.daysRemaining < $1.daysRemaining }

        unpaidRows.sort { $0.daysRemaining < $1.daysRemaining }
        let overdueCount = unpaidRows.filter { $0.daysRemaining < 0 }.count

        return CardDueEntry(
            date: referenceDate,
            totalCards: cards.count,
            unpaidCount: unpaidRows.count,
            overdueCount: overdueCount,
            items: unpaidRows,
            paidItems: paidRows
        )
    }

    private static func makeRow(card: SharedCreditCard, due: Date, daysRemaining: Int, isPaid: Bool = false) -> UnpaidWidgetRow {
        let cal = Calendar.current
        let m = cal.component(.month, from: due)
        let d = cal.component(.day, from: due)
        let countdown: String
        if isPaid {
            countdown = daysRemaining <= 0 ? "下期今日到期" : "下期尚餘 \(daysRemaining) 日"
        } else if daysRemaining < 0 {
            countdown = "已逾期 \(abs(daysRemaining)) 日"
        } else if daysRemaining == 0 {
            countdown = "今日到期！"
        } else {
            countdown = "剩餘 \(daysRemaining) 日"
        }
        return UnpaidWidgetRow(
            id: card.id,
            bank: card.bank,
            name: card.name,
            colorHex: card.color,
            dueDateLabel: "\(m)月\(d)日",
            daysRemaining: daysRemaining,
            countdownText: countdown
        )
    }
}

struct CardDueProvider: TimelineProvider {
    func placeholder(in context: Context) -> CardDueEntry {
        CardDueEntry(
            date: Date(),
            totalCards: 4,
            unpaidCount: 2,
            overdueCount: 1,
            items: [
                UnpaidWidgetRow(id: "1", bank: "HSBC 滙豐", name: "Red 卡", colorHex: "#dc2626", dueDateLabel: "12月5日", daysRemaining: -2, countdownText: "已逾期 2 日"),
                UnpaidWidgetRow(id: "2", bank: "恒生銀行", name: "MMPOWER", colorHex: "#059669", dueDateLabel: "12月10日", daysRemaining: 3, countdownText: "剩餘 3 日")
            ]
        )
    }

    func getSnapshot(in context: Context, completion: @escaping (CardDueEntry) -> Void) {
        completion(loadLiveEntry(for: Date()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<CardDueEntry>) -> Void) {
        let now = Date()
        let entry = loadLiveEntry(for: now)
        let cal = Calendar.current
        let tomorrow = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: now)) ?? now.addingTimeInterval(3600)
        let refreshTime = tomorrow.addingTimeInterval(60)
        completion(Timeline(entries: [entry], policy: .after(refreshTime)))
    }

    private func loadLiveEntry(for date: Date) -> CardDueEntry {
        let defaults = UserDefaults(suiteName: appGroupId)
        let decoder = JSONDecoder()

        var cards: [SharedCreditCard] = []
        var payments: [SharedPaymentRecord] = []

        if let cardsStr = defaults?.string(forKey: "cards_json"),
           let cardsData = cardsStr.data(using: .utf8),
           let decodedCards = try? decoder.decode([SharedCreditCard].self, from: cardsData) {
            cards = decodedCards
        }

        if let paymentsStr = defaults?.string(forKey: "payments_json"),
           let paymentsData = paymentsStr.data(using: .utf8),
           let decodedPayments = try? decoder.decode([SharedPaymentRecord].self, from: paymentsData) {
            payments = decodedPayments
        }

        return CycleCalculator.buildEntry(referenceDate: date, cards: cards, payments: payments)
    }
}

extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&int)
        let r = Double((int >> 16) & 0xFF) / 255.0
        let g = Double((int >> 8) & 0xFF) / 255.0
        let b = Double(int & 0xFF) / 255.0
        self.init(red: r, green: g, blue: b)
    }
}

struct CardDueWidgetEntryView: View {
    var entry: CardDueProvider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        switch family {
        case .systemSmall:
            SmallCardDueView(entry: entry)
        default:
            MediumCardDueView(entry: entry)
        }
    }
}

struct SmallCardDueView: View {
    let entry: CardDueEntry

    var body: some View {
        if entry.unpaidCount == 0 {
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Text("清卡夫")
                        .font(.caption2.weight(.semibold))
                        .foregroundStyle(.secondary)
                    Spacer()
                    Text("✓ 已清還")
                        .font(.caption2.bold())
                        .foregroundStyle(.green)
                }
                Spacer()
                if let nextUp = entry.paidItems.first {
                    Text(nextUp.countdownText)
                        .font(.headline.bold())
                        .foregroundStyle(.green)
                    Text("\(nextUp.bank) \(nextUp.name)")
                        .font(.caption.bold())
                        .lineLimit(1)
                    Text("下期還款日 \(nextUp.dueDateLabel)")
                        .font(.caption2)
                        .foregroundStyle(.secondary)
                } else {
                    Text("本月已找清")
                        .font(.headline.bold())
                        .foregroundStyle(.green)
                }
                Spacer()
                Text("共 \(entry.totalCards) 張卡今期已還")
                    .font(.system(size: 10))
                    .foregroundStyle(.secondary)
            }
        } else if let top1 = entry.items.first {
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Text("未還卡數")
                        .font(.caption2.weight(.semibold))
                        .foregroundStyle(.secondary)
                    Spacer()
                    Text("\(entry.unpaidCount) 張")
                        .font(.caption2.bold())
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(entry.overdueCount > 0 ? Color.red.opacity(0.16) : Color.blue.opacity(0.16))
                        .foregroundStyle(entry.overdueCount > 0 ? .red : .blue)
                        .clipShape(RoundedRectangle(cornerRadius: 5))
                }

                VStack(alignment: .leading, spacing: 3) {
                    HStack(spacing: 4) {
                        Circle()
                            .fill(Color(hex: top1.colorHex))
                            .frame(width: 7, height: 7)
                        Text("\(top1.bank) \(top1.name)")
                            .font(.caption.bold())
                            .lineLimit(1)
                    }
                    HStack {
                        Text(top1.dueDateLabel)
                            .font(.system(size: 11))
                            .foregroundStyle(.secondary)
                        Spacer()
                        Text(top1.countdownText)
                            .font(.system(size: 11, weight: .bold))
                            .foregroundStyle(urgencyColor(days: top1.daysRemaining))
                    }
                }
                .padding(7)
                .background(Color.secondary.opacity(0.1))
                .clipShape(RoundedRectangle(cornerRadius: 8))

                Spacer(minLength: 0)

                if entry.items.count > 1 {
                    let top2 = entry.items[1]
                    HStack {
                        Text("• \(top2.bank)")
                            .font(.system(size: 11))
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                        Spacer()
                        Text(top2.countdownText)
                            .font(.system(size: 11, weight: top2.daysRemaining <= 0 ? .bold : .regular))
                            .foregroundStyle(top2.daysRemaining <= 0 ? .red : .secondary)
                    }
                } else {
                    Text("點擊打開標記已還")
                        .font(.system(size: 10))
                        .foregroundStyle(.secondary)
                }
            }
        }
    }

    private func urgencyColor(days: Int) -> Color {
        if days <= 0 { return .red }
        if days <= 3 { return .orange }
        return .primary
    }
}

struct MediumCardDueView: View {
    let entry: CardDueEntry

    var body: some View {
        let pageSize = 3
        let totalPages = max(1, Int(ceil(Double(entry.items.count) / Double(pageSize))))
        let rawPage = UserDefaults(suiteName: appGroupId)?.integer(forKey: "widget_ios_page") ?? 0
        let safePage = rawPage % totalPages
        let startIdx = safePage * pageSize
        let endIdx = min(startIdx + pageSize, entry.items.count)
        let pageItems = entry.items.isEmpty ? [] : Array(entry.items[startIdx..<endIdx])

        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text("尚未還款信用卡")
                    .font(.caption.bold())
                if entry.overdueCount > 0 {
                    Text("\(entry.overdueCount) 張逾期")
                        .font(.system(size: 10, weight: .bold))
                        .padding(.horizontal, 5)
                        .padding(.vertical, 2)
                        .background(Color.red.opacity(0.16))
                        .foregroundStyle(.red)
                        .clipShape(RoundedRectangle(cornerRadius: 5))
                }
                Spacer()
                Text(entry.unpaidCount == 0 ? "✓ 今期已全部還清" : "共 \(entry.unpaidCount) 張待還")
                    .font(.caption2)
                    .foregroundStyle(entry.unpaidCount == 0 ? .green : .secondary)
            }

            if entry.unpaidCount == 0 {
                if entry.paidItems.isEmpty {
                    Spacer()
                    HStack {
                        Spacer()
                        Text("🎉 今期所有信用卡均已還款！")
                            .font(.subheadline.bold())
                            .foregroundStyle(.green)
                        Spacer()
                    }
                    Spacer()
                } else {
                    VStack(spacing: 5) {
                        ForEach(Array(entry.paidItems.prefix(3))) { item in
                            HStack(spacing: 6) {
                                Circle()
                                    .fill(Color(hex: item.colorHex))
                                    .frame(width: 8, height: 8)
                                Text("\(item.bank) \(item.name)")
                                    .font(.caption.bold())
                                    .lineLimit(1)
                                Spacer()
                                Text("\(item.dueDateLabel)到期")
                                    .font(.system(size: 11))
                                    .foregroundStyle(.secondary)
                                Text("✓ \(item.countdownText)")
                                    .font(.system(size: 11, weight: .bold))
                                    .padding(.horizontal, 6)
                                    .padding(.vertical, 2)
                                    .background(Color.green.opacity(0.16))
                                    .foregroundStyle(.green)
                                    .clipShape(RoundedRectangle(cornerRadius: 5))
                            }
                            .padding(.horizontal, 8)
                            .padding(.vertical, 5)
                            .background(Color.secondary.opacity(0.09))
                            .clipShape(RoundedRectangle(cornerRadius: 8))
                        }
                    }
                    Spacer(minLength: 0)
                }
            } else {
                VStack(spacing: 5) {
                    ForEach(pageItems) { item in
                        HStack(spacing: 6) {
                            Circle()
                                .fill(Color(hex: item.colorHex))
                                .frame(width: 8, height: 8)
                            Text("\(item.bank) \(item.name)")
                                .font(.caption.bold())
                                .lineLimit(1)
                            Spacer()
                            Text("\(item.dueDateLabel)到期")
                                .font(.system(size: 11))
                                .foregroundStyle(.secondary)
                            Text(item.countdownText)
                                .font(.system(size: 11, weight: .bold))
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(badgeBg(days: item.daysRemaining))
                                .foregroundStyle(badgeFg(days: item.daysRemaining))
                                .clipShape(RoundedRectangle(cornerRadius: 5))
                        }
                        .padding(.horizontal, 8)
                        .padding(.vertical, 5)
                        .background(Color.secondary.opacity(0.09))
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                    }
                }

                Spacer(minLength: 0)

                HStack {
                    if #available(iOS 17.0, *), totalPages > 1 {
                        HStack(spacing: 8) {
                            Button(intent: PrevCardPageIntent()) {
                                Text("◀").font(.caption2.bold())
                            }
                            .buttonStyle(.plain)
                            Text("\(safePage + 1)/\(totalPages)")
                                .font(.system(size: 10))
                                .foregroundStyle(.secondary)
                            Button(intent: NextCardPageIntent()) {
                                Text("▶").font(.caption2.bold())
                            }
                            .buttonStyle(.plain)
                        }
                    } else {
                        Text("按到期緊急程度排序")
                            .font(.system(size: 10))
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Text("點擊記錄還款 →")
                        .font(.system(size: 10, weight: .medium))
                        .foregroundStyle(.blue)
                }
            }
        }
    }

    private func badgeBg(days: Int) -> Color {
        if days <= 0 { return Color.red.opacity(0.16) }
        if days <= 3 { return Color.orange.opacity(0.16) }
        return Color.secondary.opacity(0.16)
    }

    private func badgeFg(days: Int) -> Color {
        if days <= 0 { return .red }
        if days <= 3 { return .orange }
        return .primary
    }
}

struct CardDueWidget: Widget {
    let kind: String = "CardDueWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: CardDueProvider()) { entry in
            CardDueWidgetEntryView(entry: entry)
                .containerBackground(.fill.tertiary, for: .widget)
        }
        .configurationDisplayName("清卡夫")
        .description("列出尚未還款信用卡及剩餘到期日數（逾期紅字警示），每月自動重設。")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
