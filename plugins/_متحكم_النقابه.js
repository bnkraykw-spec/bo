let handler = async (m, { conn, text, args, usedPrefix, command, isAdmin, isOwner }) => {
    if (!isAdmin && !isOwner) return m.reply('*🔒 هذا الأمر للمشرفين والمطور فقط!*')
    let chat = global.db.data.chats[m.chat]
    let action = args[0]

    if (command === 'الروابط') {
        chat.antilink = action === 'تشغيل'
        m.reply(`*✅ تم ${action} منع الروابط.*`)
    }
    
    if (command === 'الوهمي') {
        chat.antifake = action === 'تشغيل'
        m.reply(`*✅ تم ${action} منع الأرقام الأجنبية.*`)
    }

    if (command === 'السبام') {
        chat.antispam = action === 'تشغيل'
        m.reply(`*✅ تم ${action} منع السبام والتحذيرات.*`)
    }
}

handler.command = ['الروابط', 'الوهمي', 'السبام']
handler.group = true
export default handler