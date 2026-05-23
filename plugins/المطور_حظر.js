let handler = async (m, { conn, usedPrefix, command, text }) => {
    let who;
    if (m.isGroup) who = m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : false;
    else who = m.chat;

    // جلب منشن الأدميرال معاذ (المطور)
    let adminTag = '@' + m.sender.split("@")[0];

    if (!who) return m.reply(`*⚠️ سيدي الأدميرال، قم بعمل منشن أو رد على رسالة الشخص لحظر استخدام البوت*`);

    let user = global.db.data.users[who];
    let taguser = '@' + who.split("@")[0];

    if (command == 'حظر') {
        if (user.banned) return m.reply(`*👤 هذا الشخص [ ${taguser} ] محظور بالفعل من استخدام النظام.*`, null, { mentions: [who] });
        
        user.banned = true;
        await conn.sendMessage(m.chat, { react: { text: '🚫', key: m.key } });
        
        let banMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔹𝕒𝕟 𝕊𝕪𝕤𝕥𝕖𝕞 〕─╼*
*│*
*│ 👤 الـمـسـتـهدف : ${taguser}*
*│ 🚫 الـحـالـة : تـم الـحـظـر مـن الـبـوت*
*│ 👑 بـواسـطـة : ${adminTag}*
*│*
*╰──────────────╼*
*⚠️ لـن يـسـتـجـيـب الـبـوت لـأي أمـر مـن هـذا الـمـسـتـخـدم بـعـد الآن.*`.trim();

        await conn.reply(m.chat, banMsg, m, { mentions: [who, m.sender] });
    }

    if (command == 'فك_حظر') {
        if (!user.banned) return m.reply(`*👤 هذا الشخص [ ${taguser} ] غير محظور في النظام.*`, null, { mentions: [who] });
        
        user.banned = false;
        await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
        
        let unbanMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝕌𝕟𝕓𝕒𝕟 𝕊𝕪𝕤𝕥𝕖𝕞 〕─╼*
*│*
*│ 👤 الـمـسـتـهدف : ${taguser}*
*│ ✅ الـحـالـة : تـم فـك الـحـظـر*
*│ 👑 بـواسـطـة : ${adminTag}*
*│*
*╰──────────────╼*`.trim();

        await conn.reply(m.chat, unbanMsg, m, { mentions: [who, m.sender] });
    }
}

handler.help = ['حظر', 'فك_حظر']
handler.command = /^(حظر|فك_حظر)$/i
handler.rowner = true // حصري للأدميرال معاذ فقط

handler.tags = ['المطور']
export default handler;