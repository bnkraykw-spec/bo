// plugins/thawq.js

let handler = m => m
handler.all = async function (m) {
    // 1. استدعاء إعدادات الشات من قاعدة البيانات
    let chat = global.db.data.chats[m.chat]
    
    // 2. التحقق من الشروط (لا يرد إذا كان البوت هو المرسل، أو إذا كان الشات محظوراً، أو إذا أغلق المطور الردود)
    if (m.isBaileys || m.fromMe) return true
    if (chat && chat.isBanned) return true
    if (chat && !chat.autoReply) return true // هذا السطر هو مفتاح التحكم (ON/OFF)

    const text = m.text ? m.text.toLowerCase().trim() : ''
    
    // قائمة كلمات قسم الذوق والمودة
    const thawqResponses = {
        'حبيبي': 'تسلم يا غالي، كلك ذوق! ❤️',
        'تسلم': 'الله يسلمك ويحفظك من كل شر! ✨',
        'الحمدلله': 'دوم يا رب تكون بخير وبأحسن حال 🤲',
        'دوم': 'تدوم أنفاسك وضحكتك يا رب! ✨',
        'دوما': 'تدوم ضحكتك يا رب! 🌹',
        'حب': 'حبك ربي الذي أحببتني فيه! 🤍',
        'مز': 'ما في مز غيرك يا بطل! 😉🔥',
        'حياتي': 'يا بعد قلبي، تسلم لي هالطلة! 💖',
        'قلبي': 'سلامة قلبك، كلك حنية! 🫶',
        'نبضي': 'الله يسعد قلبك ونبضك! 💞',
        'عمري': 'طال عمرك بالخير والسعادة! 🌹',
        'عنرى': 'طال عمرك بالخير والسعادة! 🌹' 
    }

    if (thawqResponses[text]) {
        await this.reply(m.chat, thawqResponses[text], m)
    }

    return true
}

handler.tags = ['الردود']
export default handler