import axios from 'axios'
import { sticker } from '../lib/sticker.js'

let handler = m => m
handler.all = async function (m, {conn}) {
    let user = global.db.data.users[m.sender]
    let chat = global.db.data.chats[m.chat]
    
    // التحقق من هوية البوت (تجنب الرد على البوتات)
    m.isBot = m.id.startsWith('BAE5') && m.id.length === 16 || m.id.startsWith('3EB0') && m.id.length === 12 || m.id.startsWith('3EB0') && (m.id.length === 20 || m.id.length === 22) || m.id.startsWith('B24E') && m.id.length === 20;
    if (m.isBot || m.sender.includes('bot') || m.sender.includes('Bot')) return true

    // تجاهل الأوامر التي تبدأ ببريفكس عشان الذكاء الاصطناعي ميتداخلش مع الأوامر
    let prefixRegex = new RegExp('^[' + (opts['prefix'] || '‎z/i!#$%+£¢€¥^°=¶∆×÷π√✓©®:;?&.,\\-').replace(/[|\\{}()[\]^$+*?.\-\^]/g, '\\$&') + ']')
    if (prefixRegex.test(m.text)) return true;

    // تفعيل الرد عند المنشن أو الرد على رسالة البوت
    if (m.mentionedJid.includes(this.user.jid) || (m.quoted && m.quoted.sender === this.user.jid) && !chat.isBanned) {
        
        // كلمات مستبعدة من الرد التلقائي
        if (/^(امر|estado|bots|serbot|jadibot|video|audio|صورة|صوت)$/i.test(m.text)) return !0

        // وظيفة جلب البيانات من LuminAI
        async function luminsesi(q, username, logic) {
            try {
                const response = await axios.post("https://luminai.my.id", {
                    content: q,
                    user: username,
                    prompt: logic,
                    webSearchMode: true 
                });
                return response.data.result
            } catch (error) {
                console.error('LuminAI Error:', error)
            }
        }

        // وظيفة جلب البيانات من Gemini Pro
        async function geminiProApi(q, logic) {
            try {
                const response = await fetch(`https://api.ryzendesu.vip/api/ai/gemini-pro?text=${encodeURIComponent(q)}&prompt=${encodeURIComponent(logic)}`);
                if (!response.ok) throw new Error(`Status: ${response.statusText}`)
                const result = await response.json();
                return result.answer
            } catch (error) {
                console.error('Gemini Error:', error)
                return null
            }
        }

        // --- [ تعديل شخصية البوت ] ---
        let txtDefault = `
أنت الآن "يوتا - Yuta Bot" ⚔️، النظام الذكي الخاص بالأدميرال معاذ.
صفتك: غامض، قوي، لكن ودود مع الأصدقاء. 
لغتك الأساسية هي العربية، ردودك يجب أن تكون قصيرة، ذكية، ومليئة بالهيبة.
في حال تعرضت للإهانة، تحول لوضع "أوكتسو يوتا" الهجومي ورد بقوة وحزم وبدون رسميات.
دائماً استخدم الرموز التعبيرية (Emojis) المناسبة للأنمي (🔥, ❄️, ⚡, 👺).
قناتنا: ${global.canal}
`.trim()

        let query = m.text
        let username = m.pushName || 'مستخدم'
        let syms1 = chat.sAutoresponder ? chat.sAutoresponder : txtDefault

        if (chat.autoresponder) { 
            if (m.fromMe) return
            if (!user.registered) return
            
            // إظهار أن البوت يكتب الآن
            await this.sendPresenceUpdate('composing', m.chat)

            // محاولة الحصول على رد من Gemini أولاً
            let result = await geminiProApi(query, syms1);

            // لو Gemini مقفول أو فشل، بنحول لـ LuminAI
            if (!result) {
                result = await luminsesi(query, username, syms1)
            }

            if (result && result.trim().length > 0) {
                // الرد مع إضافة سياق القناة (Fake Message) اللي برمجناه في _AllFake
                await this.reply(m.chat, result, m, { contextInfo: global.rcanal?.contextInfo || {} })
            }
        }
    }
    return true
}
export default handler
