let handler = async (m, { conn, participants, text }) => {
    let users = participants.map(u => u.id)
    let message = text ? text : 'نـداء عـام مـن أدمـيـرال الـنـقـابـة 📢'
    
    let list = `*╭──〔 📢 مـنـشـن عـام 〕──╮*\n*┃*\n*┃ 📝 الـرسـالـة: ${message}*\n*┃*\n`
    for (let u of users) {
        list += `*┃ ⚡ @${u.split('@')[0]}*\n`
    }
    list += `*┃*\n*╰──〔 𝕐𝕦𝕥𝒂 𝔹𝒐𝒕 𝕄𝒐𝒅𝒔 〕──╯*`

    await conn.sendMessage(m.chat, { text: list, mentions: users }, { quoted: m })
}

handler.help = ['tagall']
handler.command = /^(منشن|نـداء|tagall|all)$/i
handler.group = true
handler.admin = true

handler.tags = ['الجروبات']
export default handler
