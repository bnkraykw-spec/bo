let handler = async (m, { groupMetadata }) => {

    const ps = groupMetadata.participants.map(v => v.id)

    if (ps.length < 2) {
        return m.reply('❌ لازم يكون فيه أكثر من شخص في الجروب')
    }

    const a = ps[Math.floor(Math.random() * ps.length)]
    let b

    do {
        b = ps[Math.floor(Math.random() * ps.length)]
    } while (b === a)

    const toM = a => '@' + a.split('@')[0]

    let text = `
▣──────────────────
│
*💗✨ أكثر واحد هنا بيبيض عليك البيض ده*
▣─❧ ${toM(a)}
│
▣──────────────────
`.trim()

    await m.reply(text, null, {
        mentions: [a]
    })
}

handler.help = ['بيبضني']
handler.command = ['بيبضني']
handler.group = true

handler.tags = ['الترفيه']
export default handler