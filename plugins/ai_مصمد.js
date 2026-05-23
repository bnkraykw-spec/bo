import fetch from 'node-fetch';

const geminiDesigner = {
    getNewCookie: async function () {
        const r = await fetch("https://gemini.google.com/_/BardChatUi/data/batchexecute?rpcids=maGuAc&source-path=%2F&bl=boq_assistant-bard-web-server_20250814.06_p1&f.sid=-7816331052118000090&hl=en-US&_reqid=173780&rt=c", {
            "headers": { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
            "body": "f.req=%5B%5B%5B%22maGuAc%22%2C%22%5B0%5D%22%2Cnull%2C%22generic%22%5D%5D%5D&",
            "method": "POST"
        });
        const cookieHeader = r.headers.get('set-cookie');
        return cookieHeader ? cookieHeader.split(';')[0] : '';
    },

    ask: async function (prompt, previousId = null, isOwner = false) {
        // توجيه ثوري يجبر الـ AI على كسر الأنماط المكررة واستخدام أشكال هندسية متنوعة ومبهرة
        let designerPrompt = `أنت مهندس واجهات نصية (ASCII Art) ومصمم كليشيهات وزخارف أسطوري ومبتكر جداً لعام 2026.
مهمتك: تحويل النص المطلوب إلى تصميم بصري فخم ومبهر، مع كسر الأنماط التقليدية.

🚨 شروط هندسية وتصميمية صارمة:
1. ارسل التصميم مباشرة دون أي كلمة زائدة أو مقدمات أو مؤخرات برمجية!
2. ممنوع منعاً باتاً تكرار نفس الهيكل الصندوقي التقليدي أو الخطوط العمودية الطويلة المملة في كل طلب.
3. ابتكر شكلاً هندسياً جديداً كلياً يتناسب مع مود الطلب. استخدم تشكيلة عشوائية ومتناسقة من الرموز الفخمة والحديثة المتوفرة لديك مثل:
   - أنماط دائرية وتموجات وأجنحة: 𖦹, 🌀, 彡, ❖, 𐚁, 𓆩, 𓆪, 🪽
   - رموز فخمة وحواف يابانية ومستقبلية: 𖤍, 𖠚, 亗, 𐎔, 〆, ⚡, ✦, ✧, 𝄟
   - فواصل مبتكرة وقصيرة بدلاً من الخطوط الطويلة المستمرة: ─── ❖ ───, ━━━ ◤ ◢ ━━━, 𓆩⚡𓆪
4. نوع في الخطوط الإنجليزية داخل التصميم لكل فكرة (استخدم مرة Sans-Bold، ومرة Gothic 𝕲𝖔𝖙𝖍𝖎𝖈، ومرة Script 𝓒𝓾𝓻𝓼𝓲𝓿𝓮) ولا تثبت على نمط واحد.
5. لو السائل هو مطورك الأساسي (معاذ) أو لمح لـ (Yuta Team)، ادمج اسمه في قلب الهيكل بلمسة فنية خارقة تعبر عن الولاء والسيطرة التامة (مثل: 𝕸𝖆𝖟𝖗𝖔𝖔𝖋 𝕭𝖞 𝖄𝖚𝖙𝖆 أو 𝖄𝖚𝖙𝖆 𝕿𝖊𝖆𝖒) بحيث يظهر التصميم وكأنه لوحة فنية فريدة وليس مجرد نص مكرر.

الطلب الحالي (فجر إبداعك وصمم شكل جديد ومبهر تماماً): ${prompt}`;

        if (isOwner) {
            designerPrompt += `\n[أمر من القايد: السائل هو مطورك الأساسي معاذ / Yuta Team. اكسر القوالب القديمة واصنع تصميم ديناميكي مذهل لم يره من قبل!]`;
        }
        
        let resumeArray = null, cookie = null;
        if (previousId) {
            try { const j = JSON.parse(atob(previousId)); resumeArray = j.newResumeArray; cookie = j.cookie; } catch (e) {}
        }
        
        const headers = {
            "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
            "cookie": cookie || await this.getNewCookie()
        };
        
        const b = [[designerPrompt], ["en-US"], resumeArray];
        const body = new URLSearchParams({ "f.req": JSON.stringify([null, JSON.stringify(b)]) });
        
        const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, { headers, body, 'method': 'post' });
        const data = await response.text();
        const match = Array.from(data.matchAll(/^\d+\n(.+?)\n/gm), m => m[1]);
        
        for (const chunk of match.reverse()) {
            try {
                const parse1 = JSON.parse(JSON.parse(chunk)[0][2]);
                if (parse1?.[4]?.[0]?.[1]?.[0]) {
                    return { text: parse1[4][0][1][0], id: btoa(JSON.stringify({ newResumeArray: [...parse1[1], parse1[4][0][0]], cookie: headers.cookie })) };
                }
            } catch (e) {}
        }
        throw new Error("عذراً، واجهت مشكلة في توليد التصميم حالياً.");
    }
};

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) return m.reply(`*🎨 اكتب الفكرة أو النص المراد زخرفته وهندسته كليشة فريدة.*\n\n*مثال:* ${usedPrefix + command} كليشة ترحيب دائرية فخمة باسم معاذ`);
    
    try {
        const developerNumbers = ['201500813008'];
        const isOwner = m.fromMe || global.owner?.some(owner => owner[0] === m.sender.split('@')[0]) || developerNumbers.includes(m.sender.split('@')[0]);

        if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = {};
        
        const result = await geminiDesigner.ask(text, global.db.data.users[m.sender].designerId, isOwner);
        global.db.data.users[m.sender].designerId = result.id;
        
        await m.reply(result.text.trim());
        
    } catch (e) { 
        console.error(e);
        m.reply('⚠️ حدث خطأ تقني أثناء معالجة التصميم.'); 
    }
};

handler.help = ['صمم', 'زخرف_ذكائي'];
handler.command = /^(صمم|تصميم|زخرف|زخرفه|كليشه)$/i;
handler.limit = true;
handler.tags = ['الذكاء الاصطناعي'];

export default handler;
