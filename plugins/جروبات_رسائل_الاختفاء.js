let handler = async (m, { conn, text, command }) => {
    if (command === 'إخفاء') {
        // الخيارات المتاحة في واتساب: 24 ساعة (86400)، 7 أيام (604800)، 90 يوم (7776000)
        let timer = text === 'يوم' ? 86400 : text === 'اسبوع' ? 604800 : text === 'شهر' ? 7776000 : 0
        if (timer === 0) return m.reply('*⚠️ اختر الوقت: (يوم / اسبوع / شهر)*\n*مثال:* .إخفاء يوم')
        
        await conn.groupToggleEphemeral(m.chat, timer)
        m.reply(`*🕵️ تم تفعيل وضع الاختفاء لمدة: ${text}.*`)
    }

    if (command === 'كشف') {
        await conn.groupToggleEphemeral(m.chat, 0)
        m.reply('*🔓 تم إيقاف وضع الرسائل ذات الاختفاء.*')
    }
}

handler.help = ['ephemeral']
handler.command = /^(إخفاء|كشف)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
