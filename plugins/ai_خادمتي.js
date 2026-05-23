import fs from 'fs';
import path from 'path';

let handler = async (m, { conn, text, usedPrefix, command }) => {
    // التحقق من المطور (معاذ)
    const isOwner = m.fromMe || global.owner.some(owner => owner[0] === m.sender.split('@')[0]);
    if (!isOwner) return m.reply('❌ هذا الأمر لمطوري "معاذ" فقط.');

    if (!text) throw `*أهلاً مطوري.. كيف أخدمك؟*\n*مثال:* ${usedPrefix + command} كيف أحمل فيديو؟`;

    const pluginsPath = path.join(process.cwd(), 'plugins');

    try {
        const files = fs.readdirSync(pluginsPath).filter(file => file.endsWith('.js'));
        let suggestedCommands = [];

        for (const file of files) {
            const filePath = path.join(pluginsPath, file);
            const content = fs.readFileSync(filePath, 'utf8');

            // استخراج مفاتيح التشغيل (Command) من داخل الكود
            // يبحث عن regex الأوامر أو handler.command
            const commandMatch = content.match(/handler\.command\s*=\s*\/([^/]+)\/i?/);
            const helpMatch = content.match(/handler\.help\s*=\s*\[([^\]]+)\]/);

            const commands = commandMatch ? commandMatch[1].split('|') : [];
            const helpTags = helpMatch ? helpMatch[1].replace(/['"]/g, '').split(',') : [];

            // البحث عن علاقة بين سؤالك ومحتوى الملف (الاسم، المساعدة، أو الأوامر)
            const searchTerms = [file, ...commands, ...helpTags].join(' ').toLowerCase();
            
            if (text.split(' ').some(word => searchTerms.includes(word.toLowerCase()))) {
                if (commands.length > 0) {
                    suggestedCommands.push({
                        cmd: commands[0].replace('^', '').replace('$', ''),
                        file: file
                    });
                }
            }
        }

        if (suggestedCommands.length > 0) {
            let replyText = `*أهلاً مطوري..* 🫡\n\nلقد فحصت لك ملفات الـ plugins، وإليك ما وجدته:\n`;
            suggestedCommands.forEach((res, i) => {
                replyText += `\n*${i + 1} - للأمر الذي طلبته استخدم:* [ ${usedPrefix + res.cmd} ]`;
                replyText += `\n*← اسم الملف:* ${res.file}\n`;
            });
            await m.reply(replyText.trim());
        } else {
            await m.reply(`*أهلاً مطوري..* 🫡\n\nلقد فحصت كل البلجنات ولم أجد أمراً مباشراً لـ "${text}".\nجرب كلمات مفتاحية أخرى.`);
        }

    } catch (e) {
        console.error(e);
        m.reply('❌ فشلت في قراءة قاعدة بيانات الملفات.');
    }
};

handler.help = ['خادمتي'];
handler.command = /^(خادمتي|خادمتى)$/i;

handler.tags = ['الذكاء الاصطناعي']
export default handler;
