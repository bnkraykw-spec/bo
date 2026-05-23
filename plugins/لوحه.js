import express from 'express';
import fileManager from 'express-file-manager';
import { join } from 'path';

let serverStarted = false;

let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (serverStarted) return m.reply(`🌐 لوحة التحكم تعمل بالفعل على الرابط:\nhttp://localhost:3000`);

    const app = express();
    const serverPort = 3000;
    const projectRoot = process.cwd(); // مسار سورس البوت بالكامل

    // تشغيل نظام إدارة الملفات برمجياً داخل المتصفح
    app.use('/files', fileManager(projectRoot, {
        security: {
            allowDelete: true, // تفعيل الحذف
            allowUpload: true, // تفعيل رفع الملفات
            allowDownload: true // تفعيل التحميل
        }
    }));

    app.listen(serverPort, () => {
        console.log(`[Raiko Dashboard] يعمل الآن على منفذ ${serverPort}`);
    });

    serverStarted = true;
    m.reply(`✅ تم تشغيل موقع إدارة الملفات بنجاح!\n\n🔗 افتح متصفح كروم واكتب هذا الرابط:\nhttp://localhost:3000/files`);
};

handler.help = ['لوحة_التحكم'];
handler.tags = ['المطور'];
handler.command = /^(dashboard|لوحه|لوحة)$/i;
handler.rowner = true; // للمطور الأساسي فقط لحماية الملفات

export default handler;
