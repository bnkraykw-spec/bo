let handler = async (m, { conn, text, command, usedPrefix }) => {
    if (command === 'تغير_اسم') {
        if (!text) return m.reply(`*⚠️ يرجى كتابة الاسم الجديد بعد الأمر.*\n*مثال:* .تغير_اسم نقابة رايكو`)
        if (text.length > 25) return m.reply('*⚠️ الاسم طويل جداً (الحد الأقصى 25 حرف).*')
        await conn.groupUpdateSubject(m.chat, text)
        m.reply(`*✅ تم تغيير اسم المجموعة إلى: ${text}*`)
    }

    if (command === 'تغير_وصف') {
        if (!text) return m.reply(`*⚠️ يرجى كتابة الوصف الجديد.*\n*مثال:* .تغير_وصف أهلاً بكم في عالم يوتا بوت.`)
        await conn.groupUpdateDescription(m.chat, text)
        m.reply('*✅ تم تحديث وصف المجموعة بنجاح.*')
    }
}

handler.help = ['setname', 'setdesc']
handler.command = /^(تغير_اسم|تغير_وصف)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
