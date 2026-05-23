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
        // توجيه الشيخ - ردود قصيرة جداً ومباشرة
        const sheikhPrompt = `تقمص شخصية عالم دين إسلامي وقور. رد باختصار شديد جداً (جملة واحدة فقط). قدم الحكم الشرعي بوضوح مع ذكر الدليل باختصار إن وجد. المسألة: ${prompt}`;
        
        let resumeArray = null, cookie = null;
        if (previousId) {
            try { const j = JSON.parse(atob(previousId)); resumeArray = j.newResumeArray; cookie = j.cookie; } catch (e) {}
        }
        
        const headers = {
            "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
            "cookie": cookie || await this.getNewCookie()
        };
        
        const b = [[sheikhPrompt], ["en-US"], resumeArray];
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
        throw new Error("عذراً، لم أستطع الإجابة حالياً.");
    }
};

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `تفضل بسؤالك يا بني.. \n\n*مثال:* ${usedPrefix + command} ما حكم قطع الصلاة؟`;
    
    try {
        await conn.reply(m.chat, '🔍 جاري استنباط الحكم الشرعي..', m);
        
        const result = await gemini.ask(text, global.db.data.users[m.sender].sheikhId);
        global.db.data.users[m.sender].sheikhId = result.id;
        
        // عرض النتيجة بوقار
        await m.reply(`🕋 *الجواب:* \n\n${result.text}`);
    } catch (e) { 
        m.reply('استغفر الله، حدث خطأ تقني.'); 
    }
};

handler.help = ['شيخ'];
// دعم المناداة بـ شيخ أو يا شيخ أو فتوى
handler.command = /^(شيخ|يا شيخ|يا_شيخ|فتوى|حكم)$/i;
handler.limit = true;

handler.tags = ['الذكاء الاصطناعي']
export default handler;