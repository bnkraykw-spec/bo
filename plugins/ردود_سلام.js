// plugins/auto-reply.js

let handler = m => m
handler.all = async function (m) {
    // استدعاء إعدادات الشات
    let chat = global.db.data.chats[m.chat]

    // التحقق من الشروط: (لا يرد إذا كان البوت، أو الشات محظور، أو المطور أغلق الردود)
    if (m.isBaileys || m.fromMe) return true
    if (chat && chat.isBanned) return true
    if (chat && !chat.autoReply) return true // شرط التحكم (ON/OFF)

    const text = m.text ? m.text.toLowerCase().trim() : ''
    if (!text) return true

    // ردود فردية لكل كلمة
    if (text === 'اهلا') {
        await this.reply(m.chat, 'أهلاً بك يا غالي! ✨', m)
    }
    
    else if (text === 'هلا') {
        await this.reply(m.chat, 'هلا والله، نورت الشات! 👋', m)
    }

    else if (text === 'هلو') {
        await this.reply(m.chat, 'هلوين! كيفك؟ 😊', m)
    }

    else if (text === 'هاي') {
        await this.reply(m.chat, 'هاي! كيف يمكنني مساعدتك؟ ⚡', m)
    }

    else if (text === 'سلام') {
        await this.reply(m.chat, 'أحلى سلام لأحلى شخص! ✋', m)
    }

    else if (text === 'السلام عليكم') {
        await this.reply(m.chat, 'وعليكم السلام ورحمة الله وبركاته، نورتنا! ✨', m)
    }

    else if (text === 'منور') {
        await this.reply(m.chat, 'نورك غطى على البوت يا غالي! 🌟', m)
    }

    else if (text === 'منوره') {
        await this.reply(m.chat, 'نورك عاكس يا طيبة، كلك ذوق! 🌸', m)
    }

    else if (text === 'نورى') {
        await this.reply(m.chat, 'نورك اللي منور الدنيا كلها! ✨', m)
    }

    else if (text === 'منورين') {
        await this.reply(m.chat, 'منورين بوجودكم جميعاً! 🔥', m)
    }

    else if (text === 'كيفك') {
        await this.reply(m.chat, 'بخير الحمد لله، أنت طمنا عنك؟ ✨', m)
    }

    else if (text === 'كيف حالك') {
        await this.reply(m.chat, 'تمام التمام، بشوفتك صرنا أحسن! 😊', m)
    }

    else if (text === 'كيف الحال') {
        await this.reply(m.chat, 'عساك دوم بخير يا رب، الحال طيب! 🙏', m)
    }

    else if (text === 'عامل ايه') {
        await this.reply(m.chat, 'الحمد لله زي الفل، أنت عامل إيه؟ 😄', m)
    }

    else if (text === 'ازيك') {
        await this.reply(m.chat, 'بخير يا صاحبي، تسلم على سؤالك! 💙', m)
    }

    else if (text === 'عامل اية') {
        await this.reply(m.chat, 'بأفضل حال يا بطل، بشرني عنك؟ 👍', m)
    }

    return true
}

handler.tags = ['الردود']
export default handler