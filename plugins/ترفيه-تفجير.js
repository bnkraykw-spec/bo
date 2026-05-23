let handler = async (m, { conn, text }) => {

    const response = `
━━━━━━━⬣ 🚀🌌 انفجار كوني للجروب ⬣━━━━━━━
*💫 معلومات الجروب 💫*
*الاسم:* ${text || 'غير محدد'}
*الموقع:* واتساب
*الرمز:* أعضاء المجرة
*الحالة:* نشط كونيًا 🌠
━━━━━━━⬣ 🚀🌌 ⬣━━━━━━━
`.trim()

    const loading = [
        "☠️ تفعيل المحرك الكوني...",
        "🌌 حساب الطاقة...",
        "🚀 بدء الإقلاع...",
        "✨ تم تجهيز النتائج..."
    ]

    let msg = await conn.sendMessage(m.chat, {
        text: "🚀 بدء العملية الكونية..."
    }, { quoted: m })

    for (let i = 0; i < loading.length; i++) {
        await new Promise(r => setTimeout(r, 800))
        await conn.sendMessage(m.chat, {
            text: loading[i],
            edit: msg.key
        })
    }

    await conn.sendMessage(m.chat, {
        text: response
    }, { quoted: m })
}

handler.help = ['تفجير']
handler.command = /^اخترق|اختراق|تفجير$/i

handler.tags = ['الترفيه']
export default handler