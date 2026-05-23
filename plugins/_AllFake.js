import fetch from 'node-fetch'

export async function before(m, { conn }) {
  // هنا بنسحب البيانات من ملف config.js اللي أنت عرفته
  // لو مش موجودين، بنحط قيم افتراضية عشان البوت ميعملش كراش
  let id = global.idcanal || '120363425721769526@newsletter'
  let name = global.namebot || '𝕐𝕦𝕥𝕒 𝔹𝕠𝕥'

  global.rcanal = {
    contextInfo: {
      isForwarded: true,
      forwardingScore: 200,
      forwardedNewsletterMessageInfo: {
        newsletterJid: id,
        serverMessageId: 100,
        newsletterName: name,
      }
    }
  }
}
