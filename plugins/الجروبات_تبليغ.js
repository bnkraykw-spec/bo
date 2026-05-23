import baileys from '@whiskeysockets/baileys';
const { generateWAMessageFromContent, proto } = baileys;

let handler = async (m, { conn, text, usedPrefix, command }) => {
    // رقم المطور الذي سيستلم البلاغات والتقييمات
    const developerJid = '201500813008@s.whatsapp.net';

    // 1. إذا كتب المستخدم نصاً بعد الأمر (مثال: .بلاغ البوت الفرعي لا يستجيب)
    if (text) {
        await m.react('⌛');
        
        // إعداد رسالة البلاغ الموجهة للمطور
        let reportToDev = `
*╭━━━─━─≪ 🛑 بـلاغ جـديـد ≫─━─━━━╮*

*👤 المرسل:* @${m.sender.split('@')[0]}
*🏢 من جروب:* ${m.isGroup ? m.metadata?.subject || 'محادثة خاصة' : 'محادثة خاصة'}
*💬 نص البلاغ:*
> ${text}

*╰━━━─━─≪ ✦ ≫─━─━━━╯*
        `.trim();

        // إرسال البلاغ إلى المطور مباشرة
        await conn.sendMessage(developerJid, {
            text: reportToDev,
            mentions: [m.sender]
        });

        await m.react('✅');
        return m.reply('*✅ تم إرسال بلاغك بنجاح إلى المطور. شكرًا لتعاونك!*');
    }

    // 2. إذا لم يكتب نصاً، يرسل البوت رسالة التقييم التفاعلية
    await m.react('📝');

    let msg = generateWAMessageFromContent(m.chat, {
        viewOnceMessage: {
            message: {
                interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                    body: proto.Message.InteractiveMessage.Body.create({
                        text: `*╭━━━─━─≪ 📊 تـقـيـيـم الـبـوت ≫─━─━━━╮*\n\n*مرحباً بك عزيزي المستخدم 🤍*\n*يرجى تقييم تجربتك للبوت الفرعي من 10.*\n\n*💡 إذا واجهتك أي مشكلة أو كان التقييم ضعيفاً، يمكنك كتابة بلاغ مباشرة عن طريق الرد على هذه الرسالة أو استخدام:*\n> \`${usedPrefix + command} نص المشكلة\`\n\n*╰━━━─━─≪ ✦ ≫─━─━━━╯*`
                    }),
                    footer: proto.Message.InteractiveMessage.Footer.create({
                        text: "R A I K O  S Y N D I C A T E"
                    }),
                    header: proto.Message.InteractiveMessage.Header.create({
                        hasMediaAttachment: false
                    }),
                    nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                        buttons: [
                            {
                                name: "single_select",
                                buttonParamsJson: JSON.stringify({
                                    title: "⭐ اختر التقييم",
                                    sections: [{
                                        title: "قيم تجربتك من 10",
                                        rows: [
                                            { header: "ممتاز جداً 🔥", title: "10/10", id: "rate_10" },
                                            { header: "ممتاز ✨", title: "9/10", id: "rate_9" },
                                            { header: "جيد جداً ⚡", title: "8/10", id: "rate_8" },
                                            { header: "جيد ❄️", title: "7/10", id: "rate_7" },
                                            { header: "مقبول 🛠️", title: "6/10", id: "rate_6" },
                                            { header: "ضعيف ⚠️", title: "5/10 أو أقل", id: "rate_5" }
                                        ]
                                    }]
                                })
                            }
                        ]
                    })
                })
            }
        }
    }, { quoted: m });

    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id });
};

// --- الاستماع لردود أزرار التقييم التلقائية وإرسالها للمطور ---
handler.before = async function (m, { conn }) {
    const developerJid = '201500813008@s.whatsapp.net';
    
    // التحقق من أن الرسالة القادمة هي استجابة لزر التقييم
    if (m.message && m.message.buttonsResponseMessage) {
        let id = m.message.buttonsResponseMessage.selectedButtonId;
        if (id && id.startsWith('rate_')) {
            let rating = id.split('_')[1];
            await m.reply(`*💖 شكراً لك على تقييمك (${rating}/10)! تم نقل رأيك للمطور بنجاح.*`);
            
            // إرسال التقييم للمطور
            await conn.sendMessage(developerJid, {
                text: `*📊 تقييم جديد للبوت الفرعي!*\n\n*👤 المستخدم:* @${m.sender.split('@')[0]}\n*⭐ التقييم:* ${rating}/10`,
                mentions: [m.sender]
            });
        }
    }
};

handler.help = ['ابلاغ', 'تقييم'];
handler.tags = ['tools', 'info'];
handler.command = /^(ابلاغ|إبلاغ|بلاغ|تقييم|تقيم)$/i;

export default handler;