let handler = async (m, { conn, usedPrefix, command }) => {
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || q.mediaType || ''
    
    if (/image/.test(mime)) {
        let img = await q.download()
        if (!img) throw '*❌ فشل تحميل الصورة، حاول مرة أخرى.*'
        await conn.updateProfilePicture(m.chat, img)
        m.reply('*✅ تم تحديث صورة المجموعة بنجاح يا أدميرال.*')
    } else {
        m.reply('*⚠️ يرجى الرد على الصورة التي تريد جعلها بروفايل للمجموعة.*')
    }
}

handler.help = ['setpp']
handler.command = /^(تغير_صوره)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
