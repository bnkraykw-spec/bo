import { generateWAMessageFromContent } from '@whiskeysockets/baileys';

const handler = async (m, { conn, usedPrefix }) => {
    // التفاعل برمز تعبيري ملكي
    await conn.sendMessage(m.chat, { react: { text: '⚡', key: m.key } });

    let taguser = '@' + m.sender.split("@s.whatsapp.net")[0];
    
    let messageText = `
*╭━─━─≪ ✨ ≫─━─━─╮*
     *أهـلاً بـك في نـظـام الـتـحـكـم*
*╰━─━─≪ ✨ ≫─━─━─╯*

*👋🏻 مرحـباً بك يا أدميرال:* ${taguser}
*🤖 غـيـلـد RAIKO يرحب بك دائماً.*

*❆━━━━═⏣⊰✨⊱⏣═━━━━❆*
   *اختر من الأزرار بالأسفل للتنقل السريع*
*❆━━━━═⏣⊰✨⊱⏣═━━━━❆*
`.trim();

    // إنشاء رسالة الأزرار التفاعلية السريعة (4 أزرار)
    conn.relayMessage(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: {
                    body: {
                        text: messageText
                    },
                    footer: {
                        text: '『 𝕐𝕦𝕥𝕒 𝕊𝕪𝕤𝕥ｴ𝕞 𝔸𝕕𝕞𝕚𝕟𝕚𝕤𝕥𝕣𝕒𝕥批 』'
                    },
                    header: {
                        title: '👑 *الـوصـول الـسـريـع*',
                        hasMediaAttachment: false 
                    },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "🧠 قسم الذكاء",
                                    id: `${usedPrefix}قسم_الذكاء`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "📜 قسم الأوامر",
                                    id: `${usedPrefix}منيو`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "🕌 قسم الدين",
                                    id: `${usedPrefix}قسم_الدين`
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "👑 المطور",
                                    id: `${usedPrefix}المطور`
                                })
                            }
                        ]
                    }
                }
            }
        }
    }, {});
};

handler.help = ['أزرار', 'التحكم'];
handler.tags = ['main'];
// يستجيب لـ .ازرار أو .أزرار أو .التحكم
handler.command = /^(ازرار|بوت|التحكم|تحكم)$/i;

export default handler;