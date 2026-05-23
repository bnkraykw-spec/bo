let toM = a => '@' + a.split('@')[0]

let cooldown = {}

async function handler(m, { conn, groupMetadata }) {

  if (!m.isGroup) return m.reply('❌ الأمر للجروبات فقط')

  // 🛡️ منع السبام
  let now = Date.now()
  if (cooldown[m.chat] && now - cooldown[m.chat] < 5000) return
  cooldown[m.chat] = now

  let participants = groupMetadata.participants
    .map(v => v.id)
    .filter(v => v !== conn.user.jid) // ❌ منع البوت

  if (participants.length < 2) {
    return m.reply('❌ لازم عضوين على الأقل')
  }

  // 🎯 اختيار شخص واحد (المتهم)
  let target = participants[Math.floor(Math.random() * participants.length)]

  let text = `
╭─〔 ☠️ 𝗚𝗢𝗝𝗢 𝗝𝗨𝗗𝗚𝗘𝗠𝗘𝗡𝗧 〕─╮
┃ ⚖️ الحكم النهائي:
┃ 💀 ${toM(target)}
╰───────────────╯

*تم إثبات جريمتك...*
*والحكم هو الإعدام الفوري ⚔️*

*"الهروب؟ مستحيل داخل نطاقي..."* 😈
`.trim()

  await conn.sendMessage(m.chat, {
    text,
    mentions: [target]
  }, { quoted: m })
}

handler.help = ['اعدام']
handler.command = ['اعدام']
handler.group = true

handler.tags = ['الترفيه']
export default handler