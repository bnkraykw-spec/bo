let handler = async (m, { conn, participants, usedPrefix, command }) => {
    // التحقق من وجود شخص مستهدف (رد أو منشن)
    let victim = m.quoted ? m.quoted.sender : m.mentionedJid[0] ? m.mentionedJid[0] : null
    if (!victim) return m.reply(`*⚠️ يـرجـى الـرد عـلـى رسـالـة الـعـضـو أو عـمـل مـنـشـن لـه لـطـرده.*`)

    // حماية المطور والبوت والمسؤولين الخارقين
    const isROwner = [conn.decodeJid(global.conn.user.id), ...global.owner.map(([number]) => number)].map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(victim)
    if (isROwner) return m.reply('*🛡️ عـذراً.. لا يـمـكـن طـرد مـطـور الـنـظـام.*')
    if (victim === conn.user.jid) return m.reply('*🛡️ لا يـمـكـنـنـي طـرد نـفـسـي مـن الـنـقـابـة.*')

    // تنفيذ عملية الطرد
    try {
        await conn.groupParticipantsUpdate(m.chat, [victim], 'remove')
        await conn.sendMessage(m.chat, {
            text: `*✅ تـم طـرد الـعـضـو بـنـجـاح مـن قـبـل الـنـظـام.*`,
            footer: 'RAIKO SYSTEM ✅',
            buttons: [{ buttonId: `${usedPrefix}ادوات`, buttonText: { displayText: '🛠️ الـعـودة لـلإدارة' }, type: 1 }],
            headerType: 1
        }, { quoted: m })
    } catch (e) {
        m.reply('*❌ حـدث خـطأ، قـد يـكـون الـعـضـو غـادر بـالـفـعـل.*')
    }
}

handler.help = ['kick']
handler.command = /^(طرد|kick|برا)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
