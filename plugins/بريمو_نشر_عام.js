let handler = async (m, { conn, text, isROwner, isOwner }) => {
    let isPremium = global.db.data.users[m.sender].premiumTime > 0 || isROwner || isOwner
    if (!isPremium) return m.reply('*⚠️ ميزة مخصصة لمشتركي الـ VIP فقط!*')
    if (!text) return m.reply('*✍️ يرجى كتابة الرسالة التي تريد نشرها للجميع.*')

    let groups = Object.entries(conn.chats).filter(([jid, chat]) => jid.endsWith('@g.us') && chat.isChats && !chat.metadata?.read_only && !chat.metadata?.announce).map(v => v[0])
    
    await m.reply(`*⏳ جاري النشر في ${groups.length} مجموعة...*`)
    
    let broadcastMsg = `
*╭──〔 📢 نـشـر الـنـخـبـة 〕──╮*
*┃*
*┃ 👤 الـمـرسـل :* @${m.sender.split('@')[0]}
*┃ 💬 الـرسـالـة :* ${text}
*┃*
*╰───〔 🥂 𝗚𝗼𝕛𝕠 𝔹𝕠𝕥 〕───╯*`

    for (let id of groups) {
        await conn.sendMessage(id, { text: broadcastMsg, mentions: [m.sender] })
    }
    
    await m.reply('*✅ تمت عملية النشر بنجاح في جميع المجموعات!*')
}

handler.help = ['نشر_عام']
handler.tags = ['premium']
handler.command = /^(نشر_عام|برودكاست_بريمو)$/i

export default handler