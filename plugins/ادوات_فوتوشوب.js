// تم إصلاح الكود واستبدال السيرفر المغلق بسيرفر DeepAI الشغال مجاناً
// Gemini AI fixed version

import fs from "fs";
import path from "path";
import crypto from "crypto";
import axios from "axios";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36";
const BASE_URL = 'https://api.deepai.org';

/* ===== DeepAI Key Generator ===== */
function getMD5Reversed(input) {
  const hash = crypto.createHash('md5').update(input).digest('hex');
  return hash.split("").reverse().join("");
}

function generateApiKey() {
  const randomStr = Math.round(Math.random() * 100000000000).toString();
  const salt = 'hackers_become_a_little_stinkier_every_time_they_hack';

  const h1 = getMD5Reversed(UA + randomStr + salt);
  const h2 = getMD5Reversed(UA + h1);
  const h3 = getMD5Reversed(UA + h2);

  return `tryit-${randomStr}-${h3}`;
}

/* ===== DeepAI Image Editor Function ===== */
async function editImage(filePath, promptText) {
  const apiKey = generateApiKey();

  // 1. رفع الصورة كملف مؤقت إلى DeepAI
  const uploadForm = new FormData();
  const fileBuffer = fs.readFileSync(filePath);
  const blob = new Blob([fileBuffer], { type: 'image/jpeg' });
  uploadForm.append('file', blob, 'image.jpg');

  const upload = await axios.post(`${BASE_URL}/upload-temp-blob`, uploadForm, {
    headers: {
      'User-Agent': UA,
      'Referer': 'https://deepai.org/',
      'Origin': 'https://deepai.org'
    }
  });

  if (!upload.data?.blob_ref) {
    throw new Error('فشل في رفع الصورة إلى السيرفر الرئيسي');
  }

  // 2. إرسال أمر التعديل والصورة المعالجة
  const processForm = new FormData();
  processForm.append('image', upload.data.blob_ref);
  processForm.append('text', promptText);

  const result = await axios.post(`${BASE_URL}/api/image-editor`, processForm, {
    headers: {
      'api-key': apiKey,
      'User-Agent': UA,
      'Referer': 'https://deepai.org/',
      'Origin': 'https://deepai.org'
    }
  });

  return result.data;
}

/* ===== Bot Handler ===== */
let handler = async (m, { conn, text, usedPrefix, command }) => {
  let q = m.quoted ? m.quoted : m;
  let mime = (q.msg || q).mimetype || "";

  if (!text) return m.reply(`يرجى إدخال الوصف أو التعديل المطلوب.\nمثال:\n*.فوتوشوب القمر أحمر بدل أبيض* مع الرد على صورة`);
  if (!mime) return m.reply(`أرسل أو رد على صورة مع كتابة *${usedPrefix + command}*`);
  if (!/image\/(jpe?g|png)/.test(mime)) return m.reply(`يرجى الرد على صورة صالحة يا صاحبي`);

  const tmpDir = path.join(process.cwd(), 'tmp');
  const tempFile = path.join(tmpDir, `${Date.now()}.jpg`);

  try {
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }

    m.reply("🪄 جاري تعديل الصورة بالذكاء الاصطناعي، يرجى الانتظار...");

    let imgData = await q.download();
    fs.writeFileSync(tempFile, imgData);

    // تشغيل دالة التعديل عبر السيرفر الجديد
    const result = await editImage(tempFile, text);

    if (!result?.output_url) {
      return m.reply("❌ فشل السيرفر في تعديل الصورة، يرجى المحاولة لاحقاً.");
    }

    await conn.sendMessage(m.chat, { 
      image: { url: result.output_url },
      caption: `✅ *تم تعديل الصورة بنجاح بناءً على طلبك!*`
    }, { quoted: m });

  } catch (error) {
    console.error(error);
    m.reply(`⚠️ حدث خطأ أثناء معالجة الصورة: ${error.message}`);
  } finally {
    if (fs.existsSync(tempFile)) {
      fs.unlinkSync(tempFile);
    }
  }
};

handler.tags = ["ai"];
handler.command = ["فوتوشوب"];

export default handler;
