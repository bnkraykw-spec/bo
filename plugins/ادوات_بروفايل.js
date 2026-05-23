let handler = async (m, { conn, usedPrefix, command }) => {
    // 1. تحديد الشخص المستهدف (إما بالرد على رسالته أو بالمنشن)
    let who = m.quoted ? m.quoted.sender : m.mentionedJid && m.mentionedJid[0] ? m.mentionedJid[0] : m.fromMe ? conn.user.jid : m.sender;

    if (!who) throw `*⚠️ المرجو الرد على رسالة الشخص أو عمل منشن له لجلب صورته.*`;

    await m.react('⌛');

    try {
        // 2. جلب رابط صورة البروفايل الرسمية من خوادم واتساب
        let pp = await conn.profilePictureUrl(who, 'image').catch(_ => 'https://files.catbox.moe/rux9pa.jpg');
        
        // 3. جلب اسم الشخص
        let username = await conn.getName(who);

        // 4. إرسال الصورة للمجموعة أو الخاص
        await conn.sendMessage(m.chat, {
            image: { url: pp },
            caption: `*👤 تـم جـلـب الـبـروفـايـل بـنـجـاح*\n\n*✨ الـعـضـو:* @${who.split('@')[0]}\n*📝 الاسـم:* ${username}`,
            mentions: [who]
        }, { quoted: m });

        await m.react('✅');

    } catch (e) {
        console.error(e);
        await m.react('❌');
        m.reply('*❌ عذراً، لم أتمكن من جلب الصورة. قد يكون العضو قام بإخفاء صورته للعامة.*');
    }
};

handler.help = ['بروفايل'];
handler.tags = ['tools', 'group'];
handler.command = /^(بروفايل|صورة|صوره|pp)$/i;

export default handler;