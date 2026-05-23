let handler = m => m
handler.before = async function (m, { isAdmin, isBotAdmin, isOwner }) {
    if (m.isBaileys || m.fromMe || !m.isGroup || isAdmin || isOwner) return true
    let chat = global.db.data.chats[m.chat]
    if (!chat.antispam) return true

    let user = global.db.data.users[m.sender]
    if (!user.warn) user.warn = 0

    // كشف التكرار السريع (سبام)
    this.spam = this.spam || {}
    let time = Date.now()
    if (m.sender in this.spam && time - this.spam[m.sender] < 2000) { // أقل من ثانيتين
        user.warn += 1
        if (user.warn >= 5) {
            await this.reply(m.chat, `*🚫 تم طردك بسبب تخطي 5 تحذيرات سبام!*`, m)
            user.warn = 0
            if (isBotAdmin) await this.groupParticipantsUpdate(m.chat, [m.sender], 'remove')
        } else {
            await this.reply(m.chat, `*⚠️ سبام! تحذير (${user.warn}/5)*`, m)
        }
    }
    this.spam[m.sender] = time
    return true
}
handler.tags = ['النقابة والحماية']
export default handler