let handler = async (m, { conn, text }) => {

    if (!text) {
        return m.reply('❌ اكتب اسم الشخص مثال: .انحرافي احمد')
    }

    let percentage = Math.floor(Math.random() * 100)

    let stupidity = `
*┃❐━═━═✦◈❨🔞❩◈✦═━═━❐┃*
*⏎┇نسبة انحراف ${text} هي ${percentage}% ┇☞*
*⏎┇طـــول عــمـــرك مـــحـــتــرم وانــا عــارف┇➥*
*┃❐━═━═✦◈❨🔞❩◈✦═━═━❐┃*
`.trim()

    await conn.sendMessage(m.chat, {
        text: stupidity,
        mentions: [m.sender]
    }, { quoted: m })
}

handler.help = ['انحرافي']
handler.command = /^(انحرافي)$/i

handler.tags = ['الترفيه']
export default handler