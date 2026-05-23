let handler = async (m, { conn, usedPrefix, command }) => {
    let isAdminOnly = command === 'المشرفين'
    
    await conn.groupSettingUpdate(m.chat, isAdminOnly ? 'locked' : 'unlocked')
    
    let text = isAdminOnly ? 
        '*👮‍♂️ تم حصر تعديل بيانات المجموعة للمشرفين فقط.*' : 
        '*👥 يمكن الآن لجميع الأعضاء تعديل بيانات المجموعة.*'

    await conn.sendMessage(m.chat, {
        text: text,
        footer: 'RAIKO CONTROL ✅',
        buttons: [{ buttonId: `${usedPrefix}${isAdminOnly ? 'الكل_يعدل' : 'المشرفين'}`, buttonText: { displayText: isAdminOnly ? '👥 فتح للكل' : '👮‍♂️ قصر للمشرفين' }, type: 1 }]
    }, { quoted: m })
}

handler.command = /^(المشرفين|الكل_يعدل)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true

handler.tags = ['الجروبات']
export default handler
