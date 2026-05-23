let toM = a => '@' + a.split('@')[0]
function handler(m, { groupMetadata }) {
let ps = groupMetadata.participants.map(v => v.id)
let a = ps.getRandom()
let b
do b = ps.getRandom()
while (b === a)
m.reply(`${toM(a)}, طلقناهم ياعم اي خدمات😂
${toM(b)},*متزعليش🥺\n\*شوفيلك واحد غيرو`, null, {
mentions: [a, b]
})}
handler.help = ['formarpareja']
handler.command = ['الطلاق','طلاق']
handler.group = true
handler.tags = ['الترفيه']
export default handler
