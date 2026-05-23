let handler = m => m
handler.before = async function (m, { isOwner }) {
    if (!m.isGroup || isOwner) return true
    let chat = global.db.data.chats[m.chat]
    if (!chat.antifake) return true

    // طرد أي رقم لا يبدأ بكود عربي (مثلاً يسمح بـ 20 مصر، 966 السعودية، إلخ)
    // يمكنك تعديل الأكواد المسموحة هنا
    if (!m.sender.startsWith('20') && !m.sender.startsWith('966') && !m.sender.startsWith('965')) {
        await this.reply(m.chat, `*🚫 الأرقام الوهمية/الأجنبية ممنوعة في هذه النقابة.*`, m)
        await this.groupParticipantsUpdate(m.chat, [m.sender], 'remove')
        return false
    }
    return true
}
handler.tags = ['النقابة والحماية']
export default handler