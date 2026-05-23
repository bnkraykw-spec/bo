let handler = async (m, { conn, text, usedPrefix, command }) => {
    // التحقق من المدخلات
    let [num, ...txt] = text.split(' ')
    txt = txt.join(' ')

    if (!num || isNaN(num) || num < 1 || num > 9 || !txt) {
        let helpMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔻𝕖𝕔𝕠𝕣 ℍ𝕖𝕝𝕡 〕─╼*
*│*
*│ 💡 الاستخدام الصحيح:*
*│ ${usedPrefix + command} [الرقم] [النص]*
*│*
*│ ✨ مثال:*
*│ ${usedPrefix + command} 2 Yuta Bot*
*│*
*╰──────────────╼*

*┌─〔 🖌️ الأنماط المتاحة 〕──╼*
*│ ⋄ 1 ⩺ 𝕐𝕦𝕥𝕒 𝔹𝕠𝕥 (مفرغ)*
*│ ⋄ 2 ⩺ 𝗬𝕒𝘁𝕠 𝗕𝕠𝘁 (عريض مفرغ)*
*│ ⋄ 3 ⩺ 𝘠𝘶𝘵𝘢 𝘉𝘰𝘵 (مائل)*
*│ ⋄ 4 ⩺ 𝙔𝙪𝙩𝙖 𝘽𝙤𝙩 (عريض مائل)*
*│ ⋄ 5 ⩺ 𝚈𝚞𝚝𝚊 𝙱𝚘𝚝 (آلة كاتبة)*
*│ ⋄ 6 ⩺ Ⓨⓤⓣⓐ Ⓑⓞⓣ (دوائر)*
*│ ⋄ 7 ⩺ 𝔜𝔲𝔱𝔞 𝔅𝔬𝔱 (قوطي)*
*│ ⋄ 8 ⩺ 𝓨𝓿𝓽𝓪 𝓑𝓸𝓽 (يدوي عريض)*
*│ ⋄ 9 ⩺ Yᴜᴛᴀ Bᴏᴛ (أحرف صغيرة)*
*└──────────────╼*`.trim()
        return m.reply(helpMsg)
    }

    // وظيفة تحويل النصوص
    const styles = {
        1: (t) => t.replace(/[a-zA-Z]/g, v => { const c = v.charCodeAt(0); return String.fromCodePoint(c >= 65 && c <= 90 ? 0x1D538 + c - 65 : 0x1D552 + c - 97) }),
        2: (t) => t.replace(/[a-zA-Z]/g, v => { const c = v.charCodeAt(0); return String.fromCodePoint(c >= 65 && c <= 90 ? 0x1D5D4 + c - 65 : 0x1D552 + c - 97) }),
        3: (t) => t.replace(/[a-zA-Z]/g, v => { const c = v.charCodeAt(0); return String.fromCodePoint(c >= 65 && c <= 90 ? 0x1D434 + c - 65 : 0x1D44E + c - 97) }),
        4: (t) => t.replace(/[a-zA-Z]/g, v => { const c = v.charCodeAt(0); return String.fromCodePoint(c >= 65 && c <= 90 ? 0x1D468 + c - 65 : 0x1D482 + c - 97) }),
        5: (t) => t.replace(/[a-zA-Z]/g, v => { const c = v.charCodeAt(0); return String.fromCodePoint(c >= 65 && c <= 90 ? 0x1D670 + c - 65 : 0x1D68A + c - 97) }),
        6: (t) => t.replace(/[a-zA-Z]/g, v => { const c = v.charCodeAt(0); return String.fromCodePoint(c >= 65 && c <= 90 ? 0x24B6 + c - 65 : 0x24D0 + c - 97) }),
        7: (t) => t.replace(/[a-zA-Z]/g, v => { const c = v.charCodeAt(0); return String.fromCodePoint(c >= 65 && c <= 90 ? 0x1D504 + c - 65 : 0x1D51E + c - 97) }),
        8: (t) => t.replace(/[a-zA-Z]/g, v => { const c = v.charCodeAt(0); return String.fromCodePoint(c >= 65 && c <= 90 ? 0x1D4D0 + c - 65 : 0x1D4EA + c - 97) }),
        9: (t) => t.toLowerCase().replace(/[a-z]/g, v => "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ"["abcdefghijklmnopqrstuvwxyz".indexOf(v)])
    }

    let decoratedText = styles[num](txt)

    // إرسال النتيجة مع زر النسخ
    await conn.relayMessage(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: {
                    body: { text: `*╭─〔 𝕐𝕦𝕥𝕒 ℝ𝕖𝕤𝕦𝕝𝕥 〕─╼*\n*│*\n*│ 🎨 النمط : ${num}*\n*│ ✨ النتيجة :* \`${decoratedText}\`\n*│*\n*╰──────────────╼*` },
                    footer: { text: "『 𝕐𝕦𝕥𝕒 𝔹𝕠𝕥 』" },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: "cta_copy",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "نسخ الزخرفة 📋",
                                    copy_code: decoratedText
                                })
                            }
                        ]
                    }
                }
            }
        }
    }, { quoted: m })
}

handler.help = ['زخرفه <رقم> <نص>']
handler.command = /^(زخرفة|زخرفه)$/i

handler.tags = ['الزخرفة']
export default handler