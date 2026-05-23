import { promises } from 'fs';
import { join } from 'path';

let handler = async (m, { conn, usedPrefix, command }) => {
  let taguser = '@' + m.sender.split("@")[0];

  // 1. قراءة مجلد البلجنات تلقائياً لاستخراج أوامر الأدوات
  let pluginFolder = join(process.cwd(), 'plugins');
  let files = await promises.readdir(pluginFolder);
  let jsFiles = files.filter(v => v.endsWith('.js'));

  let localCommands = [];

  for (let file of jsFiles) {
    try {
      // جلب ملفات الأدوات فقط بناءً على الاسم
      if (file.startsWith('ادوات_') || file.startsWith('ادوات-') || file === 'لصوره.js' || file === 'لفيديو.js' || file === 'لباركود.js') {
        let filePath = join(pluginFolder, file);
        let content = await promises.readFile(filePath, 'utf8');

        // استخراج سطر الأوامر بمرونة تامة
        let commandMatch = content.match(/(?:handler|andler)\.command\s*=\s*(.+)/);
        if (commandMatch) {
          let cmdValue = commandMatch[1].trim();
          let extracted = [];

          // إذا كان RegExp
          if (cmdValue.startsWith('/') && cmdValue.includes('/')) {
            let regexStr = cmdValue.match(/^\/\^(.*?)\$\//);
            if (regexStr) {
              extracted = regexStr[1].split('|').map(c => c.replace(/\\/g, '').trim());
            }
          } 
          // إذا كان مصفوفة Array
          else if (cmdValue.startsWith('[') && cmdValue.endsWith(']')) {
            try {
              extracted = eval(cmdValue);
            } catch (e) {}
          } 
          // إذا كان نصاً عادياً
          else {
            extracted = [cmdValue.replace(/['"`]/g, '')];
          }

          // تصفية: أخذ أول أمر عربي فقط من الملف لمنع التكرار
          for (let cmd of extracted) {
            if (typeof cmd !== 'string') continue;

            // تنظيف الرموز البرمجية وبقايا الـ RegExp
            let cleanCmd = cmd.replace(/[\(\)\?\^\[\]\$\;\/]/g, '').split(',')[0].trim();

            // التحقق من أن الأمر يحتوي على حروف عربية فقط
            if (/[\u0600-\u06FF]/.test(cleanCmd)) {
              if (!localCommands.includes(cleanCmd) && cleanCmd.length > 0) {
                localCommands.push(cleanCmd);
                break; // نكتفي بأول أمر عربي فريد في الملف
              }
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  // أوامر عربية افتراضية كاحتياط في حال لم يقرأ شيئاً
  if (localCommands.length === 0) {
    localCommands = [
      'ترجم', 'مخفي', 'بحث-رقم', 'بحث-رساله', 'بروفايل',
      'لباركود', 'تخيل', 'تسجيل', 'خزنتي', 'ارفع', 
      'انشاء_خزنه', 'جرب', 'لملصق', 'لصوره', 'لصوت', 'لفيديو', 'لمجسم'
    ];
  }

  // 2. بناء رسالة المنيو تلقائياً بناءً على الأوامر المستخرجة
  let message = `
*╭─〔 𝕐𝕦𝕥𝕒 𝕋𝕠𝕠𝕝𝕤 ℙ𝕒𝕟𝕖𝕝 〕─╼*
*│*
*│ 👤 الـمـسـتـخـدم : ${taguser}*
*│ 🛠️ الـقـسـم : الأدوات والـتـحـويـل*
*│*
*╰──────────────╼*

*╭──〔 ⚙️ قـائـمـة الأوامـر 〕──╼*\n`;

  localCommands.forEach((cmd, index) => {
    message += `*┃ ${index + 1}  ⩺ .${cmd}*\n`;
  });

  message += `*╰──────────────╼*

*💡 لـلـتـنـفـيذ : رد بـرقـم الأمـر*

*╭─〔 𝕐𝕦𝕥𝕒 𝔹𝕠ت 𝟚𝟘𝟚𝟞 〕─╼*`.trim();

  // تخزين الأوامر في الـ conn لقراءتها عند الرد بالرقم
  conn.yutaTools = localCommands;

  await conn.sendMessage(m.chat, { react: { text: '🛠️', key: m.key } });
  await conn.reply(m.chat, message, m, { mentions: [m.sender] });
};

// 3. نظام تشغيل الأوامر بالرد بالرقم
handler.before = async (m, { conn }) => {
    if (!m.quoted || !m.text || isNaN(m.text)) return;
    if (!m.quoted.text || !m.quoted.text.includes('𝕐𝕦𝕥𝕒 𝕋𝕠𝕠𝕝𝕤 ℙ𝕒𝕟𝕖𝕝')) return;

    const localCommands = conn.yutaTools || [];
    let index = parseInt(m.text) - 1;

    if (localCommands[index]) {
        let cmd = localCommands[index];
        await m.react('⚙️');
        let executionMsg = `.${cmd}`;
        return conn.sendMessage(m.chat, { text: executionMsg }, { quoted: m });
    }
};

handler.help = ['قسم_الادوات'];
handler.tags = ['tools'];
handler.command = /^(قسم_الادوات|الادوات|الأدوات)$/i;

export default handler;