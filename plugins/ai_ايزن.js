import fetch from 'node-fetch';

const gemini = {
    getNewCookie: async function () {
        try {
            const r = await fetch("https://gemini.google.com/_/BardChatUi/data/batchexecute?rpcids=maGuAc&source-path=%2F&bl=boq_assistant-bard-web-server_20250814.06_p1&f.sid=-7816331052118000090&hl=en-US&_reqid=173780&rt=c", {
                "headers": { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
                "body": "f.req=%5B%5B%5B%22maGuAc%22%2C%22%5B0%5D%22%2Cnull%2C%22generic%22%5D%5D%5D&",
                "method": "POST"
            });
            const cookieHeader = r.headers.get('set-cookie');
            return cookieHeader ? cookieHeader.split(';')[0] : '';
        } catch (e) { return ''; }
    },

    ask: async function (prompt, previousId = null) {
        // توجيه أيزن - قصير، واثق، يحلل الخطأ مباشرة ويعطي الكود المعدل
        const aizenPrompt = `تقمص شخصية أيزن سوسكي من أنمي بليتش بهدوء وهيبة مطلقة.
وظيفتك فحص هذا الكود البرمجي:
1. إذا كان به أخطاء: حلل الخلل باختصار شديد، ثم ضع الكود المعدل بالكامل.
2. إذا كان ممتازاً: أخبر المستخدم بأسلوب فخم أن الكود مثالي ويسير وفق خطتك.
*تنبيه هام جداً*: اجعل ردك قصيراً جداً ومباشراً، لا تطل الشرح أبداً.
الكود المطلوب فحصه: ${prompt}`;
        
        let resumeArray = null, cookie = null;
        if (previousId) {
            try { 
                const j = JSON.parse(atob(previousId)); 
                resumeArray = j.newResumeArray; 
                cookie = j.cookie; 
            } catch (e) { previousId = null; }
        }
        
        const headers = {
            "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
            "cookie": cookie || await this.getNewCookie()
        };
        
        const b = [[aizenPrompt], ["en-US"], resumeArray];
        const body = new URLSearchParams({ "f.req": JSON.stringify([null, JSON.stringify(b)]) });
        
        const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, { 
            headers, 
            body, 
            method: 'post' 
        });

        if (!response.ok) throw new Error("لقد تداخلت الطاقة!");
        
        const data = await response.text();
        const match = Array.from(data.matchAll(/^\d+\n(.+?)\n/gm), m => m[1]);
        
        for (const chunk of match.reverse()) {
            try {
                const parse1 = JSON.parse(JSON.parse(chunk)[0][2]);
                if (parse1?.[4]?.[0]?.[1]?.[0]) {
                    const text = parse1[4][0][1][0];
                    const id = btoa(JSON.stringify({ 
                        newResumeArray: [...parse1[1], parse1[4][0][0]], 
                        cookie: headers.cookie 
                    }));
                    return { text, id };
                }
            } catch (e) {}
        }
        throw new Error("يبدو أن الأمور لم تسر وفقاً لخطتي.");
    }
};

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text && !m.quoted) throw `*أرسل الكود أو قم بعمل رد عليه واكتب ${usedPrefix + command} ليتأمله أيزن.*`;
    
    let codeToReview = text ? text : m.quoted ? m.quoted.text : '';
    if (!codeToReview) throw `*عذراً، لم أتمكن من العثور على الكود المطلوب فحصه.*`;

    if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = {};
    
    try {
        await conn.reply(m.chat, '👁️ *دعني أرى ما صنعته يداك.. هل يسير وفقاً لخطتي؟*', m);
        
        const previousId = global.db.data.users[m.sender].aizenId || null;
        const result = await gemini.ask(codeToReview, previousId);
        
        global.db.data.users[m.sender].aizenId = result.id;
        
        await m.reply(result.text);
    } catch (e) { 
        console.error(e);
        m.reply('حتى بصيرة أيزن تعثرت بسبب خطأ تقني.'); 
    }
};

handler.help = ['أيزن', 'ايزن'];
handler.command = /^(أيزن|ايزن|aizen)$/i;
handler.tags = ['الذكاء الاصطناعي'];

export default handler;