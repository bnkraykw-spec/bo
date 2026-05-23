let handler = async (m, { conn, command, text }) => {
let user = m.sender;
  let Lie = `╭━━━[ *الطلب نسبه الصراحه* ]━━━━⬣
┃(@${user.split('@')[0]})
*❈↲ نسبة الصراحه 🦉  ${Math.floor(Math.random() * 100)}%* *من 100%*
│
╰━━━〔 *🛡️ 1.4.9* 〕━━━━━⬣
`.trim()
m.reply(Lie, null, { mentions: conn.parseMention(Lie) })}
handler.help = ['Lie']
handler.command = /^(صراحتي)$/i
handler.tags = ['الترفيه']
export default handler
