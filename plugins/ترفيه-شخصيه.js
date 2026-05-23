let pickRandom = (list) => list[Math.floor(Math.random() * list.length)]

let rates = ['0%','1%','2.9%','6%','12%','20%','27%','35%','41%','49%','54%','60%','66%','73%','78%','84%','92%','93%','94%','96%','98.3%','99.7%','99.9%']

let handler = async (m, { conn, command, text, usedPrefix }) => {

    if (!text) return conn.reply(m.chat, '❗ حط اسم', m)

    let personalidad = `
┏━━°❀❬ *تحليل الشخصية* ❭❀°━━┓
┃
┃ 👤 الاسم : ${text}
┃
┃ 🙂 الأخلاق الكويسة : ${pickRandom(rates)}
┃ 😈 الأخلاق السيئة : ${pickRandom(rates)}
┃ 🧠 الذكاء : ${pickRandom(rates)}
┃ 💪 الشجاعة : ${pickRandom(rates)}
┃ 😨 الجبن : ${pickRandom(rates)}
┃ 🌟 الشهرة : ${pickRandom(rates)}
┃
┃ 🎭 الشخصية : ${pickRandom(['طيب القلب','متكبر','كريم','خجول','فضولي','ذكي','محبوب'])}
┃ 📱 دائماً : ${pickRandom(['موبايل','أنمي','نوم','تفكير','سوشيال ميديا','مشتت'])}
┃
┗━━━━━━━━━━━━━━━━
`.trim()

    await conn.sendButton(m.chat, personalidad, '💫 تحليل عشوائي', null, [
        ['🔄 تحليل جديد', `${usedPrefix}${command} ${text}`]
    ], m)
}

handler.help = ['شخصية <اسم>']
handler.command = /^شخصية|الشخصيه|الشخصية|شخصيه/i

handler.tags = ['الترفيه']
export default handler