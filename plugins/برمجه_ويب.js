// أمر حفظ موقع ويب كملف ZIP (نسخ الموقع بالكامل)
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

import axios from 'axios';

const BOT_NAME = '‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌';
const DEVELOPER = '𝑺𝑶𝑵𝑰𝑪 𝑫𝑬𝑽⃢҉ ســونـيــڪ';
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb7kRJz6rsQoHcFN5Z3M';
const DEFAULT_IMG = 'https://files.catbox.moe/rux9pa.jpg';
const NEWSLETTER_JID = '120363426170585706@newsletter';

let handler = async (m, { conn, args, usedPrefix, command }) => {
  const isArabic = command === 'عيي' || command === 'ويب';
  const usageMsg = `📌 *طريقة الاستخدام:*\n${usedPrefix + command} رابط الموقع\nمثال: ${usedPrefix + command} https://google.com`;

  if (!args[0]) {
    return m.reply(isArabic ? `⚠️ *يرجى إدخال رابط الموقع أولاً!*\n\n${usageMsg}` : usageMsg);
  }

  await m.reply(isArabic ? '🍓 *جاري حفظ الموقع...*\nقد تستغرق العملية بعض الوقت حسب حجم الموقع.' : '🔄 Saving website... This may take a while.');

  try {
    const options = {
      renameAssets: true,
      saveStructure: false,
      alternativeAlgorithm: false,
      mobileVersion: false
    };

    const result = await saveWebsiteToZip(args[0], options);

    const caption = `✅ *تم حفظ الموقع بنجاح!*\n\n🔗 الرابط: ${args[0]}\n📦 عدد الملفات: ${result.copiedFilesAmount}\n\n${BOT_NAME}`;

    await conn.sendMessage(m.chat, {
      document: { url: result.downloadUrl },
      fileName: `site_${Date.now()}.zip`,
      mimetype: 'application/zip',
      caption: caption,
      contextInfo: {
        mentionedJid: [m.sender],
        isForwarded: true,
        forwardingScore: 1,
        forwardedNewsletterMessageInfo: {
          newsletterJid: NEWSLETTER_JID,
          newsletterName: BOT_NAME,
          serverMessageId: -1
        },
        externalAdReply: {
          title: BOT_NAME,
          body: `مطوري: ${DEVELOPER}`,
          thumbnailUrl: DEFAULT_IMG,
          sourceUrl: CHANNEL_LINK,
          mediaType: 1,
          renderLargerThumbnail: true
        }
      }
    }, { quoted: m });
  } catch (err) {
    console.error(err);
    m.reply(`❌ *حدث خطأ أثناء حفظ الموقع!*\n${err.message || 'حاول مرة أخرى لاحقاً.'}`);
  }
};

async function saveWebsiteToZip(url, options = {}) {
  if (!url) throw new Error('الرجاء إدخال رابط صحيح.');
  url = url.startsWith('https://') ? url : `https://${url}`;

  const { data: initData } = await axios.post(
    'https://copier.saveweb2zip.com/api/copySite',
    {
      url,
      renameAssets: options.renameAssets ?? true,
      saveStructure: options.saveStructure ?? false,
      alternativeAlgorithm: options.alternativeAlgorithm ?? false,
      mobileVersion: options.mobileVersion ?? false
    },
    {
      headers: {
        'accept': '*/*',
        'content-type': 'application/json',
        'origin': 'https://saveweb2zip.com',
        'referer': 'https://saveweb2zip.com/',
        'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
      },
      timeout: 30000
    }
  );

  const md5 = initData.md5;
  let isFinished = false;
  let result = null;

  while (!isFinished) {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const { data: statusData } = await axios.get(
      `https://copier.saveweb2zip.com/api/getStatus/${md5}`,
      {
        headers: {
          'accept': '*/*',
          'origin': 'https://saveweb2zip.com',
          'referer': 'https://saveweb2zip.com/',
          'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
        },
        timeout: 10000
      }
    );

    if (statusData.isFinished) {
      isFinished = true;
      result = {
        url,
        error: { text: statusData.errorText, code: statusData.errorCode },
        copiedFilesAmount: statusData.copiedFilesAmount,
        downloadUrl: `https://copier.saveweb2zip.com/api/downloadArchive/${md5}`
      };
    }
  }

  if (result.error?.text) throw new Error(result.error.text);
  return result;
}

handler.help = ['ويب <رابط>', 'عيي <رابط>'];
handler.tags = ['tools'];
handler.command = /^(saveweb|web2zip|حفظ-موقع|ويب|عيي)$/i;

export default handler;