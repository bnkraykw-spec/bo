// plugins/developer.js

let handler = m => m
handler.all = async function (m) {
    // استدعاء إعدادات الشات
    let chat = global.db.data.chats[m.chat]

    // التحقق من الشروط (لا يرد إذا كان البوت، أو الشات محظور، أو المطور أغلق الردود)
    if (m.isBaileys || m.fromMe) return true
    if (chat && chat.isBanned) return true
    if (chat && !chat.autoReply) return true // سطر التحكم (ON/OFF)

    const text = m.text ? m.text.toLowerCase().trim() : ''
    
    // الكلمات التي تستدعي جهة اتصال المطور
    const devKeywords = ['مطور', 'المطور', 'مبرمج', 'مبرمجك', 'المبرمج']

    if (devKeywords.includes(text)) {
        const phoneNumber = '201205083639'
        const displayName = 'المطور الرسمي'
        
        // إنشاء بيانات جهة الاتصال (vCard)
        const vcard = `BEGIN:VCARD\n`
                    + `VERSION:3.0\n`
                    + `FN:${displayName}\n`
                    + `ORG:Yuta Bot Developer;\n`
                    + `TEL;type=CELL;type=VOICE;waid=${phoneNumber}:${phoneNumber}\n`
                    + `END:VCARD`

        // إرسال كرت المطور
        await this.sendMessage(m.chat, {
            contacts: {
                displayName: displayName,
                contacts: [{ vcard }]
            }
        }, { quoted: m })

        // رد نصي مرافق
        await this.reply(m.chat, 'تفضل، هذا هو رقم المطور الرسمي والمسؤول عن البرمجة. ✨', m)
    }

    return true
}

handler.tags = ['الردود']
export default handler