let handler = async (m, { conn, usedPrefix, command, text }) => {
    let who;
    if (m.isGroup) who = m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : false;
    else who = m.chat;

    // جلب منشن المشرف الذي نفذ الأمر
    let adminTag = '@' + m.sender.split("@")[0];

    if (!who) return m.reply(`*⚠️ سيدي الأدميرال، قم بعمل منشن أو رد على رسالة الشخص لكتمه/إلغاء كتمه*`);

    let user = global.db.data.users[who];
    let taguser = '@' + who.split("@")[0];

    if (command == 'كتم') {
        if (user.mutes) return m.reply(`*👤 هذا الشخص [ ${taguser} ] مكتوم بالفعل.*`, null, { mentions: [who] });
        user.mutes = true;
        await conn.sendMessage(m.chat, { react: { text: '🔇', key: m.key } });
        
        let muteMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝕄𝕦𝕥𝕖 𝕊𝕪𝕤𝕥𝕖𝕞 〕─╼*
*│*
*│ 👤 الـمـسـتـهدف : ${taguser}*
*│ 🔇 الـحـالـة : تـم الـكـتـم بـنـجـاح*
*│ 👮 بـواسطـة : ${adminTag}*
*│*
*╰──────────────╼*`.trim();

        await conn.reply(m.chat, muteMsg, m, { mentions: [who, m.sender] });
    }

    if (command == 'الغاء_كتم' || command == 'فك_كتم') {
        if (!user.mutes) return m.reply(`*👤 هذا الشخص [ ${taguser} ] غير مكتوم.*`, null, { mentions: [who] });
        user.mutes = false;
        await conn.sendMessage(m.chat, { react: { text: '🔊', key: m.key } });
        
        let unmuteMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝕌𝕟𝕞𝕦𝕥𝕖 𝕊𝕪𝕤𝕥𝕖𝕞 〕─╼*
*│*
*│ 👤 الـمـسـتـهدف : ${taguser}*
*│ 🔊 الـحـالـة : تـم إلـغـاء الـكـتـم*
*│ 👮 بـواسطـة : ${adminTag}*
*│*
*╰──────────────╼*`.trim();

        await conn.reply(m.chat, unmuteMsg, m, { mentions: [who, m.sender] });
    }
}

// --- معالج المنع التلقائي ---
handler.before = async (m, { conn }) => {
    if (!m.isGroup) return;
    let user = global.db.data.users[m.sender];
    if (user && user.mutes) {
        await conn.sendMessage(m.chat, { delete: m.key });
    }
};

handler.help = ['كتم', 'الغاء_كتم']
handler.command = /^(كتم|الغاء_كتم|فك_كتم)$/i
handler.admin = true
handler.group = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler;