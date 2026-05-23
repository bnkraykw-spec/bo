import fs from 'fs'
import path from 'path'

let handler = async (m, { conn }) => {
    const pluginsDir = './plugins'
    let files = fs.readdirSync(pluginsDir)
    let report = "*🔍 فحص الملفات بحثاً عن أخطاء...*\n\n"
    let corruptedFiles = []

    for (let file of files) {
        if (file.endsWith('.js')) {
            let filePath = path.join(pluginsDir, file)
            try {
                // محاولة قراءة الملف واختبار الـ Syntax
                await import(`./${file}?update=${Date.now()}`)
            } catch (e) {
                corruptedFiles.push(`\n*❌ ملف تالف:* ${file}\n*⚠️ الخطأ:* ${e.message}\n`)
            }
        }
    }

    if (corruptedFiles.length === 0) {
        report += "✅ جميع ملفاتك سليمة برمجياً!"
    } else {
        report += corruptedFiles.join('\n────────────────\n')
        report += `\n\n*💡 نصيحة:* اذهب إلى المسار المذكور في الأعلى وقم بإصلاح الخطأ أو حذف الملف.`
    }

    await m.reply(report)
}

handler.help = ['فحص_الملفات']
handler.command = /^(فحص_الملفات|فحص|check)$/i
handler.owner = true // لكي لا يستخدمه إلا المطور

handler.tags = ['المطور']
export default handler