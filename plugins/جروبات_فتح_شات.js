let handler = async (m, { conn, usedPrefix }) => {
    await conn.groupSettingUpdate(m.chat, 'not_announcement')
    await conn.sendMessage(m.chat, {
        text: `*🔓 تـم فـتـح الـدردشـة.. يـمـكـن لـلـجـمـيـع الإرسـال الآن.*`,
        footer: 'الكل يستيقظ',
        buttons: [{ buttonId: `${usedPrefix}قفل_شات`, buttonText: { displayText: '🔒 قـفـل الـشـات' }, type: 1 }],
        headerType: 1
    }, { quoted: m })
}

handler.help = ['unmute']
handler.command = /^(فتح_شات|unmute|open)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
