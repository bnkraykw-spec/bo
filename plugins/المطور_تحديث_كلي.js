import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, usedPrefix, command }) => {
    // اسم المجلد الحالي (مثلاً boty_pro)
    const botFolderName = path.basename(process.cwd()) 
    // المسار المصدر في ذاكرة الهاتف (داخل مجلد التحميلات)
    const sourceDir = `/storage/emulated/0/Download/${botFolderName}/`
    // المسار الهدف (المجلد الحالي في ترمكس)
    const targetDir = process.cwd()

    // 1. التحقق من وجود المصدر
    if (!fs.existsSync(sourceDir)) {
        return m.reply(`*❌ لا يمكن العثور على المصدر في الذاكرة الخارجية:*\n${sourceDir}\n\n*تأكد من وجود المجلد بنفس اسم مجلد البوت.*`)
    }

    try {
        await m.react('⚙️')
        let log = `*╭───⊰ 🏗️ تـحـديـث الـنـظـام ⊱───╮*\n\n`
        
        // 2. وظيفة النسخ الذكي المستثني للملفات الحساسة
        const copyRecursiveSync = (src, dest) => {
            const exists = fs.existsSync(src)
            const stats = exists && fs.statSync(src)
            const isDirectory = exists && stats.isDirectory()

            // قائمة الاستثناءات (الملفات التي لا نريد لمسها لضمان بقاء البوت شغالاً)
            const excludes = ['node_modules', '.git', 'session', 'database.json', '.npm']

            if (isDirectory) {
                if (!fs.existsSync(dest)) fs.mkdirSync(dest)
                fs.readdirSync(src).forEach((childItemName) => {
                    if (!excludes.includes(childItemName)) {
                        copyRecursiveSync(path.join(src, childItemName), path.join(dest, childItemName))
                    }
                })
            } else {
                // لا ننسخ الملف إذا كان ضمن المستثنيات
                if (!excludes.some(ex => src.includes(ex))) {
                    fs.copyFileSync(src, dest)
                }
            }
        }

        // 3. بدء عملية التحديث الشامل
        copyRecursiveSync(sourceDir, targetDir)

        await m.react('✅')
        
        let successMsg = log + `
*✅ تـم تـحـديـث الـبـوت بـالـكـامـل*
*📂 الـمـجـلـد : ${botFolderName}*
*🔄 الـحـالـة : مـزامـنـة شـامـلـة نـاجـحـة*

*⚠️ سـيـتـم إعـادة تـشـغـيـل الـمـحـرك الآن...*
*╰──────────⊰ 𝕐𝕦تـا 𝔹𝕠ت ⊱──╯*`.trim()

        await m.reply(successMsg)
        
        // 4. إعادة التشغيل لتطبيق كافة التغييرات
        setTimeout(() => {
            process.exit()
        }, 2000)

    } catch (err) {
        console.error(err)
        m.reply(`*❌ خطأ فادح أثناء التحديث الكلي:* \n${err.message}`)
    }
}

handler.help = ['تحديث_كلي']
handler.command = /^(تحديث_كلي|update_all|تحديث_عام)$/i
handler.rowner = true // حصري للأدميرال معاذ

handler.tags = ['المطور']
export default handler