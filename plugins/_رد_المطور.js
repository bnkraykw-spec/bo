// plugins/رد_المطور.js

let handler = m => m
handler.before = async (m, { conn, isRowner }) => {
    // التحقق من أن المستخدم هو المطور وأن الرسالة عبارة عن رقم
    if (!isRowner) return; 
    if (!m.quoted || !m.text || isNaN(m.text)) return;
    
    // التحقق من أن الرسالة المقتبس منها هي منيو المطور
    if (!m.quoted.text || !m.quoted.text.includes('𝕐𝕦𝕥𝕒 𝔻𝕖𝕧𝕖𝕝𝕠𝕡𝕖𝕣 ℙ𝕒𝕟𝕖𝕝')) return;

    const localCommands = conn.yutaDeveloper || [];
    let index = parseInt(m.text) - 1;

    if (localCommands[index]) {
        let cmd = localCommands[index];
        await m.react('⚙️');
        let executionMsg = `.${cmd}`;
        
        // إرسال الأمر كرسالة جديدة ليقوم البوت بتنفيذه
        return conn.sendMessage(m.chat, { text: executionMsg }, { quoted: m });
    }
}

export default handler