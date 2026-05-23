// الحد الأقصى: 10 ميجابايت بالبايت
const MAX_USAGE = 10 * 1024 * 1024; 
// مدة الحظر: 24 ساعة بالملي ثانية
const BAN_DURATION = 24 * 60 * 60 * 1000; 

let handler = m => m;

handler.before = async function (m, { conn }) {
    if (!m.sender || m.isBaileys) return;

    // تهيئة البيانات
    if (!global.db.data.users) global.db.data.users = {};
    if (!global.db.data.users[m.sender]) {
        global.db.data.users[m.sender] = {
            banned: false,
            banTime: 0,
            usage: 0
        };
    }

    let user = global.db.data.users[m.sender];

    // 1. فك الحظر التلقائي بعد مرور 24 ساعة
    if (user.banned && (Date.now() - user.banTime >= BAN_DURATION)) {
        user.banned = false;
        user.banTime = 0;
        user.usage = 0; 
        await conn.reply(m.chat, `*🎉 @${m.sender.split('@')[0]} انتهت فترة الحظر وتم تصفير العداد.*`, m, { mentions: [m.sender] });
    }

    // 2. منع استخدام الأوامر إذا كان محظوراً
    if (user.banned) {
        if (m.text && /^[.!#/\\]/.test(m.text)) {
            let timeLeft = BAN_DURATION - (Date.now() - user.banTime);
            let hours = Math.floor(timeLeft / (1000 * 60 * 60));
            let minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            await m.reply(`*❌ أنت محظور من استخدام الأوامر لتجاوزك الحد.*\n\n*⏳ متبقي:* ${hours} ساعة و ${minutes} دقيقة.`);
            return true; // إيقاف تنفيذ الأمر
        }
        return;
    }

    // 3. طريقة مضمونة وموسعة لجلب حجم أي ميديا يتم إرسالها
    let messageType = Object.keys(m.message || {})[0];
    if (!messageType) return;

    let media = m.message[messageType];
    
    // فحص جميع الاحتمالات الممكنة لحجم الملف في Baileys
    let fileSize = media?.fileLength || 
                   media?.message?.imageMessage?.fileLength || 
                   media?.message?.videoMessage?.fileLength || 
                   media?.message?.documentMessage?.fileLength || 
                   media?.message?.audioMessage?.fileLength || 
                   0;

    // تحويل القيمة إلى رقم للتأكد
    fileSize = parseInt(fileSize);

    if (fileSize > 0) {
        user.usage += fileSize;
        
        // طباعة الاستهلاك في التيرمنال (للمراقبة والتأكد)
        console.log(`[مراقب البيانات] المستخدم: ${m.sender} | استهلك الآن: ${(fileSize / (1024 * 1024)).toFixed(2)} MB | الإجمالي: ${(user.usage / (1024 * 1024)).toFixed(2)} MB`);

        // 4. الحظر الفوري عند تجاوز الحد
        if (user.usage >= MAX_USAGE) {
            user.banned = true;
            user.banTime = Date.now();

            let warnMsg = `
*╭━━━─━─≪ ⚠️ تـحـذير اسـتـهلاك ≫─━─━━━╮*

*👤 العضو:* @${m.sender.split('@')[0]}
*🚨 النتيجة:* تم حظرك من الأوامر تلقائياً.
*📊 حجم الاستهلاك:* ${(user.usage / (1024 * 1024)).toFixed(2)} MB / 10 MB

*⏳ مدة الحظر:* 24 ساعة كاملة.

*╰━━━─━─≪ ✦ ≫─━─━━━╯*
            `.trim();

            await conn.sendMessage(m.chat, {
                text: warnMsg,
                mentions: [m.sender]
            }, { quoted: m });

            return true; // كسر ومنع تنفيذ الأمر الحالي
        }
    }
};

export default handler;