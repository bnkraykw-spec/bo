import fs from 'fs'
import path from 'path'

let handler = async (m, { conn, text, args, usedPrefix, command }) => {
    if (m.isGroup) {
        return m.reply(`*⚠️ الخزنة تعمل في الخاص فقط.*\n*اذهب هنا:* @${conn.user.jid.split('@')[0]}`)
    }

    // --- ضبط المسار الموحد للأدميرال ---
    // سيتم إنشاء مجلد "خزنه" داخل مجلد البوت الرئيسي لسهولة الوصول
    const baseVaultPath = path.join(process.cwd(), 'خزنه')
    const userDir = path.join(baseVaultPath, m.sender.split('@')[0])
    const profilePath = path.join(userDir, 'profile.json')

    // التأكد من وجود المجلد الرئيسي
    if (!fs.existsSync(baseVaultPath)) fs.mkdirSync(baseVaultPath, { recursive: true })

    // --- أمر التسجيل ---
    if (command === 'انشاء_خزنه' || command === 'تسجيل') {
        if (fs.existsSync(profilePath)) return m.reply('*⚠️ لديك خزنة بالفعل!*')
        let pin = args[0]
        if (!pin || pin.length !== 4 || isNaN(pin)) return m.reply(`*📍 يرجى تعيين رمز سري من 4 أرقام.*\nمثال: *${usedPrefix + command} 1234*`)

        // التحقق من عدم تكرار الرمز (اختياري للأمان)
        let allFolders = fs.existsSync(baseVaultPath) ? fs.readdirSync(baseVaultPath) : []
        for (let folder of allFolders) {
            let p = path.join(baseVaultPath, folder, 'profile.json')
            if (fs.existsSync(p)) {
                try {
                    if (JSON.parse(fs.readFileSync(p)).pin === pin) return m.reply('*❌ هذا الرمز مستخدم، اختر غيره.*')
                } catch (e) {}
            }
        }

        if (!fs.existsSync(userDir)) fs.mkdirSync(userDir, { recursive: true })

        let pp
        try { pp = await conn.profilePictureUrl(m.sender, 'image') } catch { pp = 'لا توجد صورة بروفايل' }

        let userData = {
            name: m.pushName || 'مستخدم',
            id: m.sender,
            pin: pin,
            profileImage: pp,
            date: new Date().toLocaleString()
        }

        fs.writeFileSync(profilePath, JSON.stringify(userData, null, 2))
        return m.reply(`*✅ تم إنشاء خزنتك بنجاح!*\n*🔐 الرمز:* ${pin}\n*📂 المسار:* \`\`\`/خزنه/${m.sender.split('@')[0]}\`\`\``)
    }

    if (!fs.existsSync(profilePath)) return m.reply(`*⚠️ سجل أولاً:* ${usedPrefix}تسجيل [رمز]`)
    let myData = JSON.parse(fs.readFileSync(profilePath))

    // --- أمر الرفع ---
    if (command === 'ارفع') {
        if (!text) return m.reply(`*⚠️ اكتب اسماً للملف:* ${usedPrefix + command} اسم_الملف`)
        let q = m.quoted ? m.quoted : m
        let mime = (q.msg || q).mimetype || ''
        let buffer, extension

        try {
            await m.react('⏳')
            if (mime) {
                buffer = await q.download()
                extension = mime.split('/')[1].split(';')[0]
            } else {
                buffer = Buffer.from(m.quoted ? m.quoted.text : text)
                extension = 'txt'
            }

            if ((buffer.length / (1024 * 1024)) > 10) return m.reply('*❌ الحد الأقصى 10 ميجا.*')

            let finalFileName = `${text}.${extension}`
            let filePath = path.join(userDir, finalFileName)
            fs.writeFileSync(filePath, buffer)
            await m.react('✅')
            m.reply(`*✅ تم الحفظ في خزنتك باسم:* ${finalFileName}`)
        } catch (e) {
            m.reply('*❌ فشل الحفظ.. تأكد من صلاحيات التخزين.*')
        }
    }

    // --- أمر خزنتي ---
    if (command === 'خزنتي') {
        if (!args[0]) return m.reply(`*🔐 أدخل رمزك السري:* ${usedPrefix + command} [الرمز]`)
        if (args[0] !== myData.pin) return m.reply('*❌ الرمز السري خاطئ!*')

        let files = fs.readdirSync(userDir).filter(f => f !== 'profile.json')
        
        let list = `*┏━━〔 🔒 خـزْنـَتُـكَ الـرَّقـْمـِيَّـة 〕━━┓*\n\n`
        list += `*👤 المستعمل:* ${myData.name}\n`
        list += `*📂 عدد الملفات:* [ ${files.length} ]\n\n`
        list += `*📜 قائمة الملفات:*\n`
        list += `*──────────────────*\n`
        
        if (files.length === 0) list += `*فارغة حالياً 🏜️*`
        else files.forEach((f, i) => list += `*${i + 1} ┋* ${f}\n`)
        
        list += `\n*📥 للتحميل:* رد برقم الملف على هذه الرسالة\n`
        list += `*┗━━━━━━━━━━━━━━━━━━┛*`
        
        conn.vaultList = conn.vaultList || {}
        conn.vaultList[m.sender] = files
        m.reply(list)
    }
}

handler.before = async (m, { conn }) => {
    if (m.isGroup || !m.quoted || !m.text || isNaN(m.text) || !conn.vaultList || !conn.vaultList[m.sender]) return
    if (!m.quoted.text.includes('🔒 خـزْنـَتُـكَ الـرَّقـْمـِيَّـة')) return

    let files = conn.vaultList[m.sender]
    let index = parseInt(m.text) - 1
    if (!files[index]) return

    let fileName = files[index]
    // استخدام المسار النسبي لضمان التوافق
    let filePath = path.join(process.cwd(), 'خزنه', m.sender.split('@')[0], fileName)
    
    if (!fs.existsSync(filePath)) return m.reply('*❌ تعذر العثور على الملف في الذاكرة.*')

    await m.react('📤')

    try {
        if (fileName.endsWith('.jpg') || fileName.endsWith('.jpeg') || fileName.endsWith('.png')) {
            await conn.sendMessage(m.chat, { image: { url: filePath }, caption: `*تفضل صورتك يا أدميرال 🖼️*` }, { quoted: m })
        } else if (fileName.endsWith('.txt')) {
            let content = fs.readFileSync(filePath, 'utf-8')
            await m.reply(`*📄 محتوى الملف:* \n\n${content}`)
        } else {
            await conn.sendFile(m.chat, filePath, fileName, `*تفضل الملف المطلوب 📦*`, m)
        }
    } catch (e) {
        m.reply('*❌ فشل إرسال الملف.*')
    }
}

handler.help = ['ارفع', 'خزنتي']
handler.command = /^(انشاء_خزنه|تسجيل|ارفع|خزنتي)$/i

handler.tags = ['الأدوات']
export default handler
