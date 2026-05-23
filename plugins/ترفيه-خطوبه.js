let toM = a => '@' + a.split('@')[0]

async function handler(m, { conn, groupMetadata }) {

    const ps = groupMetadata.participants.map(v => v.id)

    if (ps.length < 2) {
        return m.reply('❌ لازم يكون فيه أكثر من شخص في الجروب')
    }

    const a = ps[Math.floor(Math.random() * ps.length)]
    let b

    do {
        b = ps[Math.floor(Math.random() * ps.length)]
    } while (b === a)

    const image = 'https://telegra.ph/file/5033ce0927bd3dc833da0.jpg'

    let caption = `
*🧬 إعلان خطوبة 🧬*

❯💗 الخاطب: ${toM(a)}
❯🥹 المخطوبة: ${toM(b)}

*🎉 مبروك عليهم! لا تنسوا التهاني 😂*

> الأمر للمزاح فقط
`.trim()

    await conn.sendFile(m.chat, image, 'image.jpg', caption, m, false, {
        mentions: [a, b]
    })
}

handler.help = ['اخطب']
handler.command = /^(اخطب|خطوبه)$/i
handler.group = true

handler.tags = ['الترفيه']
export default handler