let handler = async (m, { conn, groupMetadata }) => {
    // جلب رابط الجروب برمجياً
    // ملاحظة: يجب أن يكون البوت مشرفاً (Admin) ليتمكن من جلب الرابط
    try {
        let code = await conn.groupInviteCode(m.chat)
        let link = 'https://chat.whatsapp.com/' + code

        let message = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔾𝕣𝕠𝕦𝕡 𝕃𝕚𝕟𝕜 〕─╼*
*│*
*│ 🔰 اسـم الـجروب : ${groupMetadata.subject}*
*│ 🔗 رابـط الـدعـوة :*
*│ ${link}*
*│*
*╰──────────────╼*

*📢 انـشـر الـرابـط لـدعـوة أصـدقائـك*
*إلـى مـمـلـكـة الأدمـيـرال مـعـاذ*`.trim()

        await conn.sendMessage(m.chat, { react: { text: '🔗', key: m.key } })

        // إرسال الرابط مع كرت تعريف فخم
        await conn.sendMessage(m.chat, {
            text: message,
            contextInfo: {
                externalAdReply: {
                    title: `𝕐𝕦𝕥𝕒 𝕊𝕪𝕤𝕥𝕖𝕞 𝟚𝟘𝟚𝟞`,
                    body: `الـرابـط الـرسـمـي لـلـمـجـمـوعـة`,
                    thumbnailUrl: "https://files.catbox.moe/xxe7h1.jpg",
                    sourceUrl: link,
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: m })

    } catch (e) {
        // في حال لم يكن البوت مشرفاً
        m.reply(`*⚠️ عذراً سيدي الأدميرال، يجب أن يكون البوت مشرفاً (Admin) لأتمكن من جلب الرابط تلقائياً.*`)
    }
}

handler.help = ['رابط']
handler.command = /^(رابط|الرابط|link|grouplink)$/i
handler.group = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler