let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `*⚠️ يرجى كتابة النص الذي تريد تلوينه*\n*مثال: ${usedPrefix + command} Yuta Bot*`

    const colorify = (txt) => {
        return {
            // 1. النص الأزرق مع إضافة فاصل لمنع ظهور الأعلام
            blue: txt.split('').map(v => {
                const c = v.charCodeAt(0)
                let char = v
                if (c >= 65 && c <= 90) char = String.fromCodePoint(0x1F1E6 + c - 65)
                else if (c >= 97 && c <= 122) char = String.fromCodePoint(0x1F1E6 + c - 97)
                return char + '\u200B' // إضافة فاصل غير مرئي هنا
            }).join(''),
            
            // 2. النص الأحمر (أيقونات الحروف)
            red: txt.toLowerCase().split('').map(v => {
                const redChars = {
                    'a': '🅰', 'b': '🅱', 'c': '🅲', 'd': '🅳', 'e': '🅴', 'f': '🅵', 'g': '🅶', 'h': '🅷', 'i': '🅸', 'j': '🅹', 'k': '🅺', 'l': '🅻', 'm': '🅼', 'n': '🅽', 'o': '🅾', 'p': '🅿', 'q': '🆀', 'r': '🆁', 's': '🆂', 't': '🆃', 'u': '🆄', 'v': '🆅', 'w': '🆆', 'x': '🆇', 'y': '🆈', 'z': '🆉'
                }
                return redChars[v] || v
            }).join(''),

            // 3. النص الأسود (دوائر)
            black: txt.toLowerCase().split('').map(v => {
                const blackChars = {
                    'a': 'ⓐ', 'b': 'ⓑ', 'c': 'ⓒ', 'd': 'ⓓ', 'e': 'ⓔ', 'f': 'ⓕ', 'g': 'ⓖ', 'h': 'ⓗ', 'i': 'ⓘ', 'j': 'ⓙ', 'k': 'ⓚ', 'l': 'ⓛ', 'm': 'ⓜ', 'n': 'ⓝ', 'o': 'ⓞ', 'p': 'ⓟ', 'q': 'ⓠ', 'r': 'ⓡ', 's': 'ⓢ', 't': 'ⓣ', 'u': 'ⓤ', 'v': 'ⓥ', 'w': 'ⓦ', 'x': 'ⓧ', 'y': 'ⓨ', 'z': 'ⓩ'
                }
                return blackChars[v] || v
            }).join('')
        }
    }

    let results = colorify(text)
    
    let message = `
*╭─〔 𝕐𝕦𝕥𝕒 ℂ𝕠𝕝𝕠𝕣 𝕋𝕖𝕩𝕥 〕─╼*
*│*
*│ 👤 الـنـص الأصـلـي : ${text}*
*│ ✨ اضغط على الزر لنسخ اللون*
*│*
*╰──────────────╼*

*🔵 الأزرق :* \`${results.blue}\`

*🔴 الأحـمـر :* \`${results.red}\`

*⚫ الأسـود :* \`${results.black}\`

*╭─〔 𝕐𝕦𝕥𝕒 𝔹𝕠ت 𝟚𝟘𝟚𝟞 〕─╼*`.trim()

    await conn.relayMessage(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: {
                    body: { text: message },
                    footer: { text: "『 𝕐𝕦𝕥𝕒 𝔹𝕠𝕥 』" },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: "cta_copy",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "نسخ الأزرق 🔵",
                                    copy_code: results.blue
                                })
                            },
                            {
                                name: "cta_copy",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "نسخ الأحمر 🔴",
                                    copy_code: results.red
                                })
                            },
                            {
                                name: "cta_copy",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "نسخ الأسود ⚫",
                                    copy_code: results.black
                                })
                            }
                        ]
                    }
                }
            }
        }
    }, { quoted: m })
}

handler.help = ['نص_ملون']
handler.command = /^(نص_ملون|ملون)$/i

handler.tags = ['الزخرفة']
export default handler