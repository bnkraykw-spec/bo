let handler = async (m, { conn, text, usedPrefix, command }) => {
    let settings = global.db.data.settings[conn.user.jid]
    if (!text) throw `*⚠️ الاستخدام:*\n${usedPrefix + command} on\n${usedPrefix + command} off`

    if (text.toLowerCase() === 'on') {
        settings.onlyDevMode = true
        await m.reply('🔒 تم قفل البوت للمطورين فقط.')
    } else if (text.toLowerCase() === 'off') {
        settings.onlyDevMode = false
        await m.reply('🔓 تم فتح البوت للجميع.')
    }
}
handler.help = ['lock']
handler.tags = ['owner']
handler.command = /^(قفل|lock)$/i
handler.rowner = true 

export default handler