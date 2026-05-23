import axios from 'axios'

let handler = async (m, { conn, usedPrefix, command }) => {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''
    
    // التحقق من وجود ملف (فيديو، صورة، أو صوت)
    if (!mime) return m.reply(`*⚠️ يرجى الرد على (فيديو / صورة / صوت) باستخدام: ${usedPrefix + command}*`)

    m.reply('*✨ جاري تحويل طاقتك إلى رابط.. انتظر قليلاً*')

    try {
        let media = await q.download()
        
        // الرفع إلى سيرفر Catbox القوي (يدعم الفيديوهات حتى 200MB)
        const formData = new FormData()
        formData.append('reqtype', 'fileupload')
        formData.append('fileToUpload', media, { 
            filename: `yuta_file.${mime.split('/')[1]}`,
            contentType: mime
        })

        const { data } = await axios.post('https://catbox.moe/user/api.php', formData, {
            headers: { ...formData.getHeaders() }
        })

        let link = data.trim() 
        let yutaSignature = `*𝗬𝘂𝘁𝗮 𝗢𝗸𝗸𝗼𝘁𝘀𝘂 - 𝗣𝘂𝗿𝗲 𝗟𝗼𝘃𝗲* 💍`

        let response = `
*─── [ 𝗠𝗘𝗗𝗜𝗔 𝗧𝗢 𝗨𝗥𝗟 ] ───*

✅ *تم تحويل الملف بنجاح:*
🔗 ${link}

🎬 *النوع:* ${mime.split('/')[0].toUpperCase()} (${mime.split('/')[1]})
📦 *الحجم:* ${(media.length / 1024 / 1024).toFixed(2)} MB

---
${yutaSignature}
🌐 *رابط القناة:*
https://whatsapp.com/channel/0029Vb7kRJz6rsQoHcFN5Z3M
*─────────────────*`

        await conn.sendMessage(m.chat, { 
            text: response,
            contextInfo: {
                externalAdReply: {
                    title: "𝗠𝗲𝗱𝗶𝗮 𝗨𝗽𝗹𝗼𝗮𝗱𝗲𝗿 | 𝗬𝘂𝘁𝗮",
                    body: "Processing Video/Image/Audio...",
                    thumbnailUrl: "https://files.catbox.moe/9fuo86.jpg", // صورتك الفخمة ليوتا
                    sourceUrl: link,
                    mediaType: 1,
                    renderLargerThumbnail: true
                }
            }
        }, { quoted: m })

    } catch (e) {
        console.error(e)
        m.reply('*❌ حدث خطأ، قد يكون حجم الفيديو كبيراً جداً على اتصال Termux الحالي.*')
    }
}

handler.help = ['url']
handler.tags = ['tools']
handler.command = /^(url|حول_رابط)$/i

export default handler