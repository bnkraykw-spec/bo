const handler = async (m, { conn }) => {

    // ضع رابط صورتك هنا بين علامتي التنصيص
    let imageUrl = 'https://files.catbox.moe/esoz0z.jpg' 

    await conn.sendMessage(m.chat, { 
        image: { url: imageUrl }, 
        caption: `*✅ تـم الـتـشغيل بنجاح!*\n\n*𝗬𝘂𝘁𝗮 𝗢𝗸𝗸𝗼𝘁𝘀𝘂 - 𝗣𝘂𝗿𝗲 𝗟𝗼𝘃𝗲* 💍` 
    }, { quoted: m })

}

handler.help = ['جرب']
handler.command = ['جرب', 'test'] // يمكنك تغيير الأوامر هنا

handler.tags = ['الأدوات']
export default handler