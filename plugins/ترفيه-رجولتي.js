let handler = async (m, { conn }) => {

    let user = m.sender
    let number = user.split('@')[0]
    let percent = Math.floor(Math.random() * 100)

    let text = `
╭━━━[ *نسبة الرجولة* ]━━━━⬣
│
│ 👤 @${number}
│ 🐤 نسبة رجولتك: *${percent}%*
│
╰━━━〔 🛡️ 1.4.9 〕━━━━━⬣
`.trim()

    await conn.sendMessage(m.chat, {
        text,
        mentions: [user]
    }, { quoted: m })
}

handler.help = ['رجولتي']
handler.command = /^(رجولتي)$/i

handler.tags = ['الترفيه']
export default handler