import { downloadContentFromMessage } from '@whiskeysockets/baileys';

let handler = async (m, { conn, usedPrefix, command }) => {
    // 1. التحقق مما إذا كان المستخدم قد رد على حالة
    if (!m.quoted) return m.reply('*قم بالرد على الحالة التي أعجبتك واكتب "ملكي"*');
    
    // 2. التأكد أن الرسالة المقتبسة هي "حالة" (status@broadcast)
    if (m.quoted.chat !== 'status@broadcast') return m.reply('*هذا الأمر يعمل فقط عند الرد على حالات الواتساب!*');

    try {
        let q = m.quoted;
        let mime = (q.msg || q).mimetype || '';
        let messageType = q.mtype.replace(/Message/gi, '');
        
        // جلب معرف صاحب الحالة (الرقم)
        // في حالات الواتساب، يكون الرقم موجوداً في حقل m.quoted.sender
        let target = m.quoted.sender;

        await m.react('📤');

        if (/image|video|audio/.test(mime)) {
            // تحميل الوسائط من الحالة
            let img = await q.download();
            let caption = q.text || ''; // النص المكتوب على الحالة

            // 3. إرسال الوسائط إلى صاحب الحالة في شات الخاص
            await conn.sendMessage(target, { 
                [messageType]: img, 
                caption: caption 
            });

            await m.react('✅');
            await m.reply(`*سـحـر الـاسـتـدعـاء 🎖️*`);

        } else if (q.text) {
            // إذا كانت الحالة نصية فقط، نرسلها كنص
            await conn.sendMessage(target, { text: q.text });
            await m.react('✅');
            await m.reply(`*سـحـر الـنـصـوص 🎖️*`);
        } else {
            await m.reply('*نوع الحالة غير مدعوم!*');
        }

    } catch (e) {
        console.error(e);
        await m.reply('*حدث خطأ أثناء محاولة إرسال الحالة، قد يكون الشخص قام بحذفها أو أن البوت فقد الاتصال.*');
    }
};

handler.help = ['ملكي'];
handler.tags = ['tools'];
handler.command = ['ملكي', 'take']; 

export default handler;