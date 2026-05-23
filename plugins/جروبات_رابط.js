let handler = async (m, { conn }) => {
  // تحديد اسم المكان ونوعه بناءً على الأيدي
  let name = '';
  let type = '';
  let members = 'غير متاح';

  if (m.isGroup) {
    let groupMetadata = await conn.groupMetadata(m.chat);
    name = groupMetadata.subject;
    type = 'مجموعة (Group)';
    members = groupMetadata.participants.length;
  } else if (m.chat.endsWith('@newsletter')) {
    // في حالة القنوات
    name = 'قناة إخبارية'; 
    type = 'قناة (Newsletter)';
    members = 'مخفي';
  } else {
    name = m.pushName || 'مستخدم';
    type = 'دردشة خاصة (Private)';
    members = '1';
  }

  let message = `
*╭───⊰ 🛡️ ${name.toUpperCase()} ⊱───╮*
*┃ 📍┊ الـنـوع: ${type}*
*┃ 🆔┊ الأيـدي: ${m.chat}*
*┃ 👥┊ الـعـدد/الـحـالة: ${members}*
*╰───⊰ 🛡️ 𝕐𝕦𝕥𝕒 𝔹𝕠𝕥 ⊱───╮*`.trim();

  try {
    await conn.sendMessage(m.chat, { react: { text: '🔍', key: m.key } });
    await conn.sendMessage(m.chat, { text: message }, { quoted: m });
  } catch (e) {
    // في القنوات قد لا يسمح بالريأكشن، نكتفي بالنص
    await conn.sendMessage(m.chat, { text: message }, { quoted: m });
  }
};

handler.help = ['ايدي']
handler.command = /^(ايدي|id|أيدي)$/i;

handler.tags = ['الجروبات']
export default handler;
