let handler = async (m, { conn, usedPrefix, command, text }) => {
    let who;
    if (m.isGroup) who = m.mentionedJid[0] ? m.mentionedJid[0] : m.quoted ? m.quoted.sender : false;
    else who = m.chat;

    // منشن الأدميرال معاذ (المطور)
    let adminTag = '@' + m.sender.split("@")[0];

    if (!who) return m.reply(`*⚠️ سيدي الأدميرال، قم بعمل منشن أو رد على رسالة الشخص لإسكاته عالمياً*`);

    let user = global.db.data.users[who];
    let taguser = '@' + who.split("@")[0];

    if (command == 'اسكات') {
        if (user.silenced) return m.reply(`*👤 هذا الشخص [ ${taguser} ] مسكت بالفعل.*`, null, { mentions: [who] });
        
        user.silenced = true;
        await conn.sendMessage(m.chat, { react: { text: '🔇', key: m.key } });
        
        let silenceMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝕊𝕚𝕝𝕖𝕟𝕔𝕖 𝔾𝕝𝕠𝕓𝕒𝕝 〕─╼*
*│*
*│ 👤 الـمـسـتـهدف : ${taguser}*
*│ 🔇 الـحـالـة : إسـكـات عـالـمـي (Global)*
*│ 👑 بـواسـطـة : ${adminTag}*
*│*
*╰──────────────╼*
*⚠️ سـيـتـم حـذف رسايـل هـذا الـمـستخـدم تـلـقائـياً مـن أي جـروب.*`.trim();

        await conn.reply(m.chat, silenceMsg, m, { mentions: [who, m.sender] });
    }

    if (command == 'الغاء_اسكات' || command == 'فك_اسكات') {
        if (!user.silenced) return m.reply(`*👤 هذا الشخص [ ${taguser} ] غير مسكت.*`, null, { mentions: [who] });
        
        user.silenced = false;
        await conn.sendMessage(m.chat, { react: { text: '🔊', key: m.key } });
        
        let unsilenceMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝕌𝕟𝕤𝕚𝕝𝕖𝕟𝕔𝕖 〕─╼*
*│*
*│ 👤 الـمـسـتـهدف : ${taguser}*
*│ 🔊 الـحـالـة : تـم فـك الإسـكـات*
*│ 👑 بـواسـطـة : ${adminTag}*
*│*
*╰──────────────╼*`.trim();

        await conn.reply(m.chat, unsilenceMsg, m, { mentions: [who, m.sender] });
    }
}

// --- رادار الإسكات العالمي (يحذف رسايله من كل مكان) ---
handler.before = async (m, { conn, isBotAdmin }) => {
    if (!m.isGroup || !isBotAdmin) return; // لا يحذف إلا في الجروبات وبشرط يكون البوت أدمن
    
    let user = global.db.data.users[m.sender];
    if (user && user.silenced) {
        await conn.sendMessage(m.chat, { delete: m.key });
        return false; // يمنع إكمال معالجة الرسالة
    }
};

handler.help = ['اسكات', 'الغاء_اسكات']
handler.command = /^(اسكات|الغاء_اسكات|فك_اسكات)$/i
handler.rowner = true // حصري للأدميرال معاذ فقط

handler.tags = ['المطور']
export default handler;