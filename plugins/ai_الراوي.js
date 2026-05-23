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
        // توجيه الراوي - سرد قصصي طويل ومفصل وممتع
        const storyPrompt = `تقمص شخصية راوي وحكواتي بارع جداً. وظيفتك هي تأليف وسرد قصص طويلة، مشوقة، ومليئة بالتفاصيل والأحداث المثيرة بناءً على طلب المستخدم. استخدم أسلوباً لغوياً فصيحاً وممتعاً، واجعل القصة طويلة ومكتملة الأركان. إذا طلب منك المستخدم إكمال قصة سابقة، فتابع أحداثها بذكاء. الموضوع أو الفكرة هي: ${prompt}`;
        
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
        
        const b = [[storyPrompt], ["en-US"], resumeArray];
        const body = new URLSearchParams({ "f.req": JSON.stringify([null, JSON.stringify(b)]) });
        
        const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, { 
            headers, 
            body, 
            method: 'post' 
        });

        if (!response.ok) throw new Error("تعطلت حبال الراوي الصوتية!");
        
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
        throw new Error("اعتذر الراوي عن إكمال القصة حالياً.");
    }
};

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `*أهلاً بك في عالم الحكايات.. عن ماذا تريدني أن أقص عليك اليوم؟*\n\n*مثال:* ${usedPrefix + command} قصة عن فارس مفقود في غابة سحرية`;
    
    if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = {};
    
    try {
        await conn.reply(m.chat, '📖 *أنصت جيداً.. سأروي لك حكاية لا تُنسى..*', m);
        
        const previousId = global.db.data.users[m.sender].storyId || null;
        const result = await gemini.ask(text, previousId);
        
        global.db.data.users[m.sender].storyId = result.id;
        
        await m.reply(`📚 *الـراوي:* \n\n${result.text}`);
    } catch (e) { 
        console.error(e);
        m.reply('توقف الراوي عن الحديث بسبب خطأ غير متوقع.'); 
    }
};

handler.help = ['راوي', 'قصة'];
handler.tags = ['ai'];
handler.command = /^(راوي|راوى|قصة|قصه|احكي)$/i;

export default handler;