import fs from 'fs'
import path from 'path'

let handler = async (m, { conn }) => {
    m.reply('*⏳ جـاري فـحص الـملفات (تـجاهل الـملفات المـعطلة)...*')

    const pluginsDir = path.join(process.cwd(), 'plugins')
    let files = fs.readdirSync(pluginsDir).filter(file => file.endsWith('.js'))
    
    let corruptedFiles = []
    let validFilesCount = 0

    for (let file of files) {
        // تجاهل الملفات التي تبدأ بشرطة سفلية لأنها ملفات مساعدة وليست أوامر
        if (file.startsWith('_')) continue 
        
        validFilesCount++
        let filePath = path.join(pluginsDir, file)
        try {
            const code = fs.readFileSync(filePath, 'utf8')
            
            // 1. التحقق من وجود التصدير الأساسي (export default) بأي شكل
            if (!code.includes('export default')) {
                throw new Error('الملف لا يحتوي على تصدير (export default)')
            }

            // 2. التحقق من توازن الأقواس المتعرجة { }
            const openBraces = (code.match(/{/g) || []).length
            const closeBraces = (code.match(/}/g) || []).length
            if (openBraces !== closeBraces) {
                throw new Error(`خلل في الأقواس المتعرجة: ${openBraces} مفتوح مقابل ${closeBraces} مغلق`)
            }

            // 3. التحقق من توازن الأقواس الدائرية ( )
            const openParentheses = (code.match(/\(/g) || []).length
            const closeParentheses = (code.match(/\)/g) || []).length
            if (openParentheses !== closeParentheses) {
                throw new Error(`خلل في الأقواس الدائرية: ${openParentheses} مفتوح مقابل ${closeParentheses} مغلق`)
            }

        } catch (e) {
            corruptedFiles.push({
                file: file,
                error: e.message
            })
        }
    }

    if (corruptedFiles.length === 0) {
        return m.reply(`*✅ الـفـحص نـاجـح!* \nلقد تم فحص \`${validFilesCount}\` ملفاً نشطاً وجميعها سليمة برمجياً. \n\n*(تم تجاهل الملفات المساعدة التي تبدأ بـ _ )*`)
    }

    let report = `*⚠️ تـم الـعثور على مـشاكل في (${corruptedFiles.length}) مـلفات نـشطة:*\n\n`
    corruptedFiles.forEach((f, i) => {
        report += `*${i + 1}. الـملف:* \`${f.file}\`\n*❌ الـخطأ:* ${f.error}\n\n`
    })
    
    m.reply(report)
}

handler.help = ['فحص']
handler.command = /^(فحص|check)$/i
handler.rowner = true 

export default handler