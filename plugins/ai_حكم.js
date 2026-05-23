import fetch from 'node-fetch';

// دالة جلب البيانات من Gemini (مدمجة ليعمل الملف بشكل مستقل)
async function askGemini(prompt) {
    const getCookie = async () => {
        const r = await fetch("https://gemini.google.com/_/BardChatUi/data/batchexecute?rpcids=maGuAc&source-path=%2F&bl=boq_assistant-bard-web-server_20250814.06_p1&f.sid=-7816331052118000090&hl=en-US&_reqid=173780&rt=c", {
            "headers": { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" },
            "body": "f.req=%5B%5B%5B%22maGuAc%22%2C%22%5B0%5D%22%2Cnull%2C%22generic%22%5D%5D%5D&",
            "method": "POST"
        });
        const cookieHeader = r.headers.get('set-cookie');
        return cookieHeader ? cookieHeader.split(';')[0] : '';
    };

    const cookie = await getCookie();
    const b = [[prompt], ["en-US"], null];
    const body = new URLSearchParams({ "f.req": JSON.stringify([null, JSON.stringify(b)]) });

    const response = await fetch(`https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c`, {
        headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8", "cookie": cookie },
        body,
        method: 'post'
    });

    const data = await response.text();
    const match = Array.from(data.matchAll(/^\d+\n(.+?)\n/gm), m => m[1]);
    for (const chunk of match.reverse()) {
        try {
            const parse1 = JSON.parse(JSON.parse(chunk)[0][2]);
            if (parse1?.[4]?.[0]?.[1]?.[0]) return parse1[4][0][1][0];
        } catch (e) { }
    }
    throw new Error("API Error");
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `*أدخل المسألة التي تبحث عن حكمها..*\n\n*مثال:* ${usedPrefix + command} قطع الصلاة`;

    try {
        // رسالة انتظار
        await conn.reply(m.chat, '🔍 جاري البحث في المصادر الموثوقة واستنباط الحكم...', m);

        // التوجيه للحصول على فتوى دقيقة ومختصرة
        const prompt = `أعطني حكمًا شرعيًا مختصرًا وموثقًا (وفق الراجح من أقوال العلماء) للمسألة التالية: ${text}. اجعل الرد منسقاً بنقاط واذكر المصدر باختصار. رد باللغة العربية فقط وبوقار.`;
        
        const resultText = await askGemini(prompt); 

        let response = `
⚖️ *الحكم الشرعي للمسألة:*
────────────────────
${resultText.replace(/\*\*(.+?)\*\*/g, '*$1*')} 
────────────────────
⚠️ *ملاحظة:* هذا اجتهاد مبني على المصادر المتاحة، ويُفضل استشارة أهل العلم في النوازل المعقدة.
`.trim();

    await m.reply(response);

    } catch (e) {
        console.error(e);
        m.reply('❌ عذراً يا مطوري، لم أتمكن من جلب الحكم حالياً بسبب مشكلة في الاتصال.');
    }
};

handler.help = ['حكم'];
handler.command = /^(حكم|الشرع)$/i;

handler.tags = ['الذكاء الاصطناعي']
export default handler;