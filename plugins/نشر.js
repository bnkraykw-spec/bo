let handler = async (m, { conn, text, usedPrefix, command }) => {
    // 1. التحقق من كتابة الرقم والكلمة (النص)
    // الصيغة المطلوبة: .نشر الرقم | الكلمة
    let usage = `*⚠️ الاستخدام الخاطئ للأمر.*\n\n*📌 الصيغة الصحيحة:* \n${usedPrefix + command} رقم_البوت | الكلمة_أو_الوصف\n\n*⌨️ مثال:* \n${usedPrefix + command} 201205083639 | انضموا لجروبنا الرسمي`;
    
    if (!text || !text.includes('|')) throw usage;

    let [target, ...msg] = text.split('|');
    let targetNumber = target.trim().replace(/[^0-9]/g, '');
    let customWord = msg.join('|').trim();

    if (!targetNumber || !customWord) throw usage;

    // 2. فحص مصفوفة البوتات الفرعية النشطة في الذاكرة
    if (!global.conns) global.conns = [];
    let subBot = global.conns.find(c => c.user && c.user.jid.startsWith(targetNumber));

    if (!subBot) throw `*❌ هذا البوت الفرعي ليس نشطاً حالياً أو غير متصل.*`;

    await m.react('⌛');

    try {
        // 3. جلب المجموعات التي يشارك فيها البوت الفرعي
        let groups = await subBot.groupFetchAllParticipating().catch(() => ({}));
        let groupsArray = Object.values(groups);
        
        if (groupsArray.length === 0) throw `*⚠️ هذا البوت الفرعي لا يشارك في أي مجموعة حالياً.*`;

        let linksList = `*📢『 نـشـر روابـط الـمـجـمـوعـات 』*\n\n`;
        linksList += `*💡 الـوصـف:* ${customWord}\n\n`;
        linksList += `*───────≪ 🌨️ ≫───────*\n\n`;

        let hasLinks = false;

        for (let g of groupsArray) {
            // جلب رابط الجروب تلقائياً إذا كان البوت مشرفاً هناك
            let botInGroup = g.participants.find(p => subBot.decodeJid(p.id) === subBot.user.jid);
            if (botInGroup && (botInGroup.admin === 'admin' || botInGroup.admin === 'superadmin')) {
                try {
                    let code = await subBot.groupInviteCode(g.id);
                    let inviteLink = `https://chat.whatsapp.com/${code}`;
                    
                    linksList += `*📌 جروب:* ${g.subject}\n`;
                    linksList += `*🔗 الرابط:* ${inviteLink}\n\n`;
                    hasLinks = true;
                } catch {}
            }
        }

        if (!hasLinks) throw `*❌ لم يتمكن البوت الفرعي من جلب أي روابط. تأكد أنه مشرف (Admin) في المجموعات ليتمكن من سحب الروابط.*`;

        linksList += `*───────≪ ✦ ≫───────*\n`;
        linksList += `*> ⏤͟͞ू⃪ R A I K O  S Y N D I C A T E*`;

        await m.react('✅');

        // 4. إرسال القائمة النهائية للمجموعات والروابط
        await conn.sendMessage(m.chat, {
            text: linksList,
            contextInfo: {
                mentionedJid: [targetNumber + '@s.whatsapp.net'],
                externalAdReply: {
                    title: 'تـم جـلـب الـروابـط بـنـجـاح ✅',
                    body: customWord,
                    thumbnailUrl: "https://files.catbox.moe/rux9pa.jpg",
                    sourceUrl: "https://chat.whatsapp.com"
                }
            }
        }, { quoted: m });

    } catch (e) {
        console.error(e);
        await m.react('❌');
        m.reply(typeof e === 'string' ? e : '*❌ حدث خطأ أثناء جلب الروابط ونشرها.*');
    }
};

handler.help = ['نشر_الفرعي'];
handler.tags = ['owner', 'tools'];
handler.command = /^(نشر_الفرعي|نشر|انشر)$/i;

export default handler;