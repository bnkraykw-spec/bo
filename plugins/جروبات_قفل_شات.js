let handler = async (m, { conn, usedPrefix }) => {
    await conn.groupSettingUpdate(m.chat, 'announcement')
    await conn.sendMessage(m.chat, {
        text: `*🔒 تـم إغـلاق الـدردشـة.. الآن فـقـط الـمـشـرفـون يـمـكـنـهـم الإرسـال.*`,
        footer: 'نامو في سلام 👋',
        buttons: [{ buttonId: `${usedPrefix}فتح_شات`, buttonText: { displayText: '🔓 فـتـح الـشـات' }, type: 1 }],
        headerType: 1
    }, { quoted: m })
}

handler.help = ['mute']
handler.command = /^(قفل_شات|mute|close)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
