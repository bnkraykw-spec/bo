// نظام الإنذارات (إدارة المخالفات في المجموعة)
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

import fs from 'fs'
import path from 'path'
import baileys from '@whiskeysockets/baileys'
const { jidDecode } = baileys
const { generateWAMessageFromContent, proto } = baileys

// إعدادات البوت والقناة
const BOT_NAME = '‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌'
const CHANNEL_JID = '120363426170585706@newsletter'
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029Vb7kRJz6rsQoHcFN5Z3M'
const DEFAULT_IMG = 'https://files.catbox.moe/rux9pa.jpg'

let handler = async (m, { conn, text, args, usedPrefix, command }) => {
  // إنشاء المجلد والملف لحفظ الإنذارات
  const ensureDir = (dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    return dir
  }

  let dirPath = ensureDir(path.join(process.cwd(), 'Warnings', m.chat))
  const filePath = path.join(dirPath, 'users.json')

  let data = {}
  if (fs.existsSync(filePath)) {
    try {
      data = JSON.parse(fs.readFileSync(filePath))
    } catch {
      data = {}
    }
  }

  // تحديد العضو المستهدف
  let who = m.mentionedJid?.[0] || (m.quoted && m.quoted.sender)
  if (command !== 'انذارات' && !who) {
    return conn.reply(m.chat, `⚠️ يرجى تحديد العضو بالمنشن أو الرد على رسالته.`, m)
  }

  // استخراج الرقم الحقيقي من JID
  const getNumber = (jid) => {
    const decoded = jidDecode(jid)
    return decoded?.user || jid.split('@')[0]
  }

  const id = who ? getNumber(who) : null
  if (id && !data[id]) data[id] = { warns: 0 }

  // أمر إضافة إنذار
  if (command === 'انذار') {
    data[id].warns++
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))

    if (data[id].warns >= 5) {
      await conn.reply(m.chat, `🚫 العضو @${id} تم طرده لأنه بلغ 5 إنذارات.`, m, { mentions: [who] })
      await conn.groupParticipantsUpdate(m.chat, [who], 'remove')
      data[id].warns = 0
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
    } else {
      await conn.reply(m.chat, `⚠️ تم إنذار العضو @${id}\n📊 عدد الإنذارات: ${data[id].warns}/5`, m, { mentions: [who] })
    }
  }

  // أمر إلغاء إنذار (تقليل)
  else if (command === 'الغاء-الانذار') {
    if (data[id] && data[id].warns > 0) {
      data[id].warns--
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
      await conn.reply(m.chat, `✅ تم تقليل إنذارات العضو @${id}\n📊 العدد الآن: ${data[id].warns}/5`, m, { mentions: [who] })
    } else {
      await conn.reply(m.chat, `ℹ️ العضو @${id} لا يوجد لديه إنذارات.`, m, { mentions: [who] })
    }
  }

  // أمر عرض قائمة الإنذارات
  else if (command === 'انذارات') {
    const rows = Object.entries(data)
      .filter(([_, info]) => info.warns > 0)
      .map(([num, info]) => {
        let jidUser = num.includes('@') ? num : num + '@s.whatsapp.net'
        return {
          title: `👤 @${num}`,
          description: `⚠️ الإنذارات: ${info.warns}/5`,
          id: `${usedPrefix}الغاء-الانذار ${num}`,
          mentions: [jidUser]
        }
      })

    if (rows.length === 0) {
      return conn.reply(m.chat, `✅ لا يوجد أعضاء عليهم إنذارات حالياً.`, m)
    }

    const sections = [{
      title: 'قائمة الأعضاء المنذرين',
      rows: rows
    }]

    const caption = `⚠️ *قائمة الأعضاء المنذرين في المجموعة*\n📋 عدد الأعضاء: ${rows.length}\n🕒 آخر تحديث: ${new Date().toLocaleString('ar-EG')}`

    // إرسال القائمة المنسدلة مع الصورة
    await conn.sendButton(m.chat, {
      imageUrl: DEFAULT_IMG,
      bodyText: caption,
      footerText: BOT_NAME,
      buttons: [{
        name: 'single_select',
        params: {
          title: '⚠️ الأعضاء المنذرون',
          sections
        }
      }],
      mentions: [m.sender, ...rows.flatMap(r => r.mentions)],
      newsletter: {
        name: BOT_NAME,
        jid: CHANNEL_JID
      }
    }, m)
  }
}

handler.help = ['انذار', 'الغاء-الانذار', 'انذارات']
handler.tags = ['group']
handler.command = /^(انذار|الغاء-الانذار|انذارات)$/i
handler.admin = true
handler.group = true

export default handler