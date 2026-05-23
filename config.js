// يجب عليك عدم تعديل اي شئ من بدايه السطر ال13 لعدم تخريب اللبوت #
// 𝑩𝒐𝒅𝒆 𝑪𝒐𝒓𝒍𝒆𝒐𝒏𝒆 𝑩𝑶𝑻-𝑴𝑫
import { watchFile, unwatchFile } from 'fs' 
import chalk from 'chalk'
import { fileURLToPath } from 'url'


global.owner = [
  ['201205083639', '⋰moaz❀⋱', true],
  ['201500813008', 'سكران ببنزين', true],
]


global.mods = []
global.prems = []

global.libreria = 'Baileys'
global.baileys = 'V 6.7.16' 
global.vs = '2.2.0'
global.nameqr = '𝑸𝑹'
global.namebot = 'بـــ𝐆𝐎𝐉𝐎ـــوت'
global.namedev = 'moaz'
global.tg = 'بـــ𝐆𝐎𝐉𝐎ـــوت'
global.sessions = 'bodesessions'
global.jadi = 'JadiBots' 
global.yukiJadibts = true

global.packname = 'بـــ𝐆𝐎𝐉𝐎ـــوت'
global.namebot = 'بـــ𝐆𝐎𝐉𝐎ـــوت'
global.author = 'moaz'
global.moneda = 'Dolar'
global.canalreg = '120363198000393338@newsletter'

global.namecanal = '⌜ بـــ𝐆𝐎𝐉𝐎ـــوت 🤞 ⌟  || بـــ𝐆𝐎𝐉𝐎ـــوت 🤞'
global.canal = ''
global.idcanal = '120363198000393338@newsletter'

global.ch = {
ch1: '120363198000393338@newsletter',
}

global.multiplier = 69 
global.maxwarn = '2'


let file = fileURLToPath(import.meta.url)
watchFile(file, () => {
  unwatchFile(file)
  console.log(chalk.redBright("Update 'config.js'"))
  import(`${file}?update=${Date.now()}`)
})