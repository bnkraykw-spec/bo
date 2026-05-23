let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `*⚠️ يرجى كتابة النص الذي تريد قلبه*\n*مثال: ${usedPrefix + command} Yuta Bot*`

    // دالة قلب النص
    const reverseText = (txt) => {
        return txt.split('').reverse().join('')
    }

    let reversed = reverseText(text)
    
    let message = `
*╭─〔 𝕐𝕦𝕥𝕒 ℝ𝕖𝕧𝕖𝕣𝕤𝕖 𝕋𝕖𝕩𝕥 〕─╼*
*│*
*│ 👤 الـنـص الأصـلـي : ${text}*
*│ 🔄 الـنـتـيـجـة :* \`${reversed}\`
*│*
*╰──────────────╼*

*╭─〔 𝕐𝕦𝕥𝕒 𝔹𝕠ت 𝟚𝟘𝟚𝟞 〕─╼*`.trim()

    await conn.relayMessage(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: {
                    body: { text: message },
                    footer: { text: "『 𝕐𝕦𝕥𝕒 𝔹𝕠ت 』" },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: "cta_copy",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "نـسـخ الـنـص الـمـقـلـوب 📋",
                                    copy_code: reversed
                                })
                            }
                        ]
                    }
                }
            }
        }
    }, { quoted: m })
}

handler.help = ['قلب']
handler.command = /^(قلب|قلب_النص|reverse)$/i

handler.tags = ['الزخرفة']
export default handler