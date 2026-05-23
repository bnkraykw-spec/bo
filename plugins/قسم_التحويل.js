import { promises } from 'fs';
import { join } from 'path';

let handler = async (m, { conn, usedPrefix, command }) => {
  let taguser = '@' + m.sender.split("@")[0];

  let pluginFolder = join(process.cwd(), 'plugins');
  let files = await promises.readdir(pluginFolder);
  let jsFiles = files.filter(v => v.endsWith('.js'));

  let localCommands = [];

  for (let file of jsFiles) {
    try {
      // التحقق من أن الملف يبدأ بـ "تحويل_" أو "تحميل_" أو "التحويل_" أو "التحميل_"
      if (file.startsWith('تحويل_') || file.startsWith('تحميل_') || file.startsWith('التحويل_') || file.startsWith('التحميل_')) {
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
      }
    } catch (e) {
      console.error(e);
    }
  }

  // أوامر تحويل وتحميل افتراضية كاحتياط في حال لم يقرأ شيئاً
  if (localCommands.length === 0) {
    localCommands = [
      'لصورة', 'لفيديو', 'لملصق', 'لصوت', 'تيكتوك', 'يوتيوب'
    ];
  }

  let message = `
*╭─〔 𝕐𝕦𝕥𝕒 ℂ𝕠𝕟𝕧𝕖𝕣𝕥 ℙ𝕒𝕟𝕖𝕝 〕─╼*
*│*
*│ 👤 الـمـسـتـخـدم : ${taguser}*
*│ 🔄 الـقـسـم : الـتـحـويـل والـتـحـمـيـل*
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
  conn.yutaConvert = localCommands;

  await conn.sendMessage(m.chat, { react: { text: '🔄', key: m.key } });
  await conn.reply(m.chat, message, m, { mentions: [m.sender] });
};

handler.before = async (m, { conn }) => {
    if (!m.quoted || !m.text || isNaN(m.text)) return;
    if (!m.quoted.text || !m.quoted.text.includes('𝕐𝕦𝕥𝕒 ℂ𝕠𝕟𝕧𝕖𝕣𝕥 ℙ𝕒𝕟𝕖𝕝')) return;

    const localCommands = conn.yutaConvert || [];
    let index = parseInt(m.text) - 1;

    if (localCommands[index]) {
        let cmd = localCommands[index];
        await m.react('⚙️');
        let executionMsg = `.${cmd}`;
        return conn.sendMessage(m.chat, { text: executionMsg }, { quoted: m });
    }
};

handler.help = ['التحويل'];
handler.tags = ['downloader'];
handler.command = /^(قسم_التحويل|التحويل|تحويل|التحميل|تحميل)$/i;

export default handler;