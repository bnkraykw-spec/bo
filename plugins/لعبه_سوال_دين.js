import fs from 'fs'
import path from 'path'

let timeout = 60000 
let poin = 1000 

let handler = async (m, { conn }) => {
    conn.deen = conn.deen || {}
    let id = m.chat
    if (id in conn.deen) return conn.reply(m.chat, '*⚠️ السؤال الديني الحالي لم ينتهِ بعد!*', conn.deen[id][0])

    const botFolder = path.basename(process.cwd()) 
    const jsonPath = `/storage/emulated/0/Download/${botFolder}/src/game/deen.json`

    if (!fs.existsSync(jsonPath)) return m.reply(`*❌ ملف deen.json غير موجود في المسار:*\n${jsonPath}`)

    let src = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'))
    let json = src[Math.floor(Math.random() * src.length)]
    
    let caption = `
*╭───⊰ 🕋 سـؤال ديـنـي 🕋 ⊱───╮*
*┃*
*┃ 🔍 الـسـؤال : ${json.q}*
*┃*
*┃ ⏳ الـوقـت : [ 60 ثـانـيـة ]*
*┃ 💰 الـجـائـزة : [ ${poin} نـقـطـة ]*
*┃*
*╰──────────⊰ 𝕐𝕦تـا 𝔹𝕠ت ⊱──╯*
*⚠️ أجـب عـلـى هـذه الـرسـالـة مـبـاشـرة!*`.trim()

    conn.deen[id] = [
        await conn.reply(m.chat, caption, m),
        json, poin,
        setTimeout(() => {
            if (conn.deen[id]) conn.reply(m.chat, `*⌛ انتهى الوقت!*\n*الإجابة كانت:* [ ${conn.deen[id][1].a} ]`, conn.deen[id][0])
            delete conn.deen[id]
        }, timeout)
    ]
}

handler.before = async (m, { conn }) => {
    conn.deen = conn.deen || {}
    if (!(m.chat in conn.deen)) return
    let [msg, json, poin] = conn.deen[m.chat]
    if (m.text.toLowerCase().trim() === json.a.toLowerCase().trim()) {
        global.db.data.users[m.sender].exp += poin
        await m.reply(`*✨ أحسنت وجزاك الله خيراً!*\n*ربحت:* [ ${poin} XP ]`)
        clearTimeout(conn.deen[m.chat][3])
        delete conn.deen[m.chat]
    }
}

handler.help = ['سوال_دين']
handler.command = /^(سوال_دين|سؤال_دين)$/i
handler.tags = ['الألعاب']
export default handler