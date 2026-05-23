let handler = async (m, { conn, text, usedPrefix, command }) => {
    // 1. أمر إنشاء الرابط للمشرفين
    if (command == 'رابطي') {
        let adminId = m.sender.split('@')[0];
        let botNumber = conn.user.jid.split('@')[0];
        
        // رابط واتساب يوجه للبوت مع رسالة مشفرة باسم المشرف
        let affiliateLink = `https://wa.me/${botNumber}?text=.انضمام_${adminId}`;
        
        let msg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔸𝕗𝕗𝕚𝕝𝕚𝕒𝕥𝕖 𝕃𝕚𝕟𝕜 〕─╼*
*│*
*│ 🔗 رابـط الإحـالـة الـخـاص بـك:*
*│ ${affiliateLink}*
*│*
*╰──────────────╼*
*💡 انـشـر هـذا الـرابـط، وأي شـخص يـدخل مـنه سـيـسـجـل الـنـظام أنـه مـن طـرفـك.*`.trim();
        
        return m.reply(msg);
    }
}

// --- معالج رصد المنضمين (قبل تنفيذ الأوامر) ---
handler.before = async (m, { conn }) => {
    if (!m.text || !m.text.startsWith('.انضمام_')) return;

    let adminId = m.text.split('_')[1] + '@s.whatsapp.net';
    let newUser = m.sender;
    let groupLink = "https://chat.whatsapp.com/كود_جروبك_هنا"; // ⬅️ ضع رابط جروبك هنا

    // إرسال رابط الجروب للعضو الجديد
    await conn.reply(m.chat, `*مرحباً بك! اضغط على الرابط للدخول للجروب:* \n${groupLink}`, m);

    // إرسال إشعار للمشرف (أو في جروب الإدارة)
    let notifyMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝕋𝕣𝕒𝕔𝕜𝕖𝕣 〕─╼*
*│*
*│ ✅ عـضـو جـديـد قـادم!*
*│ 👤 الـعـضـو : @${newUser.split('@')[0]}*
*│ 🎖️ مـن طـرف : @${adminId.split('@')[0]}*
*│*
*╰──────────────╼*`.trim();

    // إرسال الإشعار للمشرف الذي جاء العضو من طرفه
    await conn.sendMessage(adminId, { text: notifyMsg, mentions: [newUser, adminId] });
}

handler.help = ['رابطي']
handler.command = /^(رابطي|انضمام_)$/i

handler.tags = ['الجروبات']
export default handler;