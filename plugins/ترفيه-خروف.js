let handler = async (m, { conn, command, text }) => {

    if (!text) {
        return m.reply('*[❗] لازم تعمل منشن للشخص*')
    }

    const target = text.replace('@', '')

    const randomPercent = () => Math.floor(Math.random() * 100)

    let msg = ''

    if (command === 'ورع') {
        msg = `
*${target.toUpperCase()}*
نسبة ورعنته: *${randomPercent()}%*
الله يشفيك 😂
`
    }

    if (command === 'اهبل') {
        msg = `
*${target.toUpperCase()}*
نسبة الهبل: *${randomPercent()}%*
يا ساتر عليك 😭
`
    }

    if (command === 'خروف') {
        msg = `
*${target.toUpperCase()}*
نسبة الخرفنة: *${randomPercent()}%*
يا عم فوق لنفسك 😂
`
    }

    await conn.sendMessage(m.chat, {
        text: msg.trim(),
        mentions: m.mentionedJid || []
    }, { quoted: m })
}

handler.help = ['ورع', 'اهبل', 'خروف']
handler.command = /^(ورع|اهبل|خروف)$/i

handler.tags = ['الترفيه']
export default handler