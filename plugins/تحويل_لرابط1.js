// أمر رفع الملفات إلى Catbox (تحويل إلى رابط) - متوافق مع بوت SONIC
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

import fetch from 'node-fetch';
import { fileTypeFromBuffer } from 'file-type';
import baileys from '@whiskeysockets/baileys';
import fs from 'fs';
import axios from 'axios';

const { generateWAMessageFromContent } = baileys;

const BOT_NAME = '‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌';
const DEVELOPER = '𝑺𝑶𝑵𝑰𝑪 𝑫𝑬𝑽⃢҉ ســونـيــڪ';
const CHANNEL_JID = '120363426170585706@newsletter';
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb7kRJz6rsQoHcFN5Z3M';
const DEFAULT_IMG = 'https://files.catbox.moe/rux9pa.jpg';

const handler = async (m, { conn, usedPrefix, command }) => {
    const q = m.quoted ? m.quoted : m;
    const mime = (q.msg || q).mimetype || '';

    if (!mime) throw `❌ يرجى الرد على ملف (صورة، فيديو، صوت، مستند) لتحويله إلى رابط.\nمثال: ${usedPrefix + command}`;

    const media = await q.download();
    const { ext, mime: fileMime } = await fileTypeFromBuffer(media);
    const fileType = fileMime.split('/')[0];
    const fileSize = (media.length / 1024).toFixed(2) + ' KB';

    let link;
    try {
        link = await uploadToCatbox(media, ext);
    } catch (e) {
        console.error(e);
        return m.reply('❌ حدث خطأ أثناء رفع الملف إلى Catbox.');
    }

    // اختيار صورة مصغرة عشوائية من ملف media-links.txt (إن وجد)
    let thumbnailBuffer = null;
    const linksFile = './media-links.txt';
    const links = fs.existsSync(linksFile)
        ? fs.readFileSync(linksFile, 'utf-8').split('\n').filter(Boolean)
        : [];
    if (links.length) {
        try {
            const resp = await axios.get(links[Math.floor(Math.random() * links.length)], { responseType: 'arraybuffer' });
            thumbnailBuffer = Buffer.from(resp.data, 'binary');
        } catch {}
    }

    const adReply = {
        title: `📂 ${q.filename || `file.${ext}`}`,
        body: `🔖 النوع: ${fileType}\n📌 الامتداد: .${ext}\n💾 الحجم: ${fileSize}`,
        mediaType: 2,
        mediaUrl: link,
        thumbnailUrl: DEFAULT_IMG,
        sourceUrl: CHANNEL_LINK
    };

    const caption = `╭─❖ *تم رفع الملف بنجاح!* ❖─╮
│ 📜 الاسم: ${q.filename || `file.${ext}`}
│ 🔖 النوع: ${fileType}
│ 📌 الامتداد: .${ext}
│ 💾 الحجم: ${fileSize}
│ 🔗 الرابط: ${link}
╰───────────────╯

> ${BOT_NAME}`;

    const msg = generateWAMessageFromContent(m.chat, {
        extendedTextMessage: {
            text: caption,
            contextInfo: { externalAdReply: adReply }
        }
    }, { quoted: m });

    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
};

const uploadToCatbox = async (buffer, ext) => {
    const form = new FormData();
    form.append('reqtype', 'fileupload');
    form.append('fileToUpload', buffer, `file.${ext}`);

    const res = await fetch('https://catbox.moe/user/api.php', {
        method: 'POST',
        body: form
    });

    const url = await res.text();
    if (!url.startsWith('http')) throw new Error('فشل في رفع الملف إلى Catbox');
    return url;
};

handler.help = ['لرابط <رد على ملف>'];
handler.tags = ['tools'];
handler.command = ['كات-بوكس', 'لرابط'];
export default handler;