let handler = m => m
handler.before = async function (m, { isAdmin, isBotAdmin, isOwner }) {
    if (m.isBaileys || m.fromMe) return true
    let chat = global.db.data.chats[m.chat]
    let user = global.db.data.users[m.sender]
    if (!chat.antilink || !m.isGroup) return true

    const linkRegex = /chat.whatsapp.com\/([0-9A-Za-z]{20,24})/i
    const httpRegex = /https?:\/\//i

    if (linkRegex.test(m.text) || httpRegex.test(m.text)) {
        if (isAdmin || isOwner) return true 
        if (!isBotAdmin) return true 

        // 1. حذف الرابط فوراً
        await this.sendMessage(m.chat, { delete: m.key })

        // 2. زيادة عدد الإنذارات في قاعدة البيانات
        user.warn = (user.warn || 0) + 1

        if (user.warn < 4) {
            // رسالة الإنذار
            let warnMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔸𝕟𝕥𝕚𝕝𝕚𝕟𝕜 🛡️ 〕─╼*
*│*
*│ ⚠️ تـم كـشـف رابـط مـمـنـوع!*
*│ 👤 الـعـضـو : @${m.sender.split('@')[0]}*
*│ 📑 الإنـذار رقم : ${user.warn} مـن 3*
*│*
*╰──────────────╼*
*💡 سـيتم طـردك عـند الإنـذار الـرابع.*`.trim()
            
            await this.reply(m.chat, warnMsg, m, { mentions: [m.sender] })
        } else {
            // 3. إجراء الطرد عند الإنذار الرابع
            user.warn = 0 // تصفير العداد بعد الطرد
            await this.reply(m.chat, `*🚫 تـم طـردك @${m.sender.split('@')[0]} لـتـجـاوزك حـد الإنـذارات (4/4).*`, m, { mentions: [m.sender] })
            await this.groupParticipantsUpdate(m.chat, [m.sender], 'remove')
        }
        return false
    }
    return true
}

handler.tags = ['النقابة والحماية']
export default handler
