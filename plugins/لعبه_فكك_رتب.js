let timeout = 30000
let poin = 400

let handler = async (m, { conn, command }) => {
    conn.wordGame = conn.wordGame || {}
    if (m.chat in conn.wordGame) return m.reply('*⚠️ هناك كلمة لم تُحل بعد!*')

    let list = [
        { q: "ا ل ك ه ر ب ا ء", a: "الكهرباء" },
        { q: "ا ل ج ز ا ئ ر", a: "الجزائر" },
        { q: "م ح م د", a: "محمد" },
        { q: "ي و ت ا _ ب و ت", a: "يوتا_بوت" }
    ]
    let json = list[Math.floor(Math.random() * list.length)]
    let type = command === 'فكك' ? 'جمع هذه الحروف' : 'رتب هذه الكلمة'
    
    let caption = `*${type.toUpperCase()} بأسرع وقت! ⚡*\n\n*الـهـدف:* [ ${json.q} ]\n\n*⏳ الوقت:* 30 ثانية\n*💰 الجائزة:* ${poin} نقطة`

    conn.wordGame[m.chat] = [
        await m.reply(caption),
        json, poin,
        setTimeout(() => {
            if (conn.wordGame[m.chat]) m.reply(`*⌛ انتهى الوقت! الإجابة كانت:* [ ${conn.wordGame[m.chat][1].a} ]`)
            delete conn.wordGame[m.chat]
        }, timeout)
    ]
}

handler.before = async (m, { conn }) => {
    conn.wordGame = conn.wordGame || {}
    if (!conn.wordGame[m.chat]) return
    let [msg, json, poin] = conn.wordGame[m.chat]
    if (m.text.toLowerCase() === json.a.toLowerCase()) {
        global.db.data.users[m.sender].exp += poin
        m.reply(`*✅ كـفـؤ يا أدميرال! إجابة سريعة.*\n*ربحت:* [ ${poin} XP ]`)
        clearTimeout(conn.wordGame[m.chat][3])
        delete conn.wordGame[m.chat]
    }
}
handler.command = /^(فكك|رتب)$/i
handler.tags = ['الألعاب']
export default handler
