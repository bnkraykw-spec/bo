import pkg from '@whiskeysockets/baileys';
import axios from 'axios';
import cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import dns from 'dns/promises';
import { fileTypeFromBuffer } from 'file-type';
const { generateWAMessageFromContent } = pkg;

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) return m.reply(`🔴 استخدم: ${usedPrefix + command} <URL>\nمثال: ${usedPrefix + command} https://google.com`);

    const args = text.trim().split(' ');
    const urlInput = args[0].startsWith('http') ? args[0] : `https://${args[0]}`;
    const fileType = args[1]; 
    const fileIndex = args[2]; 

    // التأكد من وجود مجلد المؤقتات
    const tmpDir = './tmp';
    if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir);

    try {
        const parsedUrl = new URL(urlInput);
        let res;
        try { 
            res = await axios.get(urlInput, { 
                headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36' }, 
                timeout: 10000,
                validateStatus: null 
            }); 
        } catch (e) { 
            return m.reply('❌ فشل الوصول للموقع. تأكد من الرابط أو جرب لاحقاً.'); 
        }

        if (!res || !res.data) return m.reply('❌ فشل الوصول للصفحة أو الصفحة فارغة');

        const htmlContent = res.data.toString();
        const $ = cheerio.load(htmlContent);

        const jsFiles = [];
        const cssFiles = [];
        $('script[src]').each((i, el) => { const src = $(el).attr('src'); if (src) jsFiles.push(src); });
        $('link[rel="stylesheet"]').each((i, el) => { const href = $(el).attr('href'); if (href) cssFiles.push(href); });

        // عرض القائمة الرئيسية (تم تحويلها لرسالة نصية بسيطة لضمان التوافق)
        if (!fileType) {
            let menu = `📄 *ملفات الموقع:* ${urlInput}\n`;
            menu += `📦 JS: ${jsFiles.length} | CSS: ${cssFiles.length}\n\n`;
            menu += `*الخيارات المتاحة:*\n`;
            menu += `1️⃣ \`${usedPrefix + command} ${urlInput} .html\` (عرض HTML)\n`;
            menu += `2️⃣ \`${usedPrefix + command} ${urlInput} .js\` (ملفات الجافاسكريبت)\n`;
            menu += `3️⃣ \`${usedPrefix + command} ${urlInput} .css\` (ملفات التنسيق)\n`;
            menu += `4️⃣ \`${usedPrefix + command} ${urlInput} تحليل\` (فحص الحماية والثغرات)\n`;
            menu += `5️⃣ \`${usedPrefix + command} ${urlInput} network\` (سجل الشبكة)\n`;
            menu += `6️⃣ \`${usedPrefix + command} ${urlInput} hidden\` (استخراج Keys)\n`;
            menu += `7️⃣ \`${usedPrefix + command} ${urlInput} node\` (بحث عن APIs)\n`;
            
            return m.reply(menu);
        }

        // ---- إرسال HTML ----
        if (fileType === '.html') {
            const tmpPath = path.join(tmpDir, `index_${Date.now()}.html`);
            fs.writeFileSync(tmpPath, htmlContent, 'utf8');
            await conn.sendMessage(m.chat, { document: { url: tmpPath }, fileName: 'index.html', mimetype: 'text/html' }, { quoted: m });
            fs.unlinkSync(tmpPath);
            return;
        }

        // ---- التحليل المتقدم ----
        if (fileType === 'تحليل') {
            let analysis = `🕵️‍♂️ *تحليل متقدم:* ${urlInput}\n\n`;
            try {
                const host = parsedUrl.hostname;
                const ip = (await dns.lookup(host).catch(() => ({ address: 'N/A' }))).address;
                analysis += `🔹 IP: ${ip}\n🔹 Protocol: ${parsedUrl.protocol.toUpperCase()}\n`;
            } catch (e) {}

            let protection = '✅ آمن (لا توجد حماية ظاهرة)';
            if (res.headers['server']?.includes('cloudflare')) protection = '⚠️ محمي بـ Cloudflare';
            analysis += `🔹 Protection: ${protection}\n`;

            let keyPatterns = /(api[_-]?key|token|secret|client_id)[\s]*[:=]['"`][\w-]{8,}['"`]/gi;
            let keys = htmlContent.match(keyPatterns) || [];
            analysis += `🔹 Hidden Keys Found: ${keys.length}\n`;
            if (keys.length > 0) analysis += `\n*المفاتيح المستخرجة:*\n${keys.slice(0, 5).join('\n')}\n`;

            return m.reply(analysis);
        }

        // ---- استخراج المفاتيح المخفية ----
        if (fileType === 'hidden') {
            let allKeys = htmlContent.match(/(api[_-]?key|token|secret|client_id)[\s]*[:=]['"`][\w-]{8,}['"`]/gi) || [];
            if (allKeys.length === 0) return m.reply('❌ لم يتم العثور على مفاتيح مخفية في كود HTML');
            
            const tmpPath = path.join(tmpDir, `keys_${Date.now()}.txt`);
            fs.writeFileSync(tmpPath, allKeys.join('\n'), 'utf8');
            await conn.sendMessage(m.chat, { document: { url: tmpPath }, fileName: 'Extracted_Keys.txt', mimetype: 'text/plain' }, { quoted: m });
            fs.unlinkSync(tmpPath);
            return;
        }

        // ---- سحب ملفات Node و APIs ----
        if (fileType === 'node') {
            let apiLinks = htmlContent.match(/https?:\/\/[^\s'"]+\/api[^\s'"]*/gi) || [];
            if (apiLinks.length === 0) return m.reply('❌ لم يتم العثور على روابط API واضحة.');
            
            return m.reply(`✅ *روابط API المكتشفة:*\n\n${apiLinks.slice(0, 10).join('\n')}`);
        }

        return m.reply('❓ خيار غير صحيح، أرسل الرابط فقط لرؤية القائمة.');

    } catch (err) {
        m.reply(`❌ حدث خطأ: ${err.message}`);
    }
};

handler.command = /^ريكوس$/i;
handler.tags = ['tools'];
handler.help = ['ريكوس <URL>'];

export default handler;
