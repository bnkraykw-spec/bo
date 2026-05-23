import { promises as fs } from 'fs';
import { join } from 'path';
import { exec } from 'child_process';

let handler = async (m, { conn, usedPrefix, command }) => {
    // 1. التحقق من وجود ميديا (فيديو) تم عمل رد عليها
    let q = m.quoted ? m.quoted : m;
    let mime = (q.msg || q).mimetype || '';

    if (!/video/.test(mime)) throw `*⚠️ يرجى الرد على مقطع الفيديو الذي تريد تحويله إلى صوت.*`;

    await m.react('⌛');
    await m.reply('⏳ *جاري استخراج الصوت من الفيديو وتحويله إلى MP3...*');

    try {
        // 2. تحميل الفيديو من سيرفرات واتساب
        let media = await q.download();
        if (!media) throw '❌ فشل في تحميل الفيديو من الرسالة.';

        // إنشاء مسارات مؤقتة لحفظ الملفات ومعالجتها
        let tempVideoPath = join(process.cwd(), `tmp/vid_${Date.now()}.mp4`);
        let tempAudioPath = join(process.cwd(), `tmp/aud_${Date.now()}.mp3`);

        // التأكد من وجود مجلد tmp
        await fs.mkdir(join(process.cwd(), 'tmp'), { recursive: true });

        // حفظ الفيديو مؤقتاً
        await fs.writeFile(tempVideoPath, media);

        // 3. استخدام FFmpeg لفصل الصوت وتحويله إلى MP3
        exec(`ffmpeg -i "${tempVideoPath}" -vn -ar 44100 -ac 2 -b:a 192k "${tempAudioPath}"`, async (err) => {
            // حذف الفيديو المؤقت فوراً بعد المعالجة لتوفير المساحة
            await fs.unlink(tempVideoPath).catch(() => {});

            if (err) {
                console.error(err);
                await m.react('❌');
                return m.reply('*❌ حدث خطأ أثناء معالجة الصوت عبر FFmpeg.*');
            }

            // قراءة ملف الصوت الناتج
            let audioBuffer = await fs.readFile(tempAudioPath);

            // 4. إرسال ملف الصوت للمستخدم
            await conn.sendMessage(m.chat, {
                audio: audioBuffer,
                mimetype: 'audio/mpeg',
                ptt: false // إذا جعلتها true سيرسلها كبصمة صوتية (Voice Note)
            }, { quoted: m });

            await m.react('✅');

            // حذف الملف الصوتي المؤقت بعد الإرسال
            await fs.unlink(tempAudioPath).catch(() => {});
        });

    } catch (e) {
        console.error(e);
        await m.react('❌');
        m.reply(typeof e === 'string' ? e : '❌ حدث خطأ غير متوقع أثناء التحويل.');
    }
};

handler.help = ['لصوت'];
handler.tags = ['tools', 'converter'];
handler.command = /^(لصوت|تحويل_لصوت|toaudio|mp3)$/i;

export default handler;