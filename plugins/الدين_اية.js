import fetch from 'node-fetch'

let handler = async (m, { conn, usedPrefix, command }) => {
    // ريأكشن القرآن
    await conn.sendMessage(m.chat, { react: { text: '📖', key: m.key } })

    try {
        // جلب آية عشوائية من API القرآن الكريم (بين 1 و 6236 آية)
        let randomAyah = Math.floor(Math.random() * 6236) + 1
        let res = await fetch(`https://api.alquran.cloud/v1/ayah/${randomAyah}/ar.alafasy`)
        
        if (!res.ok) throw 'خطأ في الاتصال بالخادم'
        let json = await res.json()
        
        let { text, surah, numberInSurah } = json.data
        
        let message = `
*╭─〔 𝕐𝕦𝕥𝕒 ℚ𝕦𝕣𝕒𝕟 𝕂𝕒𝕣𝕖𝕖𝕞 〕─╼*
*│*
*│ ✨ الـآيـة :*
*│ « ${text} »*
*│*
*│ 📖 الـسـورة : ${surah.name}*
*│ 🔢 رقـم الآيـة : ${numberInSurah}*
*│*
*╰──────────────╼*

*╭─〔 𝕐𝕦𝕥𝕒 𝔹𝕠ت 𝟚𝟘𝟚𝟞 〕─╼*`.trim()

        await conn.reply(m.chat, message, m)

    } catch (e) {
        console.error(e)
        m.reply('*⚠️ حدث خطأ أثناء جلب الآية، يرجى المحاولة لاحقاً.*')
    }
}

handler.help = ['ايه']
handler.command = /^(ايه|آية|آيه)$/i

handler.tags = ['الدين']
export default handler