let handler = async (m, { conn, args, command }) => {
await m.reply('**سلام عليكم يارب ما اشوفكم تاني^⁩**') 
await  conn.groupLeave(m.chat)}
handler.command = /^(out|leavegc|اخرج|برا)$/i
handler.group = true
handler.rowner = true
handler.tags = ['المطور']
export default handler