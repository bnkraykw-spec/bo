let handler = async (m, { conn, text }) => {

    let name = text || 'أنت'

    let love = `
*🧧 نسبة حظ ${name} 🧧*
*من 100: ${Math.floor(Math.random() * 100)}%*

*متزعلش 🥲💔 الحظ يتغير مع الوقت*

*╝•══━━━•〘•🎊•〙•━━━══•╚*
`.trim()

    await conn.sendMessage(m.chat, {
        text: love
    }, { quoted: m })
}

handler.help = ['حظ']
handler.command = /^(حظي|حظ)$/i

handler.tags = ['الترفيه']
export default handler