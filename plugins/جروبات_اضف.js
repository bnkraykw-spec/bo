let handler = async (m, { conn, text, usedPrefix, command }) => {
    // تحديد الشخص: من الرد، أو المنشن، أو كتابة الرقم مباشرة
    let who = m.quoted ? m.quoted.sender : m.mentionedJid[0] ? m.mentionedJid[0] : text.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
    
    if (!who || who.length < 15) return m.reply(`*⚠️ سيدي الأدميرال، يرجى الرد على رسالة الشخص أو كتابة رقمه مع كود الدولة.*\n*مثال: ${usedPrefix + command} 2010xxxxxxx*`)

    await conn.sendMessage(m.chat, { react: { text: '➕', key: m.key } })

    try {
        // محاولة الإضافة المباشرة
        let res = await conn.groupParticipantsUpdate(m.chat, [who], 'add')
        
        // التحقق مما إذا كانت الإضافة تمت أو تم إرسال طلب (بسبب الخصوصية)
        if (res[0].status === "403") {
            return m.reply(`*⚠️ عذراً.. خصوصية هذا العضو تمنع الإضافة المباشرة. تم إرسال دعوة له في الخاص.*`)
        }

        let addMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔸𝕕𝕕 𝕊𝕪𝕤𝕥𝕖𝕞 〕─╼*
*│*
*│ ✅ تـمـت الإضـافـة بـنـجـاح*
*│ 👤 الـمـنـضم : @${who.split('@')[0]}*
*│ 👑 بـواسـطـة : الأدمـيـرال مـعـاذ*
*│*
*╰──────────────╼*`.trim()

        await conn.reply(m.chat, addMsg, m, { mentions: [who, m.sender] })

    } catch (e) {
        m.reply('*❌ فشلت العملية.. تأكد أن الرقم صحيح أو أن الشخص لم يغادر المجموعة مؤخراً.*')
    }
}

handler.help = ['add']
handler.command = /^(اضف|add|اضافة|إضافة)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
