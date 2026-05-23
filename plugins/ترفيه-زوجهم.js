let R = Math.random
let Fl = Math.floor
let toM = a => '@' + a.split('@')[0]

function getRandom(list, used = []) {
    let p
    do {
        p = list[Fl(R() * list.length)]
    } while (used.includes(p))
    return p
}

let handler = async (m, { groupMetadata, conn }) => {

    const ps = groupMetadata.participants.map(v => v.id)

    if (ps.length < 10) {
        return m.reply('❌ لازم يكون في عدد كبير من الأعضاء')
    }

    let used = []

    let pairs = []

    for (let k = 0; k < 5; k++) {
        let a = getRandom(ps, used)
        used.push(a)

        let b = getRandom(ps, used)
        used.push(b)

        pairs.push([a, b])
    }

    m.react('👄')

    let text = `*✨🌚 نتائج الزواج العشوائي*\n\n`

    pairs.forEach((p, i) => {
        text += `*_(${i + 1}) ${toM(p[0])} ❤️ ${toM(p[1])}_*\n`
    })

    text += `\n*⚠️ الأمر للمزاح فقط*`

    await conn.sendMessage(m.chat, {
        text,
        mentions: used
    }, { quoted: m })
}

handler.help = ["زوجهم"]
handler.command = ["زوجهم"]
handler.group = true

handler.tags = ['الترفيه']
export default handler