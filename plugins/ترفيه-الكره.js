let handler = async (m, { conn, text }) => {

    if (!text) {
        return m.reply('❌ اكتب اسم الشخص مثال: .الكره احمد')
    }

    let percentage = Math.floor(Math.random() * 100)

    let reaction = ''
    if (percentage < 30) {
        reaction = '💔 النسبة منخفضة جدًا! يبدو أن هناك بعض العداء بينكما!'
    } else if (percentage <= 70) {
        reaction = '😐 هناك توازن، لا مشكلة كبيرة بينكما.'
    } else {
        reaction = '🔥 الكره واضح جدًا! حاولوا إصلاح العلاقة!'
    }

    let elkrh = `
✨━━━━━━━━━━━━━━━✨
│
*.❥ نسبة الكره بينك وبين ${text} 💔🥀*
*نسبة الكره: ${percentage}% من 100%*

🌹 *هل توافق على هذه النسبة؟* 🌹
*ردك مهم!*
─────
${reaction}
│
✨━━━━━━━━━━━━━━━✨

✨ *حقوق: 𝗚𝕠𝕛𝕠 𝔹𝕠𝕥* ✨
`.trim()

    await conn.sendMessage(m.chat, {
        text: elkrh,
        mentions: [m.sender]
    }, { quoted: m })
}

handler.help = ['الكره']
handler.command = /^(الكره)$/i

handler.tags = ['الترفيه']
export default handler