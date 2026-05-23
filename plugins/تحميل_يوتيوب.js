import yts from "yt-search";
import baileys from "@whiskeysockets/baileys";
const { prepareWAMessageMedia, generateWAMessageFromContent, proto } = baileys;

let handler = async (m, { conn, text, usedPrefix, command }) => {
  // 1. التحقق من إدخال اسم الأغنية أو الفيديو
  if (!text) return conn.sendMessage(
    m.chat,
    { text: `*⚠️ يرجى كتابة اسم الأغنية أو الفيديو.*\n\n*📌 مثال:*\n${usedPrefix + command} fnaf song` },
    { quoted: m }
  );

  await m.react("⌛");

  // 2. البحث في اليوتيوب
  let search = await yts(text);
  if (!search.videos || !search.videos.length) {
    await m.react("❌");
    return conn.sendMessage(
      m.chat,
      { text: "❌ لم يتم العثور على نتائج للبحث." },
      { quoted: m }
    );
  }

  const v = search.videos[0];

  // 3. تنسيق نص الرسالة
  let msg = `
*╭━━━─━─≪ 🌨️ ≫─━─━━━╮*
  *Y O U T U B E  P L A Y E R*
*╰━━━─━─≪ 🌨️ ≫─━─━━━╯*

*🎬 الـعـنـوان:* ${v.title}
*📺 الـقـنـاة:* ${v.author.name}
*⏱ الـمـدة:* ${v.timestamp}
*👁 الـمـشـاهـدات:* ${v.views.toLocaleString()}

*╭━━━─━─≪ ✦ ≫─━─━━━╮*
  *R A I K O  S Y N D I C A T E*
*╰━━━─━─≪ ✦ ≫─━─━━━╯*
`.trim();

  // رابط صورة الغلاف الثابتة التي طلبتها
  const coverUrl = "https://files.catbox.moe/npidr9.jpg";

  // 4. تحضير الصورة وإرسالها لخوادم الواتساب
  let media;
  try {
    media = await prepareWAMessageMedia({ image: { url: coverUrl } }, { upload: conn.waUploadToServer });
  } catch (e) {
    console.error("خطأ في تحميل صورة الغلاف:", e);
    media = null;
  }

  // 5. بناء هيكل الرسالة التفاعلية بالأزرار
  const nativeFlowPayload = {
    body: proto.Message.InteractiveMessage.Body.create({
      text: msg
    }),
    footer: proto.Message.InteractiveMessage.Footer.create({
      text: "💫 اختر خياراً من الأسفل للتحميل"
    }),
    nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
      buttons: [
        {
          name: 'quick_reply',
          buttonParamsJson: JSON.stringify({
            display_text: "🎬 مشاهدة الفيديو",
            id: `.فيديو ${v.url}`
          })
        },
        {
          name: 'quick_reply',
          buttonParamsJson: JSON.stringify({
            display_text: "🎧 تحويل لأغنية",
            id: `.اغنيه ${v.url}`
          })
        },
        {
          name: 'quick_reply',
          buttonParamsJson: JSON.stringify({
            display_text: "🔍 نتائج البحث",
            id: `.يوتيوب ${text}`
          })
        }
      ]
    })
  };

  // ربط الصورة بالهيدر إذا تم تحميلها بنجاح
  if (media && media.imageMessage) {
    nativeFlowPayload.header = proto.Message.InteractiveMessage.Header.create({
      hasMediaAttachment: true,
      imageMessage: media.imageMessage
    });
  }

  // 6. إرسال الرسالة التفاعلية عبر RelayMessage
  const interactiveMessage = proto.Message.InteractiveMessage.fromObject(nativeFlowPayload);
  const msgToSend = generateWAMessageFromContent(m.chat, {
    viewOnceMessage: {
      message: {
        interactiveMessage
      }
    }
  }, { quoted: m });

  await m.react("✅");
  await conn.relayMessage(m.chat, msgToSend.message, { messageId: msgToSend.key.id });
};

handler.help = ['شغل'];
handler.tags = ['downloader', 'tools'];
handler.command = /^(شغل|play|بحث_يوتيوب)$/i;

export default handler;