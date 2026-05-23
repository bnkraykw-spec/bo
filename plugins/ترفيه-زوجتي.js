let toM = a => '@' + a.split('@')[0]

let handler = async (m, { groupMetadata }) => {

    const ps = groupMetadata.participants.map(v => v.id)

    const a = ps[Math.floor(Math.random() * ps.length)]
    let user = m.sender

    let text = `
@${user.split('@')[0]} 😏
روح له 👉 ${toM(a)}
`.trim()

    await m.reply(text, null, {
        mentions: [user, a]
    })
}

handler.command = ['زوجني', 'زوجتي']
handler.group = true

handler.tags = ['الترفيه']
export default handler