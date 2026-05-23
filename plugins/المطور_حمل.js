import axios from 'axios'
import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, text, usedPrefix, command }) => {
    // جلب اسم المجلد الحالي
    const currentFolder = path.basename(process.cwd())
    const storagePath = `/storage/emulated/0/Download/${currentFolder}/تسجيلات/`

    if (!fs.existsSync(storagePath)) fs.mkdirSync(storagePath, { recursive: true })

    let url, filename
    let q = m.quoted ? m.quoted : m
    let quotedText = q.text || ''

    if (m.quoted && /https?:\/\/[^\s]+/.test(quotedText)) {
        url = quotedText.match(/https?:\/\/[^\s]+/)[0]
        filename = text ? text.trim() : `yuta_${Date.now()}`
    } else {
        let args = text.split(' ')
        if (args.length < 2) return m.reply(`*⚠️ المطورين والبريمو فقط!*\n${usedPrefix + command} اسم_الملف الرابط`)
        filename = args[0]
        url = args[1]
    }

    if (!path.extname(filename)) {
        const extension = url.split('.').pop().split(/\#|\?/)[0]
        filename = `${filename}.${extension}`
    }

    const fullPath = path.join(storagePath, filename)
    m.reply('*⏳ جاري حفظ الملف في الخزينة الخاصة..*')

    try {
        const response = await axios({ method: 'GET', url: url, responseType: 'stream' })
        const writer = fs.createWriteStream(fullPath)
        response.data.pipe(writer)

        return new Promise((resolve, reject) => {
            writer.on('finish', () => {
                m.reply(`*✅ تم الحفظ في أرشيف المطورين!*\n📄 *الملف:* ${filename}`)
                resolve()
            })
            writer.on('error', (err) => reject(err))
        })
    } catch (e) {
        m.reply('*❌ فشل التحميل، تأكد من الرابط.*')
    }
}

handler.help = ['حمل']
handler.command = /^(حمل|download)$/i

// قفل الأمر للمطورين والبريمو
handler.rowner = true // للمطور الأساسي
handler.premium = true // للمشتركين البريمو

handler.tags = ['المطور']
export default handler