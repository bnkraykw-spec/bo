import { delay } from '@whiskeysockets/baileys'

let handler = async (m, { conn, participants, isAdmin, isBotAdmin }) => {
    // 1. التحقق من شروط التشغيل
    if (!m.isGroup) return m.reply('*⚠️ هـذا الأمـر يـعـمـل فـقـط داخـل الـمـجـمـوعـات!*')
    if (!isAdmin) return m.reply('*⚠️ هـذا الأمـر خـاص بـالـمـشـرفـيـن فـقـط!*')
    if (!isBotAdmin) return m.reply('*⚠️ يـجـب أن يـكـون الـبـوت مـشـرفـاً لـتـنـفـيذ هـذا الإجـراء!*')

    await m.reply('*⏳ جـاري الـضـغـط الـشـامـل... سـحـب الإشـراف مـن الـجـمـيـع وقـفـل الـمـجـمـوعـة.*')

    // 2. تصفية المشرفين: استبعاد البوت نفسه فقط لضمان إكمال العمليات
    let botId = conn.user.jid.split('@')[0] + '@s.whatsapp.net'
    let adminsToDemote = participants.filter(p => p.admin && p.id !== botId).map(p => p.id)

    // 3. سحب الإشراف من الجميع دفعة واحدة
    if (adminsToDemote.length > 0) {
        try {
            await conn.groupParticipantsUpdate(m.chat, adminsToDemote, 'demote')
        } catch (e) {
            console.error('خطأ أثناء سحب الإشراف:', e)
        }
    }

    await delay(500) // انتظار فائق السرعة

    // 4. قفل المحادثة تماماً
    try {
        await conn.groupSettingUpdate(m.chat, 'announcement')
    } catch (e) {
        console.error('خطأ أثناء قفل المجموعة:', e)
    }

    await delay(500)

    // 5. تغيير اسم المجموعة إلى "مزروف باين"
    try {
        await conn.groupUpdateSubject(m.chat, '⚠️ مـزروف بـايـن ⚠️')
    } catch (e) {
        console.error('خطأ أثناء تغيير اسم المجموعة:', e)
    }

    await delay(500)

    // 6. تغيير وصف المجموعة (نص مزخرف طويل وشامل عن الألم والسيطرة)
    try {
        let painDescription = `
*╭─〔 𝕸𝖆𝖟𝖗𝖔𝖔𝖋 𝕭𝖞 𝖄𝖚𝖙𝖆 〕─╼*

*⚠️ تـمـت الـسـيـطـرة عـلـى هـذه الـمـجـمـوعـة ⚠️*

*𝕿𝖍𝖊 𝖕𝖆𝖎𝖓 𝖎𝖘 𝖗𝖊𝖆𝖑, 𝖆𝖓𝖉 𝖎𝖙 𝖊𝖈𝖍𝖔𝖊𝖘 𝖎𝖓 𝖙𝖍𝖊 𝖉𝖆𝖗𝖐𝖓𝖊𝖘𝖘. 𝖂𝖍𝖊𝖓 𝖙𝖍𝖊 𝖘𝖔𝖚𝖑 𝖎𝖘 𝖈𝖗𝖚𝖘𝖍𝖊𝖉, 𝖙𝖍𝖊𝖗𝖊 𝖎𝖘 𝖓𝖔 𝖗𝖔𝖔𝖒 𝖋𝖔𝖗 𝖒𝖊𝖗𝖈𝖞.*

*🏴 الألـم يـتـحـدث حـيـن تـصـمـت الـعـقـول.. فـلا مـجـال لـلـهـرب ولا مـكـان لـلـنـجـاة. لـقـد كـتـبـنـا الـنـهـايـة بـأيـديـنـا، والآن نـمـحـي وجـودكـم بـهـدوء.*

*🔗 𝕻𝖔𝖜𝖊𝖗𝖊𝖉 𝖇𝖞 : 𝖄𝖚𝖙𝖆 𝕿𝖊𝖆𝖒 𝟚𝟘𝟚𝟞*

*╰──────────────────────╼*`.trim()
        
        await conn.groupUpdateDescription(m.chat, painDescription)
        await m.reply('*✅ تـم سـحـب الإشـراف مـن الـجـمـيـع، قـفـل الـشـات، وتـغـيـيـر الاسـم والـوصـف بـنـجـاح تـام!*')
    } catch (e) {
        console.error('خطأ أثناء تعديل الوصف:', e)
        await m.reply('*⚠️ تـم تـنـفـيـذ الـعـمـلـيـات لـكـن تـعـذر تـغـيـيـر الـوصـف.*')
    }
}

handler.help = ['ضغط', 'اضغط']
handler.tags = ['group']
handler.command = /^(ضغط|اضغط)$/i

handler.group = true
handler.admin = true
handler.botAdmin = true

export default handler