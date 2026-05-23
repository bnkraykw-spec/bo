/**
 * نظام الترجمة الفوري الاحترافي (Gemini Direct)
 * ترجمة دقيقة بدون مفاتيح خارجية
 * المطور: معاذ (Raiko 🌨)
 */

const translatorAi = {
    // جلب الكوكي ديناميكياً لضمان استقرار الخدمة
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

    ask: async function (prompt) {
        // تعليمات المترجم: ترجمة فقط، بدون ثرثرة، جملة واحدة
        const translatorInstruction = `أنت مترجم فوري محترف. ترجم النص التالي بدقة عالية. 
        إذا طلب المستخدم لغة معينة التزم بها، وإذا لم يحدد ترجم للعربية. 
        الرد يجب أن يكون (النص المترجم فقط) في سطر واحد بدون أي مقدمات.`;

        const cookie = await this.getNewCookie();
        const headers = {
            "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
            "cookie": cookie || "",
            "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        };

        const b = [[`${translatorInstruction}\nالنص: ${prompt}`], ["en-US"], null];
        const a = [null, JSON.stringify(b)];
        const body = new URLSearchParams({ "f.req": JSON.stringify(a) });
        
        const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, {
            headers, body, 'method': 'post'
        });

        const data = await response.text();
        const match = data.matchAll(/^\d+\n(.+?)\n/gm);
        const chunks = Array.from(match, m => m[1]);
        let text, found = false;

        for (const chunk of chunks.reverse()) {
            try {
                const realArray = JSON.parse(chunk);
                const parse1 = JSON.parse(realArray[0][2]);
                if (parse1?.[4]?.[0]?.[1]?.[0]) {
                    text = parse1[4][0][1][0].replace(/\*\*(.+?)\*\*/g, `*$1*`);
                    found = true;
                    break;
                }
            } catch {}
        }

        return { text: found ? text : "فشلت الترجمة، حاول مجدداً." };
    }
};

let handler = async (m, { conn, text, usedPrefix, command }) => {
    // جلب النص من الرسالة أو الرد (Reply)
    let textToTranslate = text ? text : (m.quoted ? m.quoted.text : null);
    
    if (!textToTranslate) throw `*أدخل النص الذي تريد ترجمته.* \n\n*مثال:* \n- ${usedPrefix + command} Hello\n- ${usedPrefix + command} كيف حالك اليابانية`;

    try {
        await m.react('🌐');
        
        const result = await translatorAi.ask(textToTranslate);
        
        // الرد بالترجمة الصافية فقط
        await m.reply(`*⌞ 🌐 ⌝ المترجم:* \n\n${result.text}`);
        await m.react('✅');

    } catch (e) {
        console.error(e);
        m.reply('عذراً، المترجم مشغول حالياً. حاول بعد ثوانٍ.');
    }
};

handler.help = ['ترجم'];
handler.tags = ['AI'];
handler.command = /^(ترجم|ترجمه|translator|translate)$/i;

export default handler;