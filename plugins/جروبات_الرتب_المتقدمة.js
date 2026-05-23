let handler = async (m, { conn, usedPrefix, command }) => {
    let victim = m.quoted ? m.quoted.sender : m.mentionedJid[0] ? m.mentionedJid[0] : null
    if (!victim) return m.reply(`*⚠️ يـرجـى الـرد عـلـى الـعـضـو أو مـنـشـن لـتـغـيـيـر رتـبـتـه.*`)

    // حماية المطور من التنزيل
    const isROwner = [conn.decodeJid(global.conn.user.id), ...global.owner.map(([number]) => number)].map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(victim)
    if (isROwner) return m.reply('*🛡️ لا يـمـكـن تـعـديـل رتـبـة مـطـور الـنـظـام.*')

    if (command === 'ترقيه') {
        await conn.groupParticipantsUpdate(m.chat, [victim], 'promote')
        m.reply('*✅ تـم تـرقـيـة الـعـضـو لـرتـبـة مـشـرف بـنـجـاح.*')
    } 

    if (command === 'اعفاء') {
        await conn.groupParticipantsUpdate(m.chat, [victim], 'demote')
        m.reply('*📉 تـم إعـفـاء الـمـشـرف مـن مـهـامـه وتـنـزيـل رتـبـتـه.*')
    }
}

handler.help = ['promote', 'demote']
handler.command = /^(ترقيه|اعفاء)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
