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
        // توجيه المترجم - ترجمة دقيقة واحترافية وبإيجاز شديد
        const translatorPrompt = `تقمص شخصية مترجم فوري ذكي ومحترف. قم بترجمة النص التالي بدقة واحترافية عالية. إذا لم يحدد المستخدم اللغة، ترجم النص إلى اللغة العربية تلقائياً. اجعل الرد مختصراً جداً (الترجمة فقط في سطر واحد). النص المطلوب ترجمته: ${prompt}`;
        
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
        
        const b = [[translatorPrompt], ["en-US"], resumeArray];
        const body = new URLSearchParams({ "f.req": JSON.stringify([null, JSON.stringify(b)]) });
        
        const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, { 
            headers, 
            body, 
            method: 'post' 
        });

        if (!response.ok) throw new Error("تعثرت خدمة الترجمة الفورية!");
        
        const data = await response.text();
        const match = Array.from(data.matchAll(/^\d+\n(.+?)\n/gm), m => m[1]);
        
        for (const chunk of match.reverse()) {
            try {
                const parse1 = JSON.parse(JSON.parse(chunk)[0][2]);
                if (parse1?.[4]?.[0]?.[1]?.[0]) {
                    const text = parse1[4][0][1][0].replace(/\*\*(.+?)\*\*/g, '*$1*');
                    const id = btoa(JSON.stringify({ 
                        newResumeArray: [...parse1[1], parse1[4][0][0]], 
                        cookie: headers.cookie 
                    }));
                    return { text, id };
                }
            } catch (e) {}
        }
        throw new Error("المترجم غير متاح حالياً.");
    }
};

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text && !m.quoted) throw `*أدخل النص الذي تريد ترجمته أو قم بالرد عليه.* \n\n*مثال:* ${usedPrefix + command} I love you to Arabic`;
    
    let textToTranslate = text ? text : m.quoted ? m.quoted.text : '';
    if (!textToTranslate) throw `*عذراً، لم أتمكن من العثور على نص للترجمة.*`;

    if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = {};
    
    try {
        await conn.reply(m.chat, '🌐 *جاري الترجمة الفورية...*', m);
        
        const previousId = global.db.data.users[m.sender].translatorId || null;
        const result = await gemini.ask(textToTranslate, previousId);
        
        global.db.data.users[m.sender].translatorId = result.id;
        
        await m.reply(`🔠 *الترجمة:* \n\n${result.text}`);
    } catch (e) { 
        console.error(e);
        m.reply('حدث خطأ أثناء محاولة الترجمة.'); 
    }
};

handler.help = ['ترجم'];
handler.command = /^(ترجم|ترجمه|translator|translate)$/i;

handler.tags = ['الأدوات']
export default handler;