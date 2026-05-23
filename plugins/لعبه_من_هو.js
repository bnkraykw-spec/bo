let handler = async (m, { conn }) => {
    conn.who = conn.who || {}
    if (m.chat in conn.who) return m.reply('*⚠️ السؤال لا يزال قائماً!*')

    let items = [
        { q: "قائد مسلم فتح الأندلس؟", a: "طارق بن زياد" },
        { q: "يُلقب بصقر قريش؟", a: "عبدالرحمن الداخل" },
        { q: "عالم اكتشف الدورة الدموية الصغرى؟", a: "ابن النفيس" }
    ]
    let item = items[Math.floor(Math.random() * items.length)]
    
    conn.who[m.chat] = [
        await m.reply(`*👤 مـن هـو الشخص المقصود؟*\n\n*📍 الوصف:* ${item.q}`),
        item, 600,
        setTimeout(() => {
            if (conn.who[m.chat]) m.reply(`*⌛ انتهى الوقت! هو:* [ ${conn.who[m.chat][1].a} ]`)
            delete conn.who[m.chat]
        }, 30000)
    ]
}
handler.before = async (m, { conn }) => {
    conn.who = conn.who || {}
    if (!conn.who[m.chat]) return
    let [msg, item, poin] = conn.who[m.chat]
    if (m.text.toLowerCase() === item.a.toLowerCase()) {
        global.db.data.users[m.sender].exp += poin
        m.reply(`*✅ صحيح! إنه:* [ ${item.a} ] \n*جائزتك:* ${poin} نقطة`)
        clearTimeout(conn.who[m.chat][3])
        delete conn.who[m.chat]
    }
}
handler.command = /^من_هو$/i
handler.tags = ['الألعاب']
export default handler
