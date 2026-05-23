let handler = async (m, { conn, args }) => {
    let target = m.sender
    let users = global.db.data.users[target]
    let amount = args[0]

    if (!amount || isNaN(amount) || amount <= 0) return m.reply('*⚠️ سيدي الأدميرال، حدد مبلغ الرهان!*\nمثال: *.رهان 100*')
    if (users.exp < amount) return m.reply(`*❌ رصيدك لا يكفي! رصيدك الحالي: [ ${users.exp} ] نقطة.*`)

    let lucky = Math.random() < 0.5 // نسبة الفوز 50%
    if (lucky) {
        users.exp += amount * 1 // يربح ضعف المبلغ
        m.reply(`*💰 رهان ناجح!*\n*لقد ضاعفت نقاطك وربحت:* [ ${amount} ]\n*رصيدك الآن:* [ ${users.exp} ]`)
    } else {
        users.exp -= amount
        m.reply(`*💸 للأسف، خسر الرهان..*\n*تم سحب:* [ ${amount} ] *من نقاطك.*\n*رصيدك الآن:* [ ${users.exp} ]`)
    }
}
handler.help = ['رهان']
handler.command = /^(رهان)$/i
handler.group = true
handler.tags = ['الألعاب']
export default handler
