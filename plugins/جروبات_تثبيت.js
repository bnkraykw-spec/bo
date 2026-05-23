let handler = async (m, { conn }) => {
    if (!m.quoted) return m.reply('*⚠️ يرجى الرد على الرسالة التي تريد تثبيتها.*')
    
    try {
        await conn.sendMessage(m.chat, { 
            pin: {
                key: m.quoted.vM.key,
                type: 1, // 1 لتثبيت، 0 لإلغاء التثبيت
                time: 604800 // مدة التثبيت الافتراضية (أسبوع)
            }
        })
        m.reply('*📌 تم تثبيت الرسالة بنجاح.*')
    } catch (e) {
        m.reply('*❌ حدث خطأ، قد لا تدعم نسختك التثبيت البرمجي حالياً.*')
    }
}

handler.command = /^(تثبيت)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
