// أمر عرض البروفايل (معلومات المستخدم)
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

import { createHash } from 'crypto';
import { canLevelUp, xpRange } from '../lib/levelling.js';

const BOT_NAME = '‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌';
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb7kRJz6rsQoHcFN5Z3M';
const DEFAULT_IMG = 'https://files.catbox.moe/rux9pa.jpg';

let handler = async (m, { conn, usedPrefix, command }) => {
    if (m.fromMe) return;

    let who = m.quoted
        ? m.quoted.sender
        : m.mentionedJid && m.mentionedJid[0]
        ? m.mentionedJid[0]
        : m.fromMe
        ? conn.user.jid
        : m.sender;

    if (!(who in global.db.data.users)) throw `❌ المستخدم غير موجود في قاعدة البيانات.`;

    let pp = await conn.profilePictureUrl(who, 'image').catch(() => DEFAULT_IMG);
    let user = global.db.data.users[who];
    let about = (await conn.fetchStatus(who).catch(console.error) || {}).status || '';
    let { name, exp, credit, level, role, warn } = global.db.data.users[who];
    let { min, xp, max } = xpRange(user.level, global.multiplier);
    let username = conn.getName(who);
    let math = max - xp;
    let prem = global.prems.includes(who.split`@`[0]);
    let link = `https://wa.me/${who.split`@`[0]}`;

    let str = `
╭─『 بروفايل المستخدم 』─╮
│ الاسم: ${username}
│ التحذيرات: ${warn}/5
│ المستوى: ${level}
│ الخبرة الإجمالية: ${exp}
│ الرتبة: ${role}
│ بريميوم: ${prem ? 'نعم' : 'لا'}
│ الرقم: ${link}
╰─────────────╯

${BOT_NAME}
`.trim();

    await conn.sendMessage(m.chat, { react: { text: '✅', key: m.key } });
    await conn.sendMessage(m.chat, {
        image: { url: pp },
        caption: str,
        mentions: [who],
        contextInfo: {
            isForwarded: true,
            forwardingScore: 1,
            forwardedNewsletterMessageInfo: {
                newsletterJid: '120363426170585706@newsletter',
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
        }
    }, { quoted: m });
};

handler.help = ['profile'];
handler.tags = ['group'];
handler.command = ['بروفايل', 'انا', 'بروفايلي'];

export default handler;