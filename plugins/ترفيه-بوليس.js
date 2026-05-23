let handler = async (m, { conn }) => {

    const who = m.quoted
        ? m.quoted.sender
        : m.mentionedJid && m.mentionedJid[0]
        ? m.mentionedJid[0]
        : m.fromMe
        ? conn.user.jid
        : m.sender

    let avatar
    try {
        avatar = await conn.profilePictureUrl(who, 'image')
    } catch {
        avatar = 'https://telegra.ph/file/d1e32c48ec245ba4e8943.jpg'
    }

    let url = `https://some-random-api.com/canvas/lolice?avatar=${encodeURIComponent(avatar)}`

    await conn.sendFile(
        m.chat,
        url,
        'lolice.png',
        '*🚔 أنت الآن تحت التحقيق 👮‍♂️*',
        m
    )
}

handler.help = ['بوليس']
handler.command = /^(بوليس)$/i

handler.tags = ['الترفيه']
export default handler