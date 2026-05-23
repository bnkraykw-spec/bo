let handler = async (m, { conn, text, participants, usedPrefix, command }) => {
    // جلب قائمة بجميع آي دي أعضاء الجروب
    let users = participants.map(u => u.id);

    // إذا لم يكتب الأدميرال نصاً، نستخدم نصاً افتراضياً هيبة
    let name = text ? text : "⚠️ نـداء هـام مـن الأدمـيـرال مـعـاذ ⚠️";

    // إرسال المنشن المخفي داخل الكلمة
    await conn.sendMessage(m.chat, {
        text: name,
        contextInfo: {
            mentionedJid: users, // المنشن للكل مخفي هنا
            externalAdReply: {
                title: `𝕐𝕦𝕥𝕒 𝔾𝕝𝕠𝕓𝕒𝕝 𝕄𝕖𝕟𝕥𝕚𝕠𝕟`,
                body: `تـم الـنـداء بـواسـطـة الـنـظـام الـمـلكـي`,
                thumbnailUrl: "https://files.catbox.moe/xxe7h1.jpg", // صورتك الفخمة
                sourceUrl: '',
                mediaType: 1,
                renderLargerThumbnail: false
            }
        }
    }, { quoted: m });

    // تفاعل البوت مع الأمر
    await m.react('📣');
}

handler.help = ['منشن_مميز']
handler.command = /^(منشن_مميز|نادي_الكل|الكل|تاغ)$/i
handler.group = true
handler.admin = true // لضمان سيطرتك وسيطرة المشرفين فقط

handler.tags = ['الجروبات']
export default handler;