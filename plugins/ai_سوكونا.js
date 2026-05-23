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
        // توجيه سوكونا - متعجرف، قاسي، ومختصر جداً
        const sukunaPrompt = `تقمص شخصية ريومين سوكونا من جوجوتسو كايسن. رد باختصار شديد جداً (جملة واحدة فقط). كن متعجرفاً، قاسياً، ونادِ السائل بـ "أيها الحشرة" أو "أيها البشري الضعيف". لا تخرج عن الشخصية. السؤال: ${prompt}`;
        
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
        
        const b = [[sukunaPrompt], ["en-US"], resumeArray];
        const body = new URLSearchParams({ "f.req": JSON.stringify([null, JSON.stringify(b)]) });
        
        const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, { 
            headers, body, method: 'post' 
        });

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
        throw new Error("تجاوزت حدودك أيها الفاني.");
    }
};

let handler = async (m, { conn, text }) => {
    if (!text) throw `أيها البشري الضعيف.. لا تضيع وقت ملك اللعنات بثرثرة فارغة.`;
    
    if (!global.db.data.users[m.sender]) global.db.data.users[m.sender] = {};
    
    try {
        await conn.reply(m.chat, 'اركع.. سأمنّ عليك بالإجابة.', m);
        
        const previousId = global.db.data.users[m.sender].sukunaId || null;
        const result = await gemini.ask(text, previousId);
        
        global.db.data.users[m.sender].sukunaId = result.id;
        await m.reply(result.text);
    } catch (e) { 
        m.reply('حتى ملك اللعنات يملّ من أخطائكم.'); 
    }
};

handler.help = ['sukuna'];
handler.command = /^(sukuna|سوكونا)$/i;

handler.tags = ['الذكاء الاصطناعي']
export default handler;