import { promises } from 'fs';
import { join } from 'path';

let handler = async (m, { conn, usedPrefix }) => {
    await m.react('📂');

    let pluginFolder = join(process.cwd(), 'plugins');
    let files = await promises.readdir(pluginFolder);
    let jsFiles = files.filter(v => v.endsWith('.js'));

    // كائن (Object) لتجميع الملفات حسب التاج
    let categorized = {};

    for (let file of jsFiles) {
        try {
            let filePath = join(pluginFolder, file);
            let content = await promises.readFile(filePath, 'utf8');

            // 1. استخراج التاج من الملف
            let tagMatch = content.match(/handler\.tags\s*=\s*\[\s*['"`](.*?)['"`]\s*\]/);
            let tag = tagMatch ? tagMatch[1] : 'عام / غير مصنف';

            // 2. استخراج الأوامر (مفاتيح التشغيل)
            let commandMatch = content.match(/handler\.command\s*=\s*(.+)/);
            let commands = [];

            if (commandMatch) {
                let cmdValue = commandMatch[1].trim();

                // إذا كان الأمر عبارة عن Regular Expression (Regex)
                if (cmdValue.startsWith('/') && cmdValue.includes('/')) {
                    let regexStr = cmdValue.match(/^\/\^(.*?)\$\//);
                    if (regexStr) {
                        // تقسيم الأوامر التي تفصل بينها العلامة |
                        commands = regexStr[1].split('|').map(c => c.trim());
                    } else {
                        commands = [file.replace('.js', '')];
                    }
                } 
                // إذا كان الأمر مصفوفة من النصوص (Array)
                else if (cmdValue.startsWith('[') && cmdValue.endsWith(']')) {
                    try {
                        commands = eval(cmdValue);
                    } catch (e) {
                        commands = [file.replace('.js', '')];
                    }
                } 
                // إذا كان الأمر نصاً واحداً
                else {
                    commands = [cmdValue.replace(/['"`]/g, '')];
                }
            } else {
                // إذا لم يتم العثور على handler.command، نستخدم اسم الملف كأمر افتراضي
                commands = [file.replace('.js', '')];
            }

            // تنظيف الفراغات وترشيح الكلمات العربية أو الصالحة فقط
            commands = commands.filter(cmd => cmd.length > 0);

            // تجميع البيانات في الكائن حسب التاج
            if (!categorized[tag]) {
                categorized[tag] = [];
            }

            categorized[tag].push({
                fileName: file,
                commands: commands
            });

        } catch (error) {
            console.error(`خطأ في قراءة الملف ${file}:`, error);
        }
    }

    // 3. بناء نص المنيو بشكل مرتب وواضح
    let menuText = `*┃ 📂┊❝ قـائـمـة أوامـر غـوجـو ❞┊📂┃*\n\n`;
    menuText += `*⎔ ───━ •﹝💎﹞• ━─── ⎔*\n`;
    menuText += `*│ 📁 الـمـسار: /plugins*\n`;
    menuText += `*│ 📄 إجمالي الملفات المصنفة: ${jsFiles.length}*\n`;
    menuText += `*⎔ ───━ •﹝💎﹞• ━─── ⎔*\n\n`;

    // ترتيب الأقسام أبجدياً
    let sortedTags = Object.keys(categorized).sort();

    for (let tag of sortedTags) {
        menuText += `*═━━┈┈ •﹝ *${tag.toUpperCase()}* ﹞• ┈┈━━═*\n`;
        
        categorized[tag].forEach((item, index) => {
            // جلب مفاتيح التشغيل مفصولة بفاصلة
            let cmdList = item.commands.map(cmd => `${usedPrefix}${cmd}`).join(', ');
            
            menuText += `*${index + 1} -* _${item.fileName}_\n`;
            menuText += `> *الأوامر:* ${cmdList}\n`;
        });
        
        menuText += `\n`;
    }

    menuText += `*⎔ ───━ •﹝💎﹞• ━─── ⎔*\n`;
    menuText += `*💡 استخدم (جلب-ملف [الاسم]) لرؤية الكود.*`;

    // إرسال النتيجة للمستخدم
    await conn.sendMessage(m.chat, {
        text: menuText.trim(),
        mentions: [m.sender]
    }, { quoted: m });
};

// تشغيل الأمر بكلمة "منيو" أو "الاوامر" المحدثة
handler.command = /^(المنيو_الجديد|المنيو_بالتاجات|منيو_التاجات)$/i;

export default handler;