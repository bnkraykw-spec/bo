import fs from 'fs'
import path from 'path'

let timeout = 45000 
let poin = 800 

let handler = async (m, { conn }) => {
    conn.soal = conn.soal || {}
    let id = m.chat
    if (id in conn.soal) return conn.reply(m.chat, '*⚠️ السؤال الحالي لا يزال قائماً!*', conn.soal[id][0])

    const botFolder = path.basename(process.cwd())
    const jsonPath = `/storage/emulated/0/Download/${botFolder}/src/game/soal.json`

    if (!fs.existsSync(jsonPath)) {
        return m.reply(`*❌ ملف soal.json غير موجود في المسار:*\n${jsonPath}`)
    }

    let src = JSON.parse(fs.readFileSync(jsonPath))
    let json = src[Math.floor(Math.random() * src.length)]
    
    let caption = `
*╭───⊰ ❓ سـؤال الـسـيـادة ❓ ⊱───╮*
*┃*
*┃ 🔍 الـسـؤال : ${json.q}*
*┃*
*┃ ⏳ الـوقـت : [ 45 ثـانـيـة ]*
*┃ 💰 الـجـائـزة : [ ${poin} نـقـطـة ]*
*┃*
*╰──────────⊰ 𝕐𝕦تـا 𝔹𝕠ت ⊱──╯*`.trim()

    conn.soal[id] = [
        await conn.reply(m.chat, caption, m),
        json, poin,
        setTimeout(() => {
            if (conn.soal[id]) conn.reply(m.chat, `*⌛ انتهى الوقت! الإجابة هي:* [ ${conn.soal[id][1].a} ]`, conn.soal[id][0])
            delete conn.soal[id]
        }, timeout)
    ]
}

handler.before = async (m, { conn }) => {
    conn.soal = conn.soal || {}
    if (!(m.chat in conn.soal)) return
    let [msg, json, poin] = conn.soal[m.chat]
    if (m.text.toLowerCase().trim() === json.a.toLowerCase().trim()) {
        global.db.data.users[m.sender].exp += poin
        await m.reply(`*🔥 أحسنت! إجابة صحيحة.*\n*جائزتك:* [ ${poin} XP ]`)
        clearTimeout(conn.soal[m.chat][3])
        delete conn.soal[m.chat]
    }
}

handler.help = ['سوال']
handler.command = /^(سوال|سؤال)$/i
handler.tags = ['الألعاب']
export default handler