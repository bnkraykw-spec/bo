import { promises } from 'fs';
import { join } from 'path';

let handler = async (m, { conn, usedPrefix, command, isROwner, isOwner }) => {
  // التحقق من هوية المطور بأكثر من طريقة لضمان الاستجابة الكاملة
  let isDev = isROwner || isOwner || m.isDeveloper || m.sender.split('@')[0] === conn.user.jid.split('@')[0];
  if (!isDev) return; 

  let taguser = '@' + m.sender.split("@")[0];

  let pluginFolder = join(process.cwd(), 'plugins');
  let files = await promises.readdir(pluginFolder);
  let jsFiles = files.filter(v => v.endsWith('.js'));

  let localCommands = [];

  for (let file of jsFiles) {
    try {
      // التحقق من أن الملف يبدأ بـ "المطور_" أو "مطور_"
      if (file.startsWith('المطور_') || file.startsWith('مطور_')) {
        let filePath = join(pluginFolder, file);
        let content = await promises.readFile(filePath, 'utf8');

        // قراءة أوامر الملف بمرونة فائقة (يدعم handler.command أو handler['command'])
        let commandMatch = content.match(/(?:handler|andler)(?:\.command|\[['"`]command['"`]\])\s*=\s*(.+)/);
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

          // تصفية الأوامر واستخراج الكلمات العربية النظيفة فقط
          for (let cmd of extracted) {
            if (typeof cmd !== 'string') continue;

            let cleanCmd = cmd.replace(/[\(\)\?\^\[\]\$\;\/]/g, '').split(',')[0].trim();

            if (/[\u0600-\u06FF]/.test(cleanCmd)) {
              if (!localCommands.includes(cleanCmd) && cleanCmd.length > 0) {
                localCommands.push(cleanCmd);
                break; // ننتقل للملف التالي لمنع التكرار
              }
            }
          }
        }
      }
    } catch (e) {
      console.error(e);
    }
  }

  // أوامر مطور عربية افتراضية كاحتياط في حال لم يتم قراءة أي ملف
  if (localCommands.length === 0) {
    localCommands = [
      'بان', 'فك_البان', 'جلب_كود', 'إضافة_بريميام', 'حذف_بريميام', 'إيقاف_البوت', 'تحديث'
    ];
  }

  let message = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔻𝕖𝕧𝕖𝕝𝕠𝕡𝕖𝕣 ℙ𝕒𝕟𝕖𝕝 〕─╼*
*│*
*│ 👤 الـمـسـتـخـدم : ${taguser}*
*│ 💻 الـقـسـم : أوامـر الـمـطـور*
*│*
*╰──────────────╼*

*╭──〔 ⚙️ قـائـمـة الأوامـر 〕──╼*\n`;

  localCommands.forEach((cmd, index) => {
    message += `*┃ ${index + 1}  ⩺ .${cmd}*\n`;
  });

  message += `*╰──────────────╼*

*💡 لـلـتـنـفـيذ : رد بـرقـم الأمـر*

*╭─〔 𝕐𝕦𝕥𝕒 𝔹𝕠ت 𝟚𝟘𝟚𝟞 〕─╼*`.trim();

  // تخزين أوامر المطور في الـ conn لقراءتها عند الرد بالرقم
  conn.yutaDeveloper = localCommands;

  await conn.sendMessage(m.chat, { react: { text: '💻', key: m.key } });
  await conn.reply(m.chat, message, m, { mentions: [m.sender] });
};

// معالج الرد بالأرقام
handler.before = async (m, { conn, isROwner, isOwner }) => {
    let isDev = isROwner || isOwner || m.isDeveloper || m.sender.split('@')[0] === conn.user.jid.split('@')[0];
    if (!isDev) return; 
    
    if (!m.quoted || !m.text || isNaN(m.text)) return;
    if (!m.quoted.text || !m.quoted.text.includes('𝕐𝕦𝕥𝕒 𝔻𝕖𝕧𝕖𝕝𝕠𝕡𝕖𝕣 ℙ𝕒𝕟𝕖𝕝')) return;

    const localCommands = conn.yutaDeveloper || [];
    let index = parseInt(m.text) - 1;

    if (localCommands[index]) {
        let cmd = localCommands[index];
        await m.react('⚙️');
        let executionMsg = `.${cmd}`;
        return conn.sendMessage(m.chat, { text: executionMsg }, { quoted: m });
    }
};

handler.help = ['المطور'];
handler.tags = ['owner'];
handler.command = /^(قسم_المطور|المطور|مطور)$/i;

// تم ضبطه كـ false برمجياً ليتم الاعتماد على الفحص الداخلي لضمان الاستجابة التامة لك
handler.rowner = false; 

export default handler;