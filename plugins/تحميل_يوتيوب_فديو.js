import axios from 'axios'

// إعدادات ثابتة لجودة 240p فقط
const CONFIG = {
  video: { ext: "mp4", q: "240p" }
}

const headers = {
  accept: "application/json",
  "content-type": "application/json",
  "user-agent": "Mozilla/5.0 (Android)",
  referer: "https://ytmp3.gg/"
}

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

async function poll(statusUrl) {
  const { data } = await axios.get(statusUrl, { headers })

  if (data.status === "completed") return data
  if (data.status === "failed") throw new Error(data.message || "Conversion failed")

  await sleep(2000)
  return poll(statusUrl)
}

async function convertYouTube(url) {
  // جلب معلومات الفيديو الأساسية
  const { data: meta } = await axios.get("https://www.youtube.com/oembed", {
    params: { url, format: "json" }
  })

  const payload = {
    url,
    os: "android",
    output: {
      type: "video",
      format: "mp4",
      quality: CONFIG.video.q // تم التثبيت على 240p
    }
  }

  let downloadInit
  try {
    downloadInit = await axios.post("https://hub.ytconvert.org/api/download", payload, { headers })
  } catch {
    downloadInit = await axios.post("https://api.ytconvert.org/api/download", payload, { headers })
  }

  if (!downloadInit?.data?.statusUrl)
    throw new Error("Converter failed to respond")

  const result = await poll(downloadInit.data.statusUrl)

  return {
    title: meta.title,
    author: meta.author_name,
    downloadUrl: result.downloadUrl,
    filename: `${meta.title.replace(/[^\w\s-]/gi, '')}.mp4`
  }
}

/* =========================
   Handler - YouTube Video 240p
========================= */

let handler = async (m, { conn, args, usedPrefix }) => {

  if (!args[0]) {
    return m.reply(`
🎬 *تحميل فيديو يوتيوب (240p)*

الاستخدام:
${usedPrefix}فيديو <رابط اليوتيوب>

مثال:
${usedPrefix}فيديو https://youtu.be/xxxxx
`)
  }

  try {
    const url = args[0]

    m.reply("⏳ جاري التحميل بجودة 240p... ")

    const result = await convertYouTube(url)

    await conn.sendFile(
      m.chat,
      result.downloadUrl,
      result.filename,
      `🎬 *YouTube MP4 Download*

📌 العنوان: ${result.title}
📺 القناة: ${result.author}
🎞 الجودة: 240p (منخفضة لتوفير البيانات)`,
      m
    )

  } catch (err) {
    m.reply("❌ حدث خطأ: " + err.message)
  }
}

handler.help = ['فيديو']
handler.tags = ['downloader']
handler.command = ['فيديو']
handler.limit = true

export default handler
