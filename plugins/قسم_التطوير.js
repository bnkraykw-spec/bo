import { promises } from 'fs';
import { join } from 'path';

let handler = async (m, { conn, usedPrefix, command }) => {
  let taguser = '@' + m.sender.split("@")[0];

  let pluginFolder = join(process.cwd(), 'plugins');
  let files = await promises.readdir(pluginFolder);
  
  // تصفية الملفات: الإبقاء على ملفات الكلمة الواحدة التي لا تحتوي على (_) أو (-)
  let jsFiles = files.filter(v => {
    if (!v.endsWith('.js')) return false;
    let fileNameWithoutExt = v.replace('.js', '');
    // التحقق من عدم وجود شرطة سفلية أو شرطة عادية
    return !fileNameWithoutExt.includes('_') && !fileNameWithoutExt.includes('-');
  });

  let localCommands = [];

  for (let file of jsFiles) {
    try {
      let filePath = join(pluginFolder, file);
      let content = await promises.readFile(filePath, 'utf8');

      // البحث عن سطر الأوامر بمرونة تامة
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

        // تصفية: أخذ أول أمر عربي فريد فقط من هذا الملف لمنع التكرار
        for (let cmd of extracted) {
          if (typeof cmd !== 'string') continue;

          // تنظيف الرموز البرمجية
          let cleanCmd = cmd.replace(/[\(\)\?\^\[\]\$\;\/]/g, '').split(',')[0].trim();

          // التحقق من أن الأمر يحتوي على حروف عربية فقط
          if (/[\u0600-\u06FF]/.test(cleanCmd)) {
            if (!localCommands.includes(cleanCmd) && cleanCmd.length > 0) {
              localCommands.push(cleanCmd);
              break; // ننتقل للملف التالي بمجرد العثور على أول أمر عربي فريد
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  // أوامر افتراضية كاحتياط
  if (localCommands.length === 0) {
    localCommands = ['تطوير', 'فحص', 'سرعة', 'الملف'];
  }

  let message = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔻𝕖𝕧 ℙ𝕒𝕟𝕖𝕝 〕─╼*
*│*
*│ 👤 الـمـسـتـخـدم : ${taguser}*
*│ ⚙️ الـقـسـم : أوامـر الـتـطـويـر*
*│*
*╰──────────────╼*

*╭──〔 ⚙️ قـائـمـة الأوامـر 〕──╼*\n`;

  localCommands.forEach((cmd, index) => {
    message += `*┃ ${index + 1}  ⩺ .${cmd}*\n`;
  });

  message += `*╰──────────────╼*

*💡 لـلـتـنـفـيذ : رد بـرقـم الأمـر*

*╭─〔 𝕐𝕦𝕥𝕒 𝔹𝕠ت 𝟚𝟘𝟚𝟞 〕─╼*`.trim();

  // تخزين أوامر التطوير في الـ conn لقراءتها عند الرد بالرقم
  conn.yutaDevSection = localCommands;

  await conn.sendMessage(m.chat, { react: { text: '⚙️', key: m.key } });
  await conn.reply(m.chat, message, m, { mentions: [m.sender] });
};

handler.before = async (m, { conn }) => {
    if (!m.quoted || !m.text || isNaN(m.text)) return;
    if (!m.quoted.text || !m.quoted.text.includes('𝕐𝕦𝕥𝕒 𝔻𝕖𝕧 ℙ𝕒𝕟𝕖𝕝')) return;

    const localCommands = conn.yutaDevSection || [];
    let index = parseInt(m.text) - 1;

    if (localCommands[index]) {
        let cmd = localCommands[index];
        await m.react('⚙️');
        let executionMsg = `.${cmd}`;
        return conn.sendMessage(m.chat, { text: executionMsg }, { quoted: m });
    }
};

handler.help = ['التطوير'];
handler.tags = ['dev'];
handler.command = /^(قسم_التطوير|التطوير|تطوير)$/i;

export default handler;