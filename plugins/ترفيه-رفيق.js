let toM = a => '@' + a.split('@')[0]

let handler = async (m, { groupMetadata }) => {

    const ps = groupMetadata.participants.map(v => v.id)

    const a = ps[Math.floor(Math.random() * ps.length)]
    let b

    do {
        b = ps[Math.floor(Math.random() * ps.length)]
    } while (b === a)

    let user = m.sender

    let text = `
@${user.split('@')[0]} توأمك الروحي هو 👉 ${toM(b)}
`.trim()

    await m.reply(text, null, {
        mentions: [user, b]
    })
}

handler.command = ['سولميت', 'رفيق']
handler.group = true

handler.tags = ['الترفيه']
export default handler