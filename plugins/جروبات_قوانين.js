// قوانين البوت
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

import fetch from 'node-fetch'

function clockString(ms) {
  let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000)
  let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
  let s = isNaN(ms) ? '--' : Math.floor(ms / 1000) % 60
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
}

let handler = async (m, { conn }) => {
  try {
    let taguser = '@' + m.sender.split("@s.whatsapp.net")[0]
    const BOT_NAME = '‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌'
    const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb7kRJz6rsQoHcFN5Z3M'
    const DEFAULT_IMG = 'https://files.catbox.moe/rux9pa.jpg'

    // --- التعديل الصحيح هنا ---
    const response = await fetch(DEFAULT_IMG)
    if (!response.ok) throw new Error('فشل تحميل الصورة')
    const arrayBuffer = await response.arrayBuffer()
    const img = Buffer.from(arrayBuffer)
    // -------------------------

    let str = `
╭─『 قوانين البوت 』─╮
│ مرحباً ${taguser}
│ بسم الله الرحمن الرحيم
│ يرجى الالتزام بالقوانين لتجنب العقوبات.
╰─────────────╯

╭─『 التنبيهات 』─╮
│ • التحدث بلغة غير العربية
│ • مضايقة الأعضاء
│ • الرسائل الصوتية المزعجة
│ • الرسائل التافهة
│ • تنبيه غير مدون إذا لزم الأمر
│ • تنبيهان = إنذار
╰─────────────╯

╭─『 مخالفات الإنذار 』─╮
│ • الحرق المتعمد
│ • الاعتراض على قرار المشرف
│ • إرسال 5 رسائل متتالية بدون فائدة
│ • التحدث عن المحتوى غير اللائق
│ • الإيموجيات المزعجة
╰─────────────╯

╭─『 المخالفات المؤبدة 』─╮
│ • شتم عضو أو مشرف بطريقة مباشرة
│ • سب الدين أو السياسة بشكل عام
│ • سرقة أعضاء أو نشر روابط
│ • إرسال أي محتوى فاحش
│ • الاحتكاك بالجنس الآخر
╰─────────────╯

${BOT_NAME}
`.trim()

    let buttonMessage = {
      image: img,
      caption: str,
      footer: BOT_NAME,
      mentions: [m.sender],
      contextInfo: {
        externalAdReply: {
          showAdAttribution: true,
          mediaType: '2',
          mediaUrl: CHANNEL_LINK,
          title: BOT_NAME,
          body: 'قناة البوت',
          thumbnail: img
        }
      }
    }

    await conn.sendMessage(m.chat, buttonMessage, { quoted: m })
    await conn.sendMessage(m.chat, { react: { text: "✅", key: m.key } })

  } catch (err) {
    console.error(err)
    m.reply('حدث خطأ أثناء عرض القوانين، يرجى الإبلاغ للمطور.')
  }
}

handler.help = ['القوانين']
handler.tags = ['main']
handler.command = /^(قسم_rules|rule|القوانين|rules)$/i

export default handler
