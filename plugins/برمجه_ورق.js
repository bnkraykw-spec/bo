// أمر الكتابة على الورق (توليد صورة بنص مكتوب) - بدون صورة خارجية
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

import fetch from 'node-fetch';

const BOT_NAME = '‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌';
const DEVELOPER = '𝑺𝑶𝑵𝑰𝑪 𝑫𝑬𝑽⃢҉ ســونـيــڪ';
const NEWSLETTER_JID = '120363426170585706@newsletter';

let handler = async (m, { conn, text }) => {
  try {
    if (!text) {
      return conn.reply(
        m.chat,
        `✍️ *${BOT_NAME}*\n\nاكتب النص بعد الأمر\nمثال:\n.ورق مرحباً بالعالم`,
        m
      );
    }

    await conn.sendPresenceUpdate('composing', m.chat);

    const url = `https://apis.xditya.me/write?text=${encodeURIComponent(text)}`;
    const res = await fetch(url);

    if (!res.ok) throw new Error('فشل جلب الصورة');

    // --- التعديل الصحيح لإصلاح التحذير والخطأ ---
    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    // ------------------------------------------

    await conn.sendMessage(
      m.chat,
      {
        image: buffer,
        caption: `📝 *${BOT_NAME}*\n\nتمت الكتابة على الورق بنجاح ✅\n\nالنص: ${text}`
      },
      { quoted: m }
    );
  } catch (e) {
    console.error(e);
    conn.reply(
      m.chat,
      `❌ *${BOT_NAME}*\n\nحدث خطأ أثناء تنفيذ الأمر، حاول مرة أخرى.\n${e.message}`,
      m
    );
  }
};

handler.help = ['ورق <نص>'];
handler.tags = ['tools'];
handler.command = ['ورق'];

export default handler;
