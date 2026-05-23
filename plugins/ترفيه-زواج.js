let toM = a => '@' + a.split('@')[0]

let handler = async (m, { groupMetadata }) => {

    const ps = groupMetadata.participants.map(v => v.id)

    const a = ps[Math.floor(Math.random() * ps.length)]
    let b

    do {
        b = ps[Math.floor(Math.random() * ps.length)]
    } while (b === a)

    let text = `
💍 *مبروك الزواج العشوائي!*

${toM(a)} 🤍 ${toM(b)}

🥳 ألف مبروك للعريس والعروسة
`.trim()

    await m.reply(text, null, {
        mentions: [a, b]
    })
}

handler.command = ['زواج', 'formarpareja']
handler.group = true

handler.tags = ['الترفيه']
export default handler