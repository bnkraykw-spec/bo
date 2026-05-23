let handler = async (m, { conn, text, usedPrefix, command }) => {
    let [num, ...txt] = text.split(' ')
    txt = txt.join(' ')

    if (!num || isNaN(num) || num < 1 || num > 9 || !txt) {
        let helpMsg = `
*╭─〔 𝕐𝕦𝕥𝕒 𝔸𝕣𝕒𝕓𝕚𝕔 𝔻𝕖𝕔𝕠𝕣 〕─╼*
*│*
*│ 💡 الاستخدام:*
*│ ${usedPrefix + command} [الرقم] [النص]*
*│*
*│ ✨ مثال:*
*│ ${usedPrefix + command} 1 يوتا بوت*
*│*
*╰──────────────╼*

*┌─〔 🖌️ أنماط تشكيل الحروف 〕──╼*
*│ ⋄ 1 ⩺  تـطـوِيـل مـنـتـظـم*
*│ ⋄ 2 ⩺  تـشـكـيـل كـثـيـف*
*│ ⋄ 3 ⩺  زخـرفـة نـقـاط*
*│ ⋄ 4 ⩺  تـطـوِيـل بـالـحـركـات*
*│ ⋄ 5 ⩺  نـمـط الـمـوجـة*
*│ ⋄ 6 ⩺  الـتـفـكـيـك الـفـنـي*
*│ ⋄ 7 ⩺  زخـرفـة الـخـطـوط*
*│ ⋄ 8 ⩺  نـمـط الـتـاج الـعلوي*
*│ ⋄ 9 ⩺  الـزخـرفـة الـشـامـلـة*
*└──────────────╼*`.trim()
        return m.reply(helpMsg)
    }

    const decorateArabic = (str, type) => {
        const harakat = ['ً', 'ٌ', 'ٍ', 'َ', 'ُ', 'ِ', 'ّ', 'ْ', 'ٰ'];
        const decorateChars = ['ـ', 'ــ', 'ـــ'];
        
        switch(parseInt(type)) {
            case 1: // تطويل منتظم
                return str.split('').join('ـ');
            case 2: // تشكيل كثيف
                return str.split('').map(c => c + harakat[Math.floor(Math.random() * harakat.length)]).join('');
            case 3: // زخرفة مع مدات عشوائية
                return str.split('').map(c => c + (Math.random() > 0.5 ? 'ـ' : '')).join('ـ');
            case 4: // تطويل وحركات
                return str.split('').map(c => c + 'ـ' + harakat[Math.floor(Math.random() * harakat.length)]).join('');
            case 5: // نمط متدرج
                return str.split('').join(' ✨ ');
            case 6: // تفكيك
                return str.split('').join(' • ');
            case 7: // تداخل
                return `ـَّـ ${str.split('').join('ـ')} ـَّـ`;
            case 8: // تاج
                return ` ۩ ${str} ۩ `;
            case 9: // النمط الاحترافي (مزيج)
                return str.split('').map(c => c + '  ✨ ' + harakat[Math.floor(Math.random() * harakat.length)]).join('ـ');
            default:
                return str;
        }
    }

    let decoratedText = decorateArabic(txt, num)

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
                                    display_text: "نسخ الزخرفة العربية 📋",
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

handler.help = ['عربي <رقم> <نص>']
handler.command = /^(عربي)$/i

handler.tags = ['الزخرفة']
export default handler