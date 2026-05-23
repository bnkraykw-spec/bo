// ممنوع التعديل هنا لعدم تخريب البوت 
// المعدل بواسطة غوجو بوت - ٢٠٢٦
import { smsg } from './lib/simple.js'
import { format } from 'util' 
import { fileURLToPath } from 'url'
import path, { join } from 'path'
import { unwatchFile, watchFile } from 'fs'
import chalk from 'chalk'
import fetch from 'node-fetch'

const { proto } = (await import('@whiskeysockets/baileys')).default
const isNumber = x => typeof x === 'number' && !isNaN(x)
const delay = ms => isNumber(ms) && new Promise(resolve => setTimeout(resolve, ms))

export async function handler(chatUpdate) {
    this.msgqueque = this.msgqueque || []
    if (!chatUpdate) return
    this.pushMessage(chatUpdate.messages).catch(console.error)
    let m = chatUpdate.messages[chatUpdate.messages.length - 1]
    if (!m) return
    if (global.db.data == null) await global.loadDatabase()

    try {
        m = smsg(this, m) || m
        if (!m) return
        m.exp = 0
        m.limit = false

        try {
            let user = global.db.data.users[m.sender]
            if (typeof user !== 'object') global.db.data.users[m.sender] = {}
            user = global.db.data.users[m.sender] 

            if (!isNumber(user.exp)) user.exp = 0
            if (!isNumber(user.limit)) user.limit = 10
            if (!('premium' in user)) user.premium = false
            if (!user.premium) user.premiumTime = 0
            if (!('registered' in user)) user.registered = false

            if (!user.registered) {
                if (!('name' in user)) user.name = m.name
                if (!isNumber(user.age)) user.age = -1
                if (!isNumber(user.regTime)) user.regTime = -1
            }

            if (!isNumber(user.afk)) user.afk = -1
            if (!('afkReason' in user)) user.afkReason = ''
            if (!('banned' in user)) user.banned = false
            if (!('useDocument' in user)) user.useDocument = false
            if (!isNumber(user.level)) user.level = 0
            
            if (!isNumber(user.bank)) user.bank = 0
            if (!isNumber(user.money)) user.money = 0
            if (!isNumber(user.denso)) user.denso = 0
            if (!isNumber(user.total_cmds)) user.total_cmds = 0
            if (!('title' in user)) user.title = ''

            let chat = global.db.data.chats[m.chat]
            if (typeof chat !== 'object') global.db.data.chats[m.chat] = {}
            chat = global.db.data.chats[m.chat]

            if (!('isBanned' in chat)) chat.isBanned = false
            if (!('bienvenida' in chat)) chat.bienvenida = true 
            if (!('antiLink' in chat)) chat.antiLink = false
            if (!('onlyLatinos' in chat)) chat.onlyLatinos = false
            if (!('nsfw' in chat)) chat.nsfw = false
            if (!isNumber(chat.expired)) chat.expired = 0

            var settings = global.db.data.settings[this.user.jid]
            if (typeof settings !== 'object') global.db.data.settings[this.user.jid] = {}
            settings = global.db.data.settings[this.user.jid]

            if (!('self' in settings)) settings.self = false
            if (!('autoread' in settings)) settings.autoread = false
        } catch (e) {
            console.error(e)
        }

        if (opts['nyimak']) return
        if (!m.fromMe && opts['self']) return
        if (opts['swonly'] && m.chat !== 'status@broadcast') return
        if (typeof m.text !== 'string') m.text = ''

        let _user = global.db.data && global.db.data.users && global.db.data.users[m.sender]

        const isROwner = [conn.decodeJid(global.conn.user.id), ...global.owner.map(([number]) => number)]
            .map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(m.sender)
        const isOwner = isROwner || m.fromMe
        const isMods = isOwner || global.mods.map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(m.sender)
        const isPrems = isROwner || global.prems.map(v => v.replace(/[^0-9]/g, '') + '@s.whatsapp.net').includes(m.sender) || _user?.premium == true

        if (m.isBaileys) return
        m.exp += Math.ceil(Math.random() * 10)

        let usedPrefix
        const groupMetadata = (m.isGroup ? ((conn.chats[m.chat] || {}).metadata || await this.groupMetadata(m.chat).catch(_ => null)) : {}) || {}
        const participants = (m.isGroup ? groupMetadata.participants : []) || []
        const user = (m.isGroup ? participants.find(u => conn.decodeJid(u.id) === m.sender) : {}) || {}
        const bot = (m.isGroup ? participants.find(u => conn.decodeJid(u.id) == this.user.jid) : {}) || {}
        const isRAdmin = user?.admin == 'superadmin' || false
        const isAdmin = isRAdmin || user?.admin == 'admin' || false
        const isBotAdmin = bot?.admin || false

        // التوثيق المزور الجديد (Fake Reply)
        const fakeGojo = {
            key: { fromMe: false, participant: `0@s.whatsapp.net`, ...(m.chat ? { remoteJid: "status@broadcast" } : {}) },
            message: { contactMessage: { displayName: `سوف تستمتع 🍻 مع بـــ𝐆𝐎𝐉𝐎ـــوت`, vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;Gojo Bot;;;\nFN:Gojo Bot\nEND:VCARD` } }
        }

        if (m.text.match(/^(بحث|هات|جيب|search)\b/i) && !m.isCommand) {
            this.sendMessage(m.chat, {
                text: `*🔍 جاري البحث في الويب عن:* ${m.text.replace(/^(بحث|هات|جيب|search)/i, '').trim()}\n\n_انتظر قليلاً من فضلك..._`,
                contextInfo: {
                    externalAdReply: {
                        title: "GOJO WEB SEARCH",
                        body: "اضغط هنا لمتابعة القناة",
                        thumbnailUrl: "https://telegra.ph/file/3303c7344933a35b801a2.jpg",
                        sourceUrl: "https://www.facebook.com/share/v/1CpupyNojz/",
                        mediaType: 1,
                        showAdAttribution: true
                    }
                }
            }, { quoted: fakeGojo })
        }

        const ___dirname = path.join(path.dirname(fileURLToPath(import.meta.url)), './plugins')
        for (let name in global.plugins) {
            let plugin = global.plugins[name]
            if (!plugin || plugin.disabled) continue

            const str2Regex = str => str.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&')
            let _prefix = plugin.customPrefix ? plugin.customPrefix : conn.prefix ? conn.prefix : global.prefix
            let match = (_prefix instanceof RegExp ? [[_prefix.exec(m.text), _prefix]] : Array.isArray(_prefix) ? _prefix.map(p => { let re = p instanceof RegExp ? p : new RegExp(str2Regex(p)); return [re.exec(m.text), re] }) : typeof _prefix === 'string' ? [[new RegExp(str2Regex(_prefix)).exec(m.text), new RegExp(str2Regex(_prefix))]] : [[[], new RegExp]]).find(p => p[1])

            if (typeof plugin.before === 'function') {
                if (await plugin.before.call(this, m, { match, conn: this, participants, groupMetadata, user, bot, isROwner, isOwner, isRAdmin, isAdmin, isBotAdmin, isPrems, chatUpdate, __dirname: ___dirname, __filename })) continue
            }

            if (typeof plugin !== 'function') continue

            if ((usedPrefix = (match[0] || '')[0])) {
                let noPrefix = m.text.replace(usedPrefix, '')
                let [command, ...args] = noPrefix.trim().split` `.filter(v => v)
                args = args || []
                let _args = noPrefix.trim().split` `.slice(1)
                let text = _args.join` `
                command = (command || '').toLowerCase()
                let fail = plugin.fail || global.dfail
                let isAccept = plugin.command instanceof RegExp ? plugin.command.test(command) : Array.isArray(plugin.command) ? plugin.command.some(cmd => cmd instanceof RegExp ? cmd.test(command) : cmd === command) : typeof plugin.command === 'string' ? plugin.command === command : false

                if (!isAccept) continue

                m.plugin = name
                _user.total_cmds = (_user.total_cmds || 0) + 1

                if (m.chat in global.db.data.chats || m.sender in global.db.data.users) {
                    let chat = global.db.data.chats[m.chat]
                    let user = global.db.data.users[m.sender]
                    if (name != 'group-unbanchat.js' && chat?.isBanned) return
                    if (name != 'owner-unbanuser.js' && user?.banned) return
                }

                if (plugin.rowner && !isROwner) { fail('rowner', m, this, usedPrefix); continue }
                if (plugin.owner && !isOwner) { fail('owner', m, this, usedPrefix); continue }
                if (plugin.premium && !isPrems) { fail('premium', m, this, usedPrefix); continue }
                if (plugin.group && !m.isGroup) { fail('group', m, this, usedPrefix); continue }
                if (plugin.botAdmin && !isBotAdmin) { fail('botAdmin', m, this, usedPrefix); continue }
                if (plugin.admin && !isAdmin) { fail('admin', m, this, usedPrefix); continue }

                m.isCommand = true
                let xp = 'exp' in plugin ? parseInt(plugin.exp) : 17
                m.exp += xp

                let extra = { match, usedPrefix, noPrefix, _args, args, command, text, conn: this, participants, groupMetadata, user, bot, isROwner, isOwner, isRAdmin, isAdmin, isBotAdmin, isPrems, chatUpdate, __dirname: ___dirname, __filename }

                try {
                    await plugin.call(this, m, extra)
                } catch (e) {
                    m.error = e
                    console.error(e)
                    if (e) m.reply(format(e))
                } finally {
                    if (typeof plugin.after === 'function') {
                        try { await plugin.after.call(this, m, extra) } catch (e) { console.error(e) }
                    }
                }
                break
            }
        }
    } catch (e) {
        console.error(e)
    } finally {
        if (m && m.sender && (global.db.data.users[m.sender])) {
            let user = global.db.data.users[m.sender]
            user.exp += m.exp
        }

        try {
            if (!opts['noprint']) {
                const print = await import(`./lib/print.js`)
                await print.default(m, this)
            }
        } catch (e) { console.log(e) }
    }
}

global.dfail = (type, m, conn, usedPrefix) => {
    // التوثيق المزور في الـ dfail
    const fakeGojo = {
        key: { fromMe: false, participant: `0@s.whatsapp.net`, ...(m.chat ? { remoteJid: "status@broadcast" } : {}) },
        message: { contactMessage: { displayName: `سوف تستمتع 🍻 مع بـــ𝐆𝐎𝐉𝐎ـــوت`, vcard: `BEGIN:VCARD\nVERSION:3.0\nN:;Gojo Bot;;;\nFN:Gojo Bot\nEND:VCARD` } }
    }

    const mensajes = {
        rowner: '「⚔️」 *هـذا الأمـر لـعـمـك الـمـطـور الأسـاسـي فـقـط.. لا تـحـاول الـعـبـث مـع الأقـوى.*',
        owner: '「😏」 *هـذا الأمـر لـلـمـطـوريـن فـقـط.. أمـثـالـك لا يـلـمـسـون هـذه الإعـدادات.*',
        premium: '「💎」 *لـلأغـنـيـاء والـنـخـبـة فـقـط.. اذهـب واشـتـرِ رتـبـة أولاً.*',
        group: '「👥」 *تـعـال لـلـمـجـمـوعـة.. لا أحـب الـتـحـدث مـع الـبـشـر فـي الـخـاص.*',
        admin: '「👮‍♂️」 *هـذا لـلأدمـنـات فـقـط.. انـت لا تـمـلـك أي سـلـطـة هـنـا.*',
        botAdmin: '「🤫」 *اجـعـلـنـي أدمـن أولاً.. كـي أريـك قـدراتـي الـلائـنـهـائـيـة.*',
        unreg: '「🌬️」 *سـجـل نـفـسـك أولاً أيـهـا الـنـكـرة.*\n\n*مثال:* .تسجيل غوجو.18'
    }
    const msg = mensajes[type]
    if (msg) return conn.sendMessage(m.chat, {
        text: msg,
        contextInfo: {
            externalAdReply: {
                title: "GOJO BOT SYSTEM ✅",
                body: "اضغط لمشاهدة القناة",
                thumbnailUrl: "https://telegra.ph/file/3303c7344933a35b801a2.jpg", 
                sourceUrl: "https://www.facebook.com/share/v/1CpupyNojz/",
                mediaType: 1,
                showAdAttribution: true,
                renderLargerThumbnail: true 
            }
        }
    }, { quoted: fakeGojo }).then(() => m.react('❌'))
}

const file = fileURLToPath(import.meta.url)
watchFile(file, async () => {
    unwatchFile(file)
    console.log(chalk.magenta("تـم تـحـديـث 'handler.js' بـنـجاح ✅"))
})

