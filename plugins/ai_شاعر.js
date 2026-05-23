import fetch from 'node-fetch';

/**
 * تقمص شخصية الشاعر (The Poet)
 * نظام Gemini المباشر - الرد بأبيات شعرية فقط
 * المطور: معاذ (Raiko 🌨)
 */

const poetAi = {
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
        // تعليمات صارمة: بيت شعر واحد فقط
        const poetInstruction = `أنت شاعر فصيح من العصر العباسي. 
        قاعدة ذهبية: رد ببيت شعر واحد فقط (شطرين) يعبر عن الموضوع المطلوب. 
        ممنوع الكلام الجانبي، ممنوع الترحيب، ممنوع الشرح. 
        فقط بيت الشعر.`;

        const headers = {
            "content-type": "application/x-www-form-urlencoded;charset=UTF-8",
            "cookie": await this.getNewCookie(),
            "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        };

        const b = [[`${poetInstruction}\nالموضوع: ${prompt}`], ["en-US"], null];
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

        if (!found) return { text: "تلعثمَ الشعرُ في صدري وما نطقا .. وغاضَ حبري فما أبقى وما تركا" };
        return { text };
    }
};

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `ألقِ عليّ بموضوعٍ لأنسج لك فيه بيتاً.. ✨\nمثال: *${usedPrefix + command}* عن الشجاعة`;

    try {
        await m.react('🖋️');
        
        const result = await poetAi.ask(text);
        
        // عرض بيت الشعر بتنسيق فني
        await m.reply(`*⌞ 🖋️ ⌝ الشاعر يقول:* \n\n_${result.text}_`);
        await m.react('✨');

    } catch (e) {
        console.error(e);
        m.reply('انكسرَ ريشةُ القلم، حاول مجدداً.');
    }
};

handler.help = ['شاعر'];
handler.tags = ['AI'];
handler.command = /^(شاعر|poet)$/i;

export default handler;