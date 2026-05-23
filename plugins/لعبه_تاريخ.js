// لعبة التاريخ (أسئلة تاريخية) - تخمين الإجابة
// بواسطة: ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌

import fs from 'fs';

let timeout = 60000;
let poin = 500;

let handler = async (m, { conn, usedPrefix }) => {
    conn.tekateki = conn.tekateki ? conn.tekateki : {};
    let id = m.chat;
    if (id in conn.tekateki) {
        conn.reply(m.chat, '*❍━━━══━━❪🌸❫━━══━━━❍*\n*｢❤️｣⇇ لا زال هناك سؤال هنا*\n*❍━━━══━━❪🌸❫━━══━━━❍*', conn.tekateki[id][0]);
        throw false;
    }
    let tekateki = JSON.parse(fs.readFileSync(`./src/game/تاريخ.json`));
    let json = tekateki[Math.floor(Math.random() * tekateki.length)];
    let _clue = json.response;
    let clue = _clue.replace(/[A-Za-z]/g, '');
    let caption = `*｢🍭｣⇇ السؤال ↶*
> ❀ ${json.question} ❀
*⊏─๋︩︪─๋︩︪─๋︩︪─๋︩︪─═͜⊐❪🍬❫⊏═─๋︩︪─๋︩︪─๋︩︪─๋︩︪─๋︩︪─⊐*
*｢🍥｣⇇ اللاعب ↜❪@${m.sender.split('@')[0]}❫*
*｢🍭｣⇇ الوقت ↜❪${(timeout / 1000).toFixed(2)} ثانية❫*
*｢🍡｣⇇ الجائزة ↜❪ ${poin} نقطة❫*
*⊏─๋︩︪─๋︩︪─๋︩︪─๋︩︪─═͜⊐❪🍬❫⊏═─๋︩︪─๋︩︪─๋︩︪─๋︩︪─๋︩︪─⊐*
*｢🍷｣⇇ المطور: 𝑺𝑶𝑵𝑰𝑪 𝑫𝑬𝑽⃢҉ ســونـيــڪ*
*❍━━━══━━❪🌸❫━━══━━━❍*
> ‌⃟🇲🇦‌ |‌⃟🇲🇦‌|‌`.trim();
    
    conn.tekateki[id] = [
        await conn.reply(m.chat, caption, m),
        json, poin,
        setTimeout(async () => {
            if (conn.tekateki[id]) {
                await conn.reply(m.chat, `*⊏─๋︩︪─๋︩︪─๋︩︪─๋︩︪─═͜⊐❪🍬❫⊏═─๋︩︪─๋︩︪─๋︩︪─๋︩︪─๋︩︪─⊐*\n*｢🍬｣⇇ انتهى الوقت 💔*\n*｢🍡｣⇇ الإجابة ↜❪ ${json.response} ❫*\n*⊏─๋︩︪─๋︩︪─๋︩︪─๋︩︪─═͜⊐❪🍬❫⊏═─๋︩︪─๋︩︪─๋︩︪─๋︩︪─๋︩︪─⊐*`, conn.tekateki[id][0]);
                delete conn.tekateki[id];
            }
        }, timeout)
    ];
};

handler.help = ['تاريخ'];
handler.tags = ['game'];
handler.command = /^(تاريخ)$/i;

export default handler;