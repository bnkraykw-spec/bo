let toM = a => '@' + a.split('@')[0]

let cooldown = {}

async function handler(m, { conn, groupMetadata }) {

  if (!m.isGroup) return m.reply('❌ الأمر للجروبات فقط')

  // 🛡️ منع السبام
  let now = Date.now()
  if (cooldown[m.chat] && now - cooldown[m.chat] < 5000) {
    return
  }
  cooldown[m.chat] = now

  let participants = groupMetadata.participants
    .map(v => v.id)
    .filter(v => v !== conn.user.jid) // ❌ منع البوت

  if (participants.length < 2) {
    return m.reply('❌ لازم يكون فيه عضوين على الأقل')
  }

  // 🎯 اختيار عشوائي بدون تكرار
  let a = participants[Math.floor(Math.random() * participants.length)]
  let b

  do {
    b = participants[Math.floor(Math.random() * participants.length)]
  } while (b === a)

  let text = `
╭─〔 💀 𝗚𝗢𝗝𝗢 𝗠𝗔𝗧𝗖𝗛 〕─╮
┃ 👤 ${toM(a)}
┃ 🤝 ${toM(b)}
╰───────────────╯

💗 *اتنين أساطير في جروب واحد...*
*"واضح إن العلاقة دي تحت حمايتي..."* 😈
`.trim()

  await conn.sendMessage(m.chat, {
    text,
    mentions: [a, b]
  }, { quoted: m })
}

handler.help = ['صحبه', 'اصحاب']
handler.command = ['صحبه', 'اصحاب', 'اصدقاء']
handler.group = true

handler.tags = ['الترفيه']
export default handler