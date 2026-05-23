let handler = async (m, { groupMetadata }) => {

    const ps = groupMetadata.participants.map(v => v.id)

    if (ps.length < 2) {
        return m.reply('❌ لازم يكون فيه أكثر من شخص في الجروب')
    }

    const a = ps[Math.floor(Math.random() * ps.length)]

    const toM = id => '@' + id.split('@')[0]

    let text = `
▣──────────────────
│
*هذا الشخص بيكرهك 🙄💔*
▣─❧ ${toM(a)}
│
▣──────────────────
`.trim()

    await m.reply(text, null, {
        mentions: [a]
    })
}

handler.help = ['بيكرهني']
handler.command = ['بيكرهني']
handler.group = true

handler.tags = ['الترفيه']
export default handler