let handler = async (m, { conn, usedPrefix, command }) => {
    // التحقق من أنك المطور "معاذ" فقط
    const isOwner = m.fromMe || global.owner.some(owner => owner[0] === m.sender.split('@')[0]);
    if (!isOwner) return m.reply('❌ هذا الأمر خاص بمطوري "معاذ" فقط.');

    // رقمك المسجل في البوت تلقائياً
    let who = m.sender.split('@')[0];
    
    // تنسيق الـ VCard المزخرف
    const vcard = `
BEGIN:VCARD
VERSION:3.0
FN:✨ 𝑴𝑶𝑨𝒁 | 𝑹𝑨𝑰𝑲𝑶 𝑳𝑬𝑨𝑫𝑬𝑹 ✨
N:;Moaz | Raiko Leader;;;
ORG:⚡ RAIKO GUILD 🌨️
TITLE:Developer & Guild Founder
TEL;type=CELL;type=VOICE;waid=${who}:+${who}
NOTE:🛡️ المطور الرسمي لـ GOJO BOT وغيلد RAIKO.
END:VCARD
`.trim();

    // رسالة تأكيد إرسال الكرت
    await conn.sendMessage(m.chat, {
        contacts: {
            displayName: '✨ 𝑴𝑶𝑨𝒁 | 𝑹𝑨𝑰𝑲𝑶 𝑳𝑬𝑨𝑫𝑬𝑹 ✨',
            contacts: [{ vcard }]
        }
    }, { quoted: m });

    // تفاعل البوت
    await conn.sendMessage(m.chat, { react: { text: '⚡', key: m.key } });
};

handler.help = ['مطور'];
handler.tags = ['owner'];
// الأوامر التي يستجيب لها البوت
handler.command = /^(مطور|المطور|ديف|developer)$/i;

export default handler;