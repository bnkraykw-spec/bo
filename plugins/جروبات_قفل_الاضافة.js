let handler = async (m, { conn, usedPrefix, command }) => {
    let isClose = command === 'قفل_اضافه'
    
    // تفعيل أو تعطيل ميزة مراجعة الأعضاء الجدد
    await conn.groupUpdateMembershipApprovalMode(m.chat, isClose ? 'on' : 'off')
    
    let text = isClose ? 
        '*🛡️ تم تفعيل قفل الإضافة.. لن يدخل أي عضو إلا بموافقة المشرفين.*' : 
        '*🔓 تم فتح الإضافة.. يمكن للأعضاء الدخول مباشرة عبر الرابط.*'

    await conn.sendMessage(m.chat, {
        text: text,
        footer: 'RAIKO SYSTEM ✅',
        buttons: [{ buttonId: `${usedPrefix}${isClose ? 'فتح_اضافه' : 'قفل_اضافه'}`, buttonText: { displayText: isClose ? '🔓 فتح الإضافة' : '🔒 قفل الإضافة' }, type: 1 }]
    }, { quoted: m })
}

handler.help = ['lockadd', 'unlockadd']
handler.command = /^(قفل_اضافه|فتح_اضافه)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
