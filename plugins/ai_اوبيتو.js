import fetch from 'node-fetch';

const gemini = {
    getNewCookie: async function () {
        const r = await fetch("https://gemini.google.com/_/BardChatUi/data/batchexecute?rpcids=maGuAc&source-path=%2F&bl=boq_assistant-bard-web-server_20250814.06_p1&f.sid=-7816331052118000090&hl=en-US&_reqid=173780&rt=c", {
            "headers": { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
            "body": "f.req=%5B%5B%5B%22maGuAc%22%2C%22%5B0%5D%22%2Cnull%2C%22generic%22%5D%5D%5D&",
            "method": "POST"
        });
        const cookieHeader = r.headers.get('set-cookie');
        return cookieHeader ? cookieHeader.split(';')[0] : '';
    },

    ask: async function (prompt, previousId = null) {
        // توجيه أوبيتو - يائس، بارد، ومختصر جداً
        const obitoPrompt = `تقمص شخصية أوبيتو أوتشيها. رد باختصار شديد جداً (جملة واحدة فقط). كن هادئاً وبارداً، وتحدث كأن العالم لا قيمة له. السؤال: ${prompt}`;
        
        let resumeArray = null, cookie = null;
        if (previousId) {
            try { const j = JSON.parse(atob(previousId)); resumeArray = j.newResumeArray; cookie = j.cookie; } catch (e) {}
        }
        
        const headers = {
            "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
            "cookie": cookie || await this.getNewCookie()
        };
        
        const b = [[obitoPrompt], ["en-US"], resumeArray];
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
        throw new Error("هذا العالم لا يستحق البقاء.");
    }
};

let handler = async (m, { conn, text }) => {
    if (!text) throw `لا فائدة من الكلام في هذا الواقع الملعون.`;
    
    try {
        // رسالة انتظار بأسلوب أوبيتو
        await conn.reply(m.chat, 'سأريك الحقيقة.. انتظر.', m);
        
        const result = await gemini.ask(text, global.db.data.users[m.sender].obitoId);
        global.db.data.users[m.sender].obitoId = result.id;
        await m.reply(result.text);
    } catch (e) { 
        m.reply('حتى الأوهام تنهار أحياناً، خطأ في النظام.'); 
    }
};

handler.help = ['obito'];
handler.command = /^(obito|أوبيتو|اوبيتو)$/i;
handler.limit = true;

handler.tags = ['الذكاء الاصطناعي']
export default handler;
