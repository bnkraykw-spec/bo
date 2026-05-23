import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';

let handler = async (m, { conn, usedPrefix, command }) => {
    // 1. التحقق من أن المستخدم هو المطور (Owner) لحماية البوت
    // لأن هذا الأمر حساس جداً ويمسح ملفات من السيرفر/Termux
    if (!global.db.data.users[m.sender].rowner && !m.fromMe) {
        return m.reply('*⚠️ هذا الأمر خاص بمطور البوت فقط!*');
    }

    await m.react('⌛');

    // 2. تحديد المسار المطلوب حذفه بالكامل
    const targetPath = '/data/data/com.termux/files/home/bo/JadiBots/*';

    // 3. رسالة تأكيد البدء
    await m.reply('⏳ *جاري إيقاف جميع البوتات الفرعية ومسح ملفات الجلسات تماماً...*');

    // 4. تنفيذ أمر الحذف عبر النظام
    exec(`rm -rf ${targetPath}`, async (err, stdout, stderr) => {
        if (err) {
            console.error(err);
            await m.react('❌');
            return m.reply(`*❌ حدث خطأ أثناء محاولة الحذف:*\n\`\`\`${err.message}\`\`\``);
        }

        // 5. مسح مصفوفة البوتات الفرعية النشطة في ذاكرة البوت الأساسي
        if (global.conns) {
            global.conns.forEach(c => {
                try { c.ws.close(); } catch (e) {}
            });
            global.conns = [];
        }

        await m.react('✅');
        
        let responseMessage = `
*╭━━━─━─≪ 🗑️ ≫─━─━━━╮*
  *تـم الـتـصـفـيـر بـنـجـاح*
*╰━━━─━─≪ 🗑️ ≫─━─━━━╯*

*🧹 تم مسح جميع ملفات الجلسات من المسار:*
> \`JadiBots/*\`

*💡 النتيجة:* تم إيقاف جميع البوتات الفرعية المرتبطة وحذف بياناتها بالكامل. يمكن للمستخدمين الآن إنشاء بوتات فرعية جديدة من الصفر.

*╭━━━─━─≪ ✦ ≫─━─━━━╮*
  *R A I K O  S Y N D I C A T E*
*╰━━━─━─≪ ✦ ≫─━─━━━╯*
        `.trim();

        await conn.sendMessage(m.chat, { text: responseMessage }, { quoted: m });
    });
};

handler.help = ['تصفير_الفرعي'];
handler.tags = ['owner'];
handler.command = /^(تصفير_الفرعي|مسح_الفرعي|تصفير_جاديبوت|مسح_جلسات)$/i;
handler.rowner = true; // تفعيل حماية المطور فقط

export default handler;