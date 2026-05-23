// أمر تحميل الملفات من تليجرام (فيديو، صوت، مستند)
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

import fetch from 'node-fetch';

const BOT_NAME = '‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌';
const DEVELOPER = '𝑺𝑶𝑵𝑰𝑪 𝑫𝑬𝑽⃢҉ ســونـيــڪ';
const CHANNEL_JID = '120363426170585706@newsletter';
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb7kRJz6rsQoHcFN5Z3M';
const DEFAULT_IMG = 'https://files.catbox.moe/rux9pa.jpg';

let handler = async (m, { conn, args, usedPrefix, command }) => {
  if (!args.length || !args[0]) {
    return m.reply(
      `⚙️ *الاستخدام:* ${usedPrefix + command} <رابط تليجرام>\n\n` +
      `📌 *مثال:*\n${usedPrefix + command} https://t.me/mhmd_134/6931\n\n` +
      `✨ ${BOT_NAME}`
    );
  }

  const telegramUrl = args[0];
  
  if (!telegramUrl.includes('t.me/')) {
    return m.reply('❌ يرجى إرسال رابط تليجرام صحيح!\n📌 مثال: https://t.me/channel/123');
  }

  try {
    let loadingMsg = await conn.sendMessage(m.chat, {
      text: `⏳ *جاري تحميل الملف من تليجرام...*`
    }, { quoted: m });

    const apiUrl = `https://apex-api-five.vercel.app/api/v1/download/telgram?url=${encodeURIComponent(telegramUrl)}`;
    
    let response;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        response = await fetch(apiUrl, { 
          method: 'GET',
          headers: {
            'Accept': 'application/json',
            'User-Agent': 'Mozilla/5.0 (compatible; Bot)'
          }
        });
        
        if (response.ok) break;
        if (attempt < 3) await new Promise(r => setTimeout(r, 3000));
      } catch (err) {
        if (attempt < 3) await new Promise(r => setTimeout(r, 3000));
        else throw err;
      }
    }

    if (!response || !response.ok) {
      throw new Error('فشل الاتصال بخادم التحميل.');
    }

    const data = await response.json();

    if (!data.status || !data.data?.downloadUrl) {
      throw new Error('فشل في تحميل الملف من تليجرام.');
    }

    await conn.sendMessage(m.chat, { delete: loadingMsg.key }).catch(() => null);

    const { title, thumbnail, downloadUrl, quality, extension } = data.data;

    // إرسال الصورة المصغرة مع معلومات البوت
    if (thumbnail) {
      await conn.sendMessage(m.chat, {
        image: { url: thumbnail },
        caption: `📥 *جاري التحميل...*\n📝 *العنوان:* ${title || 'بدون عنوان'}\n🎬 *الجودة:* ${quality || 'غير محدد'}\n\n${BOT_NAME}`
      }, { quoted: m });
    }

    // إرسال الملف (فيديو أو مستند)
    const caption = `✅ *تم التحميل بنجاح*\n\n📝 *العنوان:* ${title || 'بدون عنوان'}\n🎬 *الجودة:* ${quality || 'غير محدد'}\n📦 *الصيغة:* ${extension.toUpperCase()}\n\n${BOT_NAME}`;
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

    if (extension === 'mp4') {
      await conn.sendMessage(m.chat, {
        video: { url: downloadUrl },
        caption: caption,
        mimetype: 'video/mp4',
        contextInfo
      }, { quoted: m });
    } else {
      await conn.sendMessage(m.chat, {
        document: { url: downloadUrl },
        fileName: `telegram_${Date.now()}.${extension}`,
        caption: caption,
        mimetype: 'application/octet-stream',
        contextInfo
      }, { quoted: m });
    }

  } catch (e) {
    console.error('خطأ في تحميل تليجرام:', e);
    m.reply(`❌ *فشل التحميل*\n${e.message}\n\n💡 تأكد من صحة الرابط وأن المحتوى متاح للعامة.\n\n${BOT_NAME}`);
  }
};

handler.help = ['تيليجرام'];
handler.tags = ['downloader'];
handler.command = ['تيليجرام', 'تليجرام', 'telegram', 'tg', 'tele'];

export default handler;