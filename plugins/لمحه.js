let handler = async (m, { conn, text, usedPrefix, command }) => {
    // 1. التحقق من إدخال رقم البوت الفرعي
    if (!text) throw `*⚠️ المرجو إدخال رقم البوت الفرعي.*\n\n*مثال:* \n${usedPrefix + command} 201205083639`;

    let targetNumber = text.trim().replace(/[^0-9]/g, '');

    // 2. فحص مصفوفة البوتات الفرعية النشطة في الذاكرة
    if (!global.conns) global.conns = [];
    
    // البحث عن البوت المطلوب داخل المصفوفة
    let subBot = global.conns.find(c => c.user && c.user.jid.startsWith(targetNumber));

    if (!subBot) throw `*❌ هذا البوت الفرعي ليس نشطاً حالياً أو غير متصل.*`;

    await m.react('⌛');

    try {
        // 3. جلب جميع المجموعات التي يشارك فيها البوت الفرعي
        let groups = await subBot.groupFetchAllParticipating().catch(() => ({}));
        let groupsArray = Object.values(groups);
        
        let groupsList = `*🏢 الـمـجـمـوعـات الـمـشـتـرك فـيـهـا (${groupsArray.length}):*\n\n`;
        let allMentions = [];

        if (groupsArray.length > 0) {
            for (let [index, g] of groupsArray.entries()) {
                let inviteLink = 'تعذر الجلب أو البوت ليس مشرف';
                
                // جلب رابط الجروب تلقائياً إذا كان البوت مشرفاً هناك
                let botInGroup = g.participants.find(p => subBot.decodeJid(p.id) === subBot.user.jid);
                if (botInGroup && (botInGroup.admin === 'admin' || botInGroup.admin === 'superadmin')) {
                    try {
                        let code = await subBot.groupInviteCode(g.id);
                        inviteLink = `https://chat.whatsapp.com/${code}`;
                    } catch {}
                }

                let creator = g.owner || g.subjectOwner || 'غير معروف';
                if (creator !== 'غير معروف') allMentions.push(creator);

                groupsList += `*${index + 1}. الـجروب:* ${g.subject}\n`;
                groupsList += `> *الايدي:* \`${g.id}\`\n`;
                groupsList += `> *المؤسس:* @${creator.split('@')[0]}\n`;
                groupsList += `> *الرابط:* ${inviteLink}\n\n`;
            }
        } else {
            groupsList += `> *⚠️ هذا البوت الفرعي لا يشارك في أي مجموعة حالياً.*\n`;
        }

        // رسالة العرض النهائية
        let finalMessage = `
*╭━━━─━─≪ 🌨️ ≫─━─━━━╮*
  *لـمـحـة الـمـجـمـوعـات*
*╰━━━─━─≪ 🌨️ ≫─━─━━━╯*

*🤖 الـبـوت:* @${targetNumber}

${groupsList}
*╭━━━─━─≪ ✦ ≫─━─━━━╮*
  *R A I K O  S Y N D I C A T E*
*╰━━━─━─≪ ✦ ≫─━─━━━╯*
        `.trim();

        await m.react('📊');

        // إرسال الرسالة مع عمل منشن للمؤسسين
        await conn.sendMessage(m.chat, {
            text: finalMessage,
            mentions: [targetNumber + '@s.whatsapp.net', ...allMentions]
        }, { quoted: m });

    } catch (e) {
        console.error(e);
        await m.react('❌');
        m.reply('*❌ حدث خطأ أثناء سحب بيانات المجموعات من البوت الفرعي.*');
    }
};

handler.help = ['لمحه_جروبات'];
handler.tags = ['owner', 'tools'];
handler.command = /^(لمحه_جروبات|لمحة_جروبات|لمحة-جروبات|جروبات_الفرعي)$/i;

export default handler;