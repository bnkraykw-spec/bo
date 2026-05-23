import fs from 'fs'
import path from 'path'

let timeout = 60000 
let poin = 500 

let handler = async (m, { conn }) => {
    conn.logz = conn.logz || {}
    let id = m.chat
    if (id in conn.logz) return conn.reply(m.chat, '*⚠️ حل اللغز السابق أولاً!*', conn.logz[id][0])

    // تحديد المسار تلقائياً بناءً على اسم مجلد البوت (مثلاً boty_pro)
    const botFolder = path.basename(process.cwd()) 
    const jsonPath = `/storage/emulated/0/Download/${botFolder}/src/game/logz.json`

    if (!fs.existsSync(jsonPath)) {
        return m.reply(`*❌ ملف logz.json غير موجود في المسار:*\n${jsonPath}`)
    }

    let src = JSON.parse(fs.readFileSync(jsonPath))
    let json = src[Math.floor(Math.random() * src.length)]
    
    let caption = `
*╭───⊰ 🧩 لـغـز الأدمـيـرال 🧩 ⊱───╮*
*┃*
*┃ 💡 الـلـغـز : ${json.q}*
*┃*
*┃ ⏳ الـوقـت : [ 60 ثـانـيـة ]*
*┃ 💰 الـجـائـزة : [ ${poin} نـقـطـة ]*
*┃*
*╰──────────⊰ 𝕐𝕦تـا 𝔹𝕠ت ⊱──╯*
*⚠️ أجـب عـلـى هـذه الـرسـالـة بـالإجـابـة!*`.trim()

    conn.logz[id] = [
        await conn.reply(m.chat, caption, m),
        json, poin,
        setTimeout(() => {
            if (conn.logz[id]) conn.reply(m.chat, `*⌛ انتهى الوقت!*\n*الإجابة كانت:* [ ${conn.logz[id][1].a} ]`, conn.logz[id][0])
            delete conn.logz[id]
        }, timeout)
    ]
}

handler.before = async (m, { conn }) => {
    conn.logz = conn.logz || {}
    if (!(m.chat in conn.logz)) return
    let [msg, json, poin] = conn.logz[m.chat]
    // التحقق من الإجابة (تجاهل المسافات وحالة الأحرف)
    if (m.text.toLowerCase().trim() === json.a.toLowerCase().trim()) {
        global.db.data.users[m.sender].exp += poin
        await m.reply(`*✅ إجابة صحيحة يا بطل!*\n*لقد ربحت:* [ ${poin} XP ]`)
        clearTimeout(conn.logz[m.chat][3])
        delete conn.logz[m.chat]
    }
}

handler.help = ['لغز']
handler.command = /^(لغز)$/i
handler.tags = ['الألعاب']
export default handler