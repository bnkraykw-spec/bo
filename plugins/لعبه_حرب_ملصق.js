let handler = async (m, { conn }) => {
    conn.stwar = conn.stwar || {}
    if (m.chat in conn.stwar) return m.reply('*⚠️ الحرب قائمة بالفعل!*')

    m.reply('*⚔️ بدأت حرب الملصقات!*\n*أول شخص يرسل أي ملصق (Sticker) الآن سيفوز بـ 300 نقطة!*')
    
    conn.stwar[m.chat] = true
}

handler.before = async (m, { conn }) => {
    conn.stwar = conn.stwar || {}
    if (!conn.stwar[m.chat] || !m.message.stickerMessage) return
    
    let poin = 300
    global.db.data.users[m.sender].exp += poin
    m.reply(`*🏆 فوز ساحق!*\n*أنت أسرع واحد أرسل ملصق وربحت:* [ ${poin} XP ]`)
    
    delete conn.stwar[m.chat]
}
handler.command = /^حرب_الملصقات$/i
handler.tags = ['الألعاب']
export default handler
