// plugins/control-replies.js

let handler = async (m, { conn, text, usedPrefix, command }) => {
    let chat = global.db.data.chats[m.chat]
    if (!text) throw `*⚠️ يرجى تحديد الحالة (تشغيل / ايقاف)*\n\n*مثال:*\n${usedPrefix + command} تشغيل`

    if (text === 'تشغيل') {
        chat.autoReply = true
        m.reply('✅ تم تفعيل الردود التلقائية في هذه الدردشة.')
    } else if (text === 'ايقاف') {
        chat.autoReply = false
        m.reply('❌ تم إيقاف الردود التلقائية في هذه الدردشة.')
    } else {
        m.reply('❓ خيار غير معروف. استخدم "تشغيل" أو "ايقاف".')
    }
}

handler.help = ['الردود <تشغيل/ايقاف>']
handler.tags = ['owner']
handler.command = /^(الردود|الردود_التلقائية)$/i
handler.owner = true // للمطور فقط

export default handler