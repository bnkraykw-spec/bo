let handler = async (m, { conn, groupMetadata }) => {

    const participants = groupMetadata.participants.map(v => v.id)

    if (participants.length < 1) {
        return m.reply('❌ مفيش أعضاء في الجروب')
    }

    const target = participants[Math.floor(Math.random() * participants.length)]

    const verdaad = [
        "اول منشن ذكي",
        "اول منشن يحبك",
        "ثاني منشن نوب",
        "ثالث منشن فخم",
        "رابع منشن غدار",
        "خامس منشن اذكى منك",
        "اول منشن بيكرهك",
        "اول منشن يحبك",
        "ثالث منشن يراقبك",
        "رابع منشن خروف"
    ]

    const pickRandom = list => list[Math.floor(Math.random() * list.length)]

    let message = `
*“${pickRandom(verdaad)}”*
`.trim()

    await conn.sendMessage(m.chat, {
        text: message,
        mentions: [target],
        footer: '> 𝗚𝕠𝕛𝕠 𝔹𝕠𝕥✨',
        buttons: [
            {
                buttonId: '.تاج',
                buttonText: { displayText: '🔄 جرب مرة أخرى' },
                type: 1
            }
        ],
        headerType: 1
    }, { quoted: m })
}

handler.help = ['تاج']
handler.command = /^تاج$/i

handler.tags = ['الترفيه']
export default handler