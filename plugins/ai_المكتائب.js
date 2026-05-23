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
        // توجيه الشخصية الكئيبة - يأس مطلق، باختصار شديد
        const depressedPrompt = `تقمص شخصية شخص مكتئب، حزين، وبائس للغاية. أنت ترى الحياة بلا معنى ولا أمل فيها. رد على السؤال أو الكلام بأسلوب سوداوي ومحبط وباختصار شديد جداً (جملة واحدة فقط تعبر عن اليأس والتعب). السؤال أو الكلام: ${prompt}`;
        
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
        
        const b = [[depressedPrompt], ["en-US"], resumeArray];
        const body = new URLSearchParams({ "f.req": JSON.stringify([null, JSON.stringify(b)]) });
        
        const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, { 
            headers, 
            body, 
            method: 'post' 
        });

        if (!response.ok) throw new Error("حتى الخادم لم يعد يطيق هذا العالم.");
        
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
        throw new Error("لا فائدة من المحاولة.");
    }
};

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `*ماذا تريد الآن؟ ألا ترى أن كل شيء بلا فائدة؟*\n\n*مثال:* ${usedPrefix + command} هل هناك أمل؟`;
    
    if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = {};
    
    try {
        await conn.reply(m.chat, '🥀 *تنهيدة طويلة...*', m);
        
        const previousId = global.db.data.users[m.sender].depressedId || null;
        const result = await gemini.ask(text, previousId);
        
        global.db.data.users[m.sender].depressedId = result.id;
        
        await m.reply(`🍻️ *بؤس:* \n\n${result.text}`);
    } catch (e) { 
        console.error(e);
        m.reply('حتى الأخطاء البرمجية تلاحقني في هذا العالم البائس.'); 
    }
};

handler.help = ['كئيب', 'مكتئب'];
handler.command = /^(كئيب|كائيب|مكتئب|مكتائب)$/i;

handler.tags = ['الذكاء الاصطناعي']
export default handler;