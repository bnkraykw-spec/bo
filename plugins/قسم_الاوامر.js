import { generateWAMessageFromContent } from '@whiskeysockets/baileys';
import moment from 'moment-timezone';

const handler = async (m, { conn, usedPrefix, command }) => {
    // إعدادات الوقت
    let d = new Date(new Date() + 3600000);
    let locale = 'ar';
    let date = d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
    
    let taguser = '@' + m.sender.split("@s.whatsapp.net")[0];

    // التفاعل الملكي
    await conn.sendMessage(m.chat, { react: { text: '🔱', key: m.key } });

    // نص الجسد المزخرف
    let decoratedBody = `
*╭━─━─≪ ✨ ≫─━─━─╮*
       *قـائـمـة أوامـر 𝕐𝕦𝕥𝕒 𝔹𝕠ت*
*╰━─━─≪ ✨ ≫─━─━─╯*

*👋🏻 أهلاً بك يا أدميرال:* ${taguser}
*📅 التاريخ:* ${date}
*🤖 الـنـظـام:* الإصـدار الـمـلـكـي 𝟚𝟘𝟚𝟞

*❆━━━━═⏣⊰✨⊱⏣═━━━━❆*
   *استخدم القائمة بالأسفل للتنقل*
*❆━━━━═⏣⊰✨⊱⏣═━━━━❆*`

    // إنشاء رسالة القائمة التفاعلية
    conn.relayMessage(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: {
                    body: {
                        text: decoratedBody.trim()
                    },
                    footer: {
                        text: '『 𝕐𝕦𝕥𝕒 𝕊𝕪𝕤𝕥ｴ𝕞 𝔸𝕕𝕞𝕚𝕟𝕚𝕤𝕥𝕣𝕒𝕥批 』'
                    },
                    header: {
                        title: '👑 *نـظـام الـتـحـكـم الـعـالـمـي*',
                        hasMediaAttachment: false 
                    },
                    nativeFlowMessage: {
                        buttons: [
                            {
                                name: 'single_select',
                                buttonParamsJson: JSON.stringify({
                                    title: '『᯼ قـائـمـة الأقـسـام الـكـبـرى 』',
                                    sections: [
                                        {
                                            title: '🛡️ أقـسـام الـقـيـادة والـسـيـطـرة',
                                            rows: [
                                                { header: '👑 الإدارة والتحكم', title: '💻┊「قـسـم_الـمـطـور」', id: `${usedPrefix}قسم_المطور` },
                                                { header: '🎖️ الرتب والأنظمة', title: '🔝┊「قـسـم_الـتـطـويـر」', id: `${usedPrefix}قسم_التطوير` }
                                            ]
                                        },
                                        {
                                            title: '🌟 أقـسـام الـمـحـتـوى والـخـدمـات',
                                            rows: [
                                                { header: '🕌 الإيمانيات والقرآن', title: '📿┊「قـسـم_الـديـن」', id: `${usedPrefix}قسم_الدين` },
                                                { header: '🧠 الذكاء الاصطناعي', title: '🏅┊「قـسـم_الـذكـاء」', id: `${usedPrefix}قسم_الذكاء` },
                                                { header: '💬 إدارة المجموعات', title: '📢┊「قـسـم_الـجـروبات」', id: `${usedPrefix}قسم_الجروبات` },
                                                { header: '✍️ الاقتباسات والعبارات', title: '📝┊「قـسـم_الـكـلـمـات」', id: `${usedPrefix}قسم_الكلمات` },
                                                { header: '✨ زخرفة النصوص', title: '🖌️┊「قـسـم_الـزخـرفـة」', id: `${usedPrefix}قسم_الزخرفه` },
                                                { header: '🛠️ حقيبة الأدوات العامة', title: '🧰┊「قـسـم_الأدوات」', id: `${usedPrefix}قسم_الادوات` }
                                            ]
                                        },
                                        {
                                            title: '🎮 أقـسـام الـتـرفـيـه والـتـفـاعـل',
                                            rows: [
                                                { header: '🎲 الألعاب والتحديات', title: '🕹️┊「قـسـم_الألـعـاب」', id: `${usedPrefix}قسم_الالعاب` },
                                                { header: '📈 الفعاليات والتسلية', title: '🎰┊「قـسـم_الـتـرفـيـه」', id: `${usedPrefix}قسم_الترفيه` },
                                                { header: '⚙️ أوامر المطور البرمجية', title: '🖥️┊「قـسـم_الـبـرمـجـة」', id: `${usedPrefix}قسم_البرمجه` },
                                                { header: '💾 حفظ واسترجاع الوسائط', title: '📦┊「قـسـم_الـحـفـظ」', id: `${usedPrefix}قسم_الحفظ` },
                                                { header: '🔄 تحويل الوسائط والملصقات', title: '🎨┊「قـسـم_الـتـحـويـل」', id: `${usedPrefix}قسم_التحويل` }
                                            ]
                                        }
                                    ]
                                })
                            },
                            {
                                name: "quick_reply",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "『 الـمـطـور 👑 』",
                                    id: `${usedPrefix}المطور`
                                })
                            },
                            {
                                name: "cta_url",
                                buttonParamsJson: JSON.stringify({
                                    display_text: "『 قـنـاة الـنـظـام 📢 』",
                                    url: "https://t.me/bot_Gojo" 
                                })
                            }
                        ]
                    }
                }
            }
        }
    }, {});
};

handler.help = ['menu'];
handler.tags = ['main'];
handler.command = /^(اوامر|الاوامر|منيو|menu|امر)$/i;

export default handler;