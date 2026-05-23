import { promises as fs } from 'fs';
import { join } from 'path';
import { fileTypeFromBuffer } from 'file-type';

let handler = async (m, { conn, usedPrefix, command, text }) => {
    // 1. تحديد الهدف (الرسالة المحولة إما أن تكون رد على ميديا/نص أو الرسالة نفسها)
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || '';

    await m.react('⌛');

    // المسار الذي حددته لحفظ الملفات
    const saveDir = '/storage/emulated/0/Download/bo/save/';

    try {
        // التأكد من أن المجلد موجود، وإذا لم يكن موجوداً يتم إنشاؤه
        await fs.mkdir(saveDir, { recursive: true });

        // --- [ الحالة الأولى: إذا كان الرد على ميديا (صورة، فيديو، صوت، مستند) ] ---
        if (mime || q.mediaKey) {
            let media = await q.download();
            if (!media) throw '❌ فشل تحميل الميديا، يرجى المحاولة مرة أخرى.';

            // استخراج صيغة الملف الحقيقية
            let fileInfo = await fileTypeFromBuffer(media);
            let ext = fileInfo ? fileInfo.ext : 'bin';
            let fileMime = fileInfo ? fileInfo.mime : mime;

            // تحديد اسم الملف
            let filename = text ? `${text}.${ext}` : `file_${Date.now()}.${ext}`;
            let filePath = join(saveDir, filename);

            // حفظ الملف في المسار المحدد
            await fs.writeFile(filePath, media);

            // قراءة الملف من المسار وإرساله كمستند
            let documentBuffer = await fs.readFile(filePath);

            await conn.sendMessage(m.chat, {
                document: documentBuffer,
                mimetype: fileMime,
                fileName: filename,
                caption: `*✅ تم تحويل الميديا بنجاح إلى مستند !*`
            }, { quoted: m });

            // حذف الملف بعد الإرسال لتوفير مساحة التخزين
            await fs.unlink(filePath).catch(() => {});

        } 
        // --- [ الحالة الثانية: إذا كان الرد على نص عادي أو كتابة نص ] ---
        else if (q.text || text) {
            let txt = q.text || text;
            let filename = text ? `${text.split(' ')[0]}.txt` : `text_${Date.now()}.txt`;
            let filePath = join(saveDir, filename);

            // حفظ النص كملف في المسار المحدد
            await fs.writeFile(filePath, txt, 'utf-8');

            // قراءة الملف وإرساله كمستند نصي
            let documentBuffer = await fs.readFile(filePath);

            await conn.sendMessage(m.chat, {
                document: documentBuffer,
                mimetype: 'text/plain',
                fileName: filename,
                caption: `*✅ تم تحويل النص بنجاح إلى مستند نصي !*`
            }, { quoted: m });

            // حذف الملف بعد الإرسال لتوفير المساحة
            await fs.unlink(filePath).catch(() => {});
        } 
        // --- [ في حالة عدم وجود أي شيء صالح للتحويل ] ---
        else {
            throw `*⚠️ يرجى الرد على (صورة، فيديو، بصمة، أو نص) لتحويله إلى مستند.*`;
        }

        await m.react('✅');

    } catch (e) {
        console.error(e);
        await m.react('❌');
        m.reply(typeof e === 'string' ? e : '❌ حدث خطأ أثناء تحويل الملف إلى مستند.');
    }
};

handler.help = ['لمستند', 'مستند'];
handler.tags = ['tools', 'converter'];
handler.command = /^(لمستند|مستند|لأرشيف|لارشيف)$/i;

export default handler;