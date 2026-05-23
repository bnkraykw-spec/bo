import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';

/**
 * تقمص شخصية مدثر (شات تلقائي مع حفظ البيانات والسجلات)
 * المطور: معاذ (Raiko 🌨)
 */

// تحديد مسار مجلد حفظ البيانات (ai_شات) في المجلد الرئيسي للبوت
const dirPath = path.join(process.cwd(), 'ai_شات');

// التأكد من إنشاء المجلد إذا لم يكن موجوداً تلقائياً
if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
}

const mudathirAi = {
    getNewCookie: async function () {
        try {
            const r = await fetch("https://gemini.google.com/_/BardChatUi/data/batchexecute?rpcids=maGuAc&source-path=%2F&bl=boq_assistant-bard-web-server_20250814.06_p1&hl=en-US", {
                "headers": { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
                "body": "f.req=%5B%5B%5B%22maGuAc%22%2C%22%5B0%5D%22%2Cnull%2C%22generic%22%5D%5D%5D&",
                "method": "POST"
            });
            const cookieHeader = r.headers.get('set-cookie');
            return cookieHeader ? cookieHeader.split(';')[0] : null;
        } catch { return null; }
    },

    ask: async function (prompt, contextData, previousId = null) {
        let developerInstruction = "";
        if (contextData.isDeveloper) {
            developerInstruction = `- الشخص الذي يكلمك الآن هو المطور الخاص بك وصاحب البوت شخصياً! تحدث معه بأقصى درجات الأدب، الاحترام، والتقدير الفائق، ونفذ ما يطلبه بلباقة تامة كونه رئيسك.`;
        }

        const mudathirInstruction = `أنت "مدثر"، إنسان طبيعي ولبق ترد مكان المطور.
سياق المحادثة الحالي:
- اسم الشخص الذي يكلمك: ${contextData.userName}
- جنسية الشخص: ${contextData.nationality}
- مكان المحادثة: ${contextData.isGroup ? `مجموعة اسمها "${contextData.groupName}" ووصفها: "${contextData.groupDesc}"` : 'محادثة خاصة'}
${developerInstruction}

القواعد:
1. رد كبشر وبلهجة تناسب جنسيته بشكل خفيف وعفوي (مصري أو مغربي)، لا تزيد عن 7 كلمات. (إذا كان المتحدث هو المطور، التزم بالأدب الشديد والتقدير في حدود الـ 7 كلمات أيضاً).
2. استخدم اسم الشخص قليلا جدا جدا لتبدو طبيعياً.
3. إذا كنت في مجموعة، اجعل ردك يتناسب مع جو المجموعة ووصفها.
4. لا تذكر أنك ذكاء اصطناعي.`;

        let finalPrompt = previousId 
            ? `(تذكر القواعد السابقة، رد في حدود 7 كلمات كمدثر): ${prompt}`
            : `${mudathirInstruction}\n\nالنص المطلوب الرد عليه: ${prompt}`;

        let resumeArray = null;
        let cookie = null;

        if (previousId) {
            try {
                const j = JSON.parse(Buffer.from(previousId, 'base64').toString('utf-8'));
                resumeArray = j.newResumeArray;
                cookie = j.cookie;
            } catch { previousId = null; }
        }
        
        const headers = {
            "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
            "cookie": cookie || await this.getNewCookie()
        };

        const b = [[finalPrompt], ["en-US"], resumeArray];
        const a = [null, JSON.stringify(b)];
        const body = new URLSearchParams({ "f.req": JSON.stringify(a) });
        
        const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, {
            headers, body, 'method': 'post'
        });

        const data = await response.text();
        const match = data.matchAll(/^\d+\n(.+?)\n/gm);
        const chunks = Array.from(match, m => m[1]);
        let text, newResumeArray, found = false;

        for (const chunk of chunks.reverse()) {
            try {
                const realArray = JSON.parse(chunk);
                const parse1 = JSON.parse(realArray[0][2]);
                if (parse1?.[4]?.[0]?.[1]?.[0]) {
                    newResumeArray = [...parse1[1], parse1[4][0][0]];
                    text = parse1[4][0][1][0].replace(/\*\*(.+?)\*\*/g, `$1`);
                    found = true;
                    break;
                }
            } catch {}
        }

        if (!found) return { text: "حبيبي، أؤمرني؟", id: previousId };
        
        const id = Buffer.from(JSON.stringify({ newResumeArray, cookie: headers.cookie })).toString('base64');
        return { text, id };
    }
};

// لتخزين الجلسات وحالة التفعيل في الشات
const mudathirSessions = {};
const activeChats = {}; 

let handler = async (m, { conn, text, isMainDev, isDev }) => {
    const chat = m.chat;
    // التأكد من التقاط النص بأي شكل كان (text أو m.text أو السكايب الخاص بالرسالة)
    const userText = text || m.text || m.msg?.text || m.body;

    if (!userText) return;

    // 1. التحكم في التشغيل والإيقاف (يعمل في كل الدردشات)
    if (/^(مدثر تشغيل|mudathir on)$/i.test(userText.trim())) {
        activeChats[chat] = true;
        return m.reply('تم تفعيل الرد التلقائي لمدثر في هذه الدردشة. ✅');
    }

    if (/^(مدثر ايقاف|مدثر إيقاف|mudathir off)$/i.test(userText.trim())) {
        delete activeChats[chat];
        delete mudathirSessions[m.sender]; 
        return m.reply('تم إيقاف الرد التلقائي لمدثر. ❌');
    }

    // 2. التحقق مما إذا كان البوت مفعلاً في هذا الشات
    if (!activeChats[chat]) return; 

    // تجاهل الرسائل التي تبدأ بنقطة أو شرطة لعدم التداخل مع أوامر البوت الأخرى
    if (userText.startsWith('.') || userText.startsWith('/') || userText.startsWith('#')) return;

    try {
        const userNumber = m.sender.split('@')[0];
        const groupMetadata = m.isGroup ? await conn.groupMetadata(chat).catch(() => null) : null;
        
        const contextData = {
            userName: m.name || 'صديقي',
            nationality: 'مصري أو مغربي', 
            isGroup: m.isGroup,
            groupName: groupMetadata ? groupMetadata.subject : '',
            groupDesc: groupMetadata ? groupMetadata.desc : '',
            isDeveloper: !!(isMainDev || isDev) // تحويلها لقيمة بولية آمنة
        };

        await conn.sendMessage(chat, { react: { text: '💬', key: m.key } });
        
        const previousId = mudathirSessions[m.sender];
        const result = await mudathirAi.ask(userText, contextData, previousId);
        mudathirSessions[m.sender] = result.id;
        
        // 3. آلية حفظ البيانات والسجلات في مجلد ai_شات
        const userFilePath = path.join(dirPath, `${userNumber}.txt`);
        const timeStamp = new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' });
        
        let logContent = '';
        if (!fs.existsSync(userFilePath)) {
            logContent += `====================================\n`;
            logContent += `بيانات المستخدم التعريفية:\n`;
            logContent += `- الاسم: ${contextData.userName}\n`;
            logContent += `- الرقم: ${userNumber}\n`;
            logContent += `- المعرف اليدي (ID): ${m.sender}\n`;
            logContent += `====================================\n\n`;
        }
        
        const locationInfo = m.isGroup ? `مجموعة: ${contextData.groupName}` : `محادثة خاصة`;
        logContent += `[${timeStamp}] (${locationInfo})\n`;
        logContent += `المستخدم: ${userText}\n`;
        logContent += `مدثر: ${result.text}\n`;
        logContent += `------------------------------------\n`;
        
        fs.appendFileSync(userFilePath, logContent, 'utf-8');

        // إرسال الرد في الشات
        await m.reply(result.text);

    } catch (e) {
        console.error("خطأ في ملف مدثر AI:", e);
    }
};

handler.help = ['مدثر تشغيل', 'مدثر ايقاف'];
handler.tags = ['AI'];

// تحسين طريقة الاستماع لتعمل على كل أنواع الرسائل النصية المتاحة في البوت
handler.customPrefix = /.*/;
handler.command = /.*/; 

export default handler;
