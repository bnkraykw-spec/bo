let handler = async (m, { conn, usedPrefix, command }) => {
    if (!m.quoted) return m.reply('*⚠️ يـرجـى الـرد عـلـى الـرسـالـة الـتـي تـريـد حـذفـهـا.*')
    
    try {
        let key = {
            remoteJid: m.chat,
            fromMe: false,
            id: m.quoted.id,
            participant: m.quoted.sender
        }
        await conn.sendMessage(m.chat, { delete: key })
    } catch (e) {
        // إذا فشل حذف رسالة الغير، يحاول حذف رسالة البوت نفسه
        conn.sendMessage(m.chat, { delete: m.quoted.vM.key })
    }
}

handler.help = ['delete']
handler.command = /^(حذف|delete|del|امسح)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
