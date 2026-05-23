// أمر عرض معلومات البنك (الرصيد، الثروة، الخبرة) - نسخة مبسطة
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

function clockString(ms) {
    let h = Math.floor(ms / 3600000);
    let m = Math.floor(ms % 3600000 / 60000);
    let s = Math.floor(ms % 60000 / 1000);
    return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':');
}

import pkg from '@whiskeysockets/baileys';
const { generateWAMessageFromContent, proto, prepareWAMessageMedia } = pkg;

const BOT_NAME = '‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌';
const CHANNEL_JID = '120363426170585706@newsletter';
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb7kRJz6rsQoHcFN5Z3M';
const DEFAULT_IMG = 'https://files.catbox.moe/rux9pa.jpg';

const handler = async (m, { conn, usedPrefix }) => {
    let user = global.db.data.users[m.sender];
    let name = conn.getName(m.sender);
    let { bank, exp } = user;

    // تحديد مستوى الثروة
    let wealth = '🪙 مفلس 😭';
    if (bank > 3000) wealth = '💼 فقير 😞';
    if (bank > 6000) wealth = '🧑‍💼 موظف حكومي';
    if (bank > 100000) wealth = '🤴🏼 رجل أعمال';
    if (bank > 1000000) wealth = '💸 غني';
    if (bank > 10000000) wealth = '🤑 مليونير';
    if (bank > 1000000000) wealth = '💰 ملياردير';

    let response = `*بنكك الشخصي*

الاسم: ${name}
الرصيد: ${bank} دولار
الثروة: ${wealth}
الخبرة: ${exp} XP

💡 نصائح مالية:
• أرسل .إيداع لإيداع المال في البنك
• أرسل .سحب لسحب الأموال

${BOT_NAME}`;

    const imageUrl = DEFAULT_IMG;

    // تحضير الصورة
    const media = await prepareWAMessageMedia({ image: { url: imageUrl } }, { upload: conn.waUploadToServer });

    // إضافة معلومات القناة
    const contextInfo = {
        mentionedJid: [m.sender],
        isForwarded: true,
        forwardingScore: 1,
        forwardedNewsletterMessageInfo: {
            newsletterJid: CHANNEL_JID,
            newsletterName: BOT_NAME,
            serverMessageId: -1
        },
        externalAdReply: {
            title: BOT_NAME,
            body: 'تابع قناة البوت',
            thumbnailUrl: DEFAULT_IMG,
            sourceUrl: CHANNEL_LINK,
            mediaType: 1,
            renderLargerThumbnail: true
        }
    };

    const interactiveMessage = {
        header: { title: BOT_NAME, hasMediaAttachment: true, imageMessage: media.imageMessage },
        body: { text: response },
        footer: { text: BOT_NAME },
        nativeFlowMessage: {
            buttons: [
                { name: "quick_reply", params: { display_text: "💰 البنك", id: `${usedPrefix}بنك` } },
                { name: "quick_reply", params: { display_text: "🏆 المستوى", id: `${usedPrefix}لفل` } },
                { name: "quick_reply", params: { display_text: "💳 محفظتي", id: `${usedPrefix}محفظة` } }
            ]
        }
    };

    const msg = generateWAMessageFromContent(
        m.chat,
        { interactiveMessage },
        { userJid: conn.user.jid, quoted: m, contextInfo }
    );
    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
};

handler.help = ['البنك'];
handler.tags = ['economy'];
handler.command = ['البنك', 'بنك'];

export default handler;