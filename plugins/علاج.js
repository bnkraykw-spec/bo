import { delay } from '@whiskeysockets/baileys'

let handler = async (m, { conn, isBotAdmin, isAdmin }) => {
    if (!m.isGroup) return m.reply('*⚠️ هـذا الأمـر يـعـمـل فـقـط داخـل الـمـجـمـوعـات!*')
    if (!isAdmin) return m.reply('*⚠️ هـذا الأمـر خـاص بـالـمـشـرفـيـن فـقـط!*')
    if (!isBotAdmin) return m.reply('*⚠️ يـجـب أن يـكـون الـبـوت مـشـرفـاً لـتـنـفـيذ هـذا الإجـراء!*')

    await m.reply('*⏳ جـاري الـبـدء فـي اسـتـرجـاع جـمـيـع الأعـضـاء الـمـطـروديـن دفـعـة واحـدة...*')

    // قائمة الأرقام المأخوذة من الصورة مباشرة
    const kickedNumbers = [
        '201020819460@s.whatsapp.net',
        '201066592696@s.whatsapp.net',
        '201029224970@s.whatsapp.net',
        '201205551679@s.whatsapp.net',
        '201118532988@s.whatsapp.net',
        '201558829772@s.whatsapp.net',
        '201286924434@s.whatsapp.net',
        '201559285619@s.whatsapp.net',
        '212602201642@s.whatsapp.net',
        '212644648949@s.whatsapp.net',
        '212636502919@s.whatsapp.net',
        '212689952057@s.whatsapp.net',
        '212671735509@s.whatsapp.net',
        '212722838422@s.whatsapp.net',
        '212701699801@s.whatsapp.net',
        '21377583@s.whatsapp.net',
        '213668611634@s.whatsapp.net',
        '213559225430@s.whatsapp.net',
        '21653@s.whatsapp.net',
        '21646807707@s.whatsapp.net',
        '213776844945@s.whatsapp.net',
        '218927491715@s.whatsapp.net',
        '218921435587@s.whatsapp.net',
        '249114836208@s.whatsapp.net',
        '249114833688@s.whatsapp.net',
        '24911823@s.whatsapp.net',
        '249117870188@s.whatsapp.net',
        '249116384898@s.whatsapp.net',
        '249913601038@s.whatsapp.net',
        '249129017139@s.whatsapp.net',
        '249991627634@s.whatsapp.net',
        '249963855219@s.whatsapp.net',
        '249992412611@s.whatsapp.net',
        '966@s.whatsapp.net',
        '963967953799@s.whatsapp.net',
        '963934456167@s.whatsapp.net',
        '967782945687@s.whatsapp.net',
        '967714337547@s.whatsapp.net',
        '967783962096@s.whatsapp.net'
    ];

    try {
        let code = await conn.groupInviteCode(m.chat)
        let inviteLink = 'https://chat.whatsapp.com/' + code

        let successCount = 0
        let failedCount = 0

        for (let user of kickedNumbers) {
            try {
                // محاولة الإضافة
                let res = await conn.groupParticipantsUpdate(m.chat, [user], 'add')
                
                // إذا لم يقبل بسبب الخصوصية
                if (res && res[0]?.status === '403') {
                    await conn.sendMessage(user, { text: `*مرحباً، تم إلغاء طردك من المجموعة. يمكنك العودة عبر الرابط:*\n${inviteLink}` })
                }
                successCount++
            } catch (e) {
                failedCount++
            }
            await delay(1200) // تأخير لتجنب حظر رقم البوت
        }

        await m.reply(`*✅ اكـتـمـلـت الـعـمـلـيـة بـنـجـاح!*\n\n*🟢 تـمـت إعـادة: ${successCount} عـضـو.*\n*🔴 تـعـذر إضـافـة: ${failedCount} عـضـو (بـسـبـب الـخـصـوصـيـة وتـم إرسـال الـرابـط فـي الـخـاص).*`)

    } catch (e) {
        console.error(e)
        await m.reply('*❌ حـدث خـطأ غـيـر مـتـوقـع أثـنـاء مـحـاولـة الاسـتـرجـاع.*')
    }
}

handler.help = ['علاج', 'استرجاع']
handler.tags = ['group']
handler.command = /^(علاج|استرجاع)$/i

handler.group = true
handler.admin = true
handler.botAdmin = true

export default handler