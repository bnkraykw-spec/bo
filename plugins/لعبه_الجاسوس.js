let handler = async (m, { conn, usedPrefix }) => {
    conn.spy = conn.spy || {}
    if (m.chat in conn.spy) return m.reply('*⚠️ اللعبة قائمة بالفعل!*')

    let words = ["تفاحة", "مدرسة", "سيارة", "طائرة", "هاتف", "قهوة", "مستشفى"]
    let word = words[Math.floor(Math.random() * words.length)]
    let participants = await conn.groupMetadata(m.chat)
    let users = participants.participants.map(u => u.id)
    
    // اختيار 5 عشوائيين للعب
    let players = users.sort(() => 0.5 - Math.random()).slice(0, 5)
    let spy = players[Math.floor(Math.random() * players.length)]

    conn.spy[m.chat] = { word, spy, players }

    for (let jid of players) {
        let msg = jid === spy ? "🕵️‍♂️ أنت هو الجاسوس! حاول التمويه." : `🍎 الكلمة السرية هي: [ ${word} ]`
        await conn.sendMessage(jid, { text: msg })
    }

    m.reply(`*🎮 بدأت لعبة الجاسوس!*\n*تم إرسال الكلمة لـ 5 لاعبين على الخاص.*\n*ابحثوا عن الجاسوس بينهم!*`)
}
handler.command = /^الجاسوس$/i
handler.group = true
handler.tags = ['الألعاب']
export default handler
