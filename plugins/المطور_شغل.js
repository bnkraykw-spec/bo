import fs from 'fs'
import path from 'path'
import mime from 'mime-types'

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) return m.reply(`*⚠️ اكتب اسم الملف يا فخم!*`)

    const currentFolder = path.basename(process.cwd())
    const storagePath = `/storage/emulated/0/Download/${currentFolder}/تسجيلات/`

    try {
        const files = fs.readdirSync(storagePath)
        const fileName = files.find(f => f.toLowerCase().startsWith(text.toLowerCase()))

        if (!fileName) return m.reply(`*❌ الملف غير موجود في الأرشيف.*`)

        const fullPath = path.join(storagePath, fileName)
        const fileMime = mime.lookup(fullPath)
        const yutaSignature = `*𝗬𝘂𝘁𝗮 𝗢𝗸𝗸𝗼𝘁𝘀𝘂 - 𝗣𝘂𝗿𝗲 𝗟𝗼𝘃𝗲* 💍`

        m.reply('*⏳ جاري استدعاء البيانات من المنطقة المحظورة..*')

        let messageOptions = {}
        if (fileMime.startsWith('image/')) {
            messageOptions = { image: { url: fullPath }, caption: `*📸 تم الجلب بنجاح:*\n${fileName}\n\n${yutaSignature}` }
        } else if (fileMime.startsWith('video/')) {
            messageOptions = { video: { url: fullPath }, caption: `*🎬 تم الجلب بنجاح:*\n${fileName}\n\n${yutaSignature}` }
        } else if (fileMime.startsWith('audio/')) {
            messageOptions = { audio: { url: fullPath }, mimetype: fileMime, ptt: fileMime.includes('ogg') }
        } else {
            messageOptions = { document: { url: fullPath }, fileName: fileName, mimetype: fileMime }
        }

        await conn.sendMessage(m.chat, messageOptions, { quoted: m })

    } catch (e) {
        m.reply('*❌ خطأ في الوصول للأرشيف.*')
    }
}

handler.help = ['شغل']
handler.command = /^(شغل|جلب)$/i

// قفل الأمر للمطورين والبريمو
handler.rowner = true 
handler.premium = true 

handler.tags = ['المطور']
export default handler