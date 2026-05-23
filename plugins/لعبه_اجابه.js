import similarity from 'similarity'

const threshold = 0.72

let handler = m => m // تعريف الهاندلر الأساسي

handler.before = async function (m) {
    let id = m.chat

    // التحقق من شروط الرسالة (يجب أن تكون رداً على رسالة البوت وبها نص)
    if (!m.quoted || !m.quoted.fromMe || !m.text || !/استخدم.*انسحب/i.test(m.quoted.text) || /.*hhint/i.test(m.text)) {
        return !0
    }

    this.tebakbendera = this.tebakbendera ? this.tebakbendera : {}

    if (!(id in this.tebakbendera)) {
        // تم تعطيل الرد التلقائي هنا لتجنب إزعاج المستخدمين عند انتهاء اللعبة
        return !0
    }

    if (m.quoted.id == this.tebakbendera[id][0].id) {
        let isSurrender = /^(انسحب|surr?ender)$/i.test(m.text)

        if (isSurrender) {
            clearTimeout(this.tebakbendera[id][3])
            delete this.tebakbendera[id]
            return this.reply(m.chat, '*── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ──*\n*┊:•⪼ ❪🌸❫⇇كنت ممكن تكسب لو فكرت شويه 🐤🍬*\n*── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ──*', m)
        }

        let json = JSON.parse(JSON.stringify(this.tebakbendera[id][1]))

        // التحقق من الإجابة الصحيحة
        if (m.text.toLowerCase().trim() == json.name.toLowerCase().trim()) {
            global.db.data.users[m.sender].exp += this.tebakbendera[id][2]
            this.reply(m.chat, `*── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ──*\n*┊:•⪼ ❪🌸❫⇇مبروك الإجابة صحيحة🐤👏*\n*┊:•⪼الجائزة⇇❪${this.tebakbendera[id][2]} نقطة❫*\n*── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ──*`, m)
            clearTimeout(this.tebakbendera[id][3])
            delete this.tebakbendera[id]
        } 
        // التحقق من نسبة التشابه (قريب من الإجابة)
        else if (similarity(m.text.toLowerCase(), json.name.toLowerCase().trim()) >= threshold) {
            m.reply(`*── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ──*\n*┊:•⪼ ❪🌸❫⇇قربت من الإجابة يا عسلية 🐤🍬*\n*── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ──*`)
        } 
        // إجابة خاطئة
        else {
            this.reply(m.chat, `*── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ──*\n*┊:•⪼ ❪🌸❫⇇إجابتك غلط يا مز/ه🐤💔*\n*── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ── ⋆⋆ ──*`, m)
        }
    }
    return !0
}

export const exp = 0
export default handler // هذا السطر هو الذي يحل المشكلة رقم 6
