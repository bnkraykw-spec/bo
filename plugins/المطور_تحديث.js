import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, args, usedPrefix, command }) => {
    // جلب اسم مجلد البوت الحالي (مثل bo)
    const botFolderName = path.basename(process.cwd()) 
    
    // --- ضبط المسار المعتمد للأدميرال معاذ ---
    // المسار المعتاد في أندرويد للوصول لملفات التحميل عبر ترمكس
    const externalPath = `/storage/emulated/0/Download/${botFolderName}/`
    
    if (!args[0]) {
        return m.reply(`*⚠️ سيدي الأدميرال، حدد المجلد المراد تحديثه*\nمثال: *${usedPrefix + command} plugins*`)
    }

    const sourceDir = path.join(externalPath, args[0])
    const targetDir = path.join(process.cwd(), args[0])

    // فحص وجود المصدر في الذاكرة الخارجية
    if (!fs.existsSync(sourceDir)) {
        return m.reply(`*❌ المصدر غير موجود في:* \n${sourceDir}\n\n*💡 تأكد من:* \n1. وضع ملفاتك في مجلد: Download/${botFolderName}\n2. إعطاء ترمكس صلاحية الوصول للذاكرة (termux-setup-storage)`)
    }

    try {
        await m.react('🔄')
        
        // 1. مسح المجلد القديم من ترمكس بالكامل (تنظيف شامل)
        if (fs.existsSync(targetDir)) {
            fs.rmSync(targetDir, { recursive: true, force: true })
        }

        // 2. إعادة إنشاء المجلد فارغاً
        fs.mkdirSync(targetDir, { recursive: true })

        // 3. وظيفة النسخ العميقة (Recursive Copy)
        const copyFolder = (src, dest) => {
            let items = fs.readdirSync(src)
            items.forEach((item) => {
                let srcPath = path.join(src, item)
                let destPath = path.join(dest, item)
                if (fs.statSync(srcPath).isDirectory()) {
                    if (!fs.existsSync(destPath)) fs.mkdirSync(destPath, { recursive: true })
                    copyFolder(srcPath, destPath)
                } else {
                    fs.copyFileSync(srcPath, destPath)
                }
            })
        }

        // 4. بدء عملية النقل والترقية
        copyFolder(sourceDir, targetDir)

        await m.react('✅')
        
        let successMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝕌𝕡𝕕𝕒𝕥𝕖 𝕊𝕪𝕤𝕥𝕖𝕞 〕─╼*
*│*
*│ ✅ تـم الـتـحـديـث الـجـذري بـنـجـاح*
*│ 📂 الـمـجـلـد : [ ${args[0]} ]*
*│ 🛠️ الـمـصـدر : Download/${botFolderName}/${args[0]}*
*│*
*╰──────────────╼*
*⚠️ سـيـتـم إعـادة الـتـشـغـيـل الآن...*`.trim()

        await m.reply(successMsg)
        
        // إعادة تشغيل النظام لتطبيق التغييرات الجديدة
        setTimeout(() => {
            process.exit()
        }, 2000)

    } catch (err) {
        console.error(err)
        m.reply(`*❌ خطأ فادح أثناء التحديث:* ${err.message}`)
    }
}

handler.help = ['تحديث']
handler.command = /^(تحديث|update|تثبيت_نظيف)$/i
handler.rowner = true 

handler.tags = ['المطور']
export default handler