const handler = async (m, { conn, text, usedPrefix, command }) => {
    // التأكد أن الأمر يتم استخدامه داخل مجموعة
    if (!m.isGroup) throw `*⚠️ هذا الأمر يعمل فقط داخل المجموعات!*`;

    // التحقق من إدخال اسم الشخص (مثل: باين)
    if (!text) throw `*⚠️ المرجو كتابة اسم الشخص.*\n\n*مثال:* \n${usedPrefix + command} باين`;

    // التحقق من أن البوت مشرف لجلب الرابط
    const participants = m.isGroup ? await conn.groupMetadata(m.chat).then(v => v.participants) : [];
    const bot = participants.find(u => conn.decodeJid(u.id) === conn.user.jid) || {};
    const isBotAdmin = bot && (bot.admin === 'admin' || bot.admin === 'superadmin');

    if (!isBotAdmin) throw `*❌ يجب أن يكون البوت مشرفاً (Admin) لجلب الرابط.*`;

    await m.react('⌛');

    try {
        // 1. جلب رابط الجروب
        let code = await conn.groupInviteCode(m.chat);
        let groupLink = `https://chat.whatsapp.com/${code}`;

        // 2. تخزين الاسم في ذاكرة البوت مؤقتاً لهذا الجروب
        if (!global.db.data.chats[m.chat]) global.db.data.chats[m.chat] = {};
        global.db.data.chats[m.chat].lastReferral = text.trim();

        let responseMessage = `
*╭━━━─━─≪ 🌨️ ≫─━─━━━╮*
  *تـم إنـشـاء رابـط الـتـوجـيـه*
*╰━━━─━─≪ 🌨️ ≫─━─━━━╯*

*💡 انشر هذا الرابط. أي شخص يدخل منه الآن، سيدخل للجروب مباشرة وسيعلن البوت أنه جاء من طرفك تلقائياً.*

*🔗 رابـط الـدخول الـمـبـاشـر:*
> ${groupLink}

*🎯 مبرمج على اسم:* > من طرف ${text.trim()}

*╭━━━─━─≪ ✦ ≫─━─━━━╮*
  *R A I K O  S Y N D I C A T E*
*╰━━━─━─≪ ✦ ≫─━─━━━╯*
        `.trim();

        await m.react('🔗');

        await conn.sendMessage(m.chat, {
            text: responseMessage,
            contextInfo: {
                externalAdReply: {
                    title: '𝐆𝐎𝐉𝐎 𝐁𝐎𝐓 - DIRECT ENTRY',
                    body: `رابط دخول مباشر للجروب ⚡`,
                    thumbnailUrl: "https://files.catbox.moe/rux9pa.jpg", 
                    sourceUrl: groupLink
                }
            }
        }, { quoted: m });

    } catch (e) {
        console.error(e);
        await m.react('❌');
        m.reply('*❌ حدث خطأ أثناء إنشاء الرابط.*');
    }
};

// --- هنا الجزء الذكي: البوت يراقب الأعضاء الجدد ويرحب بهم بالاسم المطلوب تلقائياً ---
handler.before = async function (m, { conn }) {
    if (!m.messageStubType) return;
    
    // كود 27 في مكتبة Baileys يعني دخول عضو جديد للمجموعة
    if (m.messageStubType === 27 || m.messageStubType === 32) {
        let chat = global.db.data.chats[m.chat];
        if (!chat || !chat.lastReferral) return;

        let newUser = m.messageStubParameters[0]; // الشخص الذي دخل
        let referrer = chat.lastReferral; // الاسم الذي قمت ببرمجته (مثل باين)

        let welcomeMessage = `*📢『 عـضو جـديـد 』*\n\n*👤 مرحباً بك:* @${newUser.split('@')[0]}\n*🎯 لقد دخلت من طرف:* *${referrer}*\n\n*أنرّت المجموعة يا بطل 🌨️*`;

        await conn.sendMessage(m.chat, { 
            text: welcomeMessage, 
            mentions: [newUser] 
        });
    }
};

handler.help = ['رابط_مميز_جروب'];
handler.tags = ['tools'];
handler.command = /^(رابط_مميز_جروب|رابط-جروب)$/i;

export default handler;