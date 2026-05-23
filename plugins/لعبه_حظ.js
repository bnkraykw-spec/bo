let handler = async (m, { conn }) => {
    let user = global.db.data.users[m.sender]
    let time = user.lastluck + 3600000 // انتظار ساعة
    if (new Date - user.lastluck < 3600000) return m.reply(`*⏳ صبراً يا بطل! يمكنك تجربة حظك مرة كل ساعة.*\n*انتظر المتبقي:* [ ${Math.floor((time - new Date()) / 60000)} دقيقة ]`)

    let results = [
        { msg: "ربحت كنز الأدميرال! 🏆", xp: 5000 },
        { msg: "وجدت محفظة ضائعة 💰", xp: 1000 },
        { msg: "حظ سيء.. هجم عليك القراصنة 🏴‍☠️", xp: -500 },
        { msg: "هدية بسيطة من يوتا بوت 🤖", xp: 200 },
        { msg: "لا شيء اليوم.. حاول لاحقاً 🍃", xp: 0 }
    ]

    let res = results[Math.floor(Math.random() * results.length)]
    user.exp += res.xp
    user.lastluck = new Date * 1
    
    m.reply(`*🎰 نـتـيـجـة عـجـلـة الـحـظ:*\n\n*${res.msg}*\n*الـتـأثـيـر:* [ ${res.xp >= 0 ? '+' : ''}${res.xp} XP ]\n*رصيدك الحالي:* [ ${user.exp} ]`)
}
handler.help = ['حظ']
handler.command = /^(حظ)$/i
handler.group = true
handler.tags = ['الألعاب']
export default handler
