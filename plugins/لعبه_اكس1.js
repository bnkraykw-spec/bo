import { format } from 'util'

let debugMode = false
let winScore = 500  // الجائزة للفائز
let playScore = 50  // الجائزة للتعادل

let handler = m => m

handler.before = async function (m) {
    let ok
    let isWin = false
    let isTie = false
    let isSurrender = false
    this.game = this.game ? this.game : {}
    
    // البحث عن الغرفة النشطة
    let room = Object.values(this.game).find(room => room.id && room.game && room.state && room.id.startsWith('tictactoe') && [room.game.playerX, room.game.playerO].includes(m.sender) && room.state == 'PLAYING')
    
    if (room) {
        if (!/^([1-9]|(me)?nyerah|surr?ender|انسحب)$/i.test(m.text))
            return !0
            
        isSurrender = !/^[1-9]$/.test(m.text)
        
        if (m.sender !== room.game.currentTurn) { 
            if (!isSurrender) return !0
        }

        if (!isSurrender && 1 > (ok = room.game.turn(m.sender === room.game.playerO, parseInt(m.text) - 1))) {
            m.reply({
                '-3': 'اللعبة انتهت بالفعل',
                '-2': 'مربع غير صالح',
                '-1': 'موقع غير صالح',
                0: 'موقع غير صالح',
            }[ok])
            return !0
        }

        if (m.sender === room.game.winner) isWin = true
        else if (room.game.board === 511) isTie = true
        
        let arr = room.game.render().map(v => {
            return {
                X: '❎',
                O: '⭕',
                1: '1️⃣',
                2: '2️⃣',
                3: '3️⃣',
                4: '4️⃣',
                5: '5️⃣',
                6: '6️⃣',
                7: '7️⃣',
                8: '8️⃣',
                9: '9️⃣',
            }[v]
        })

        if (isSurrender) {
            room.game._currentTurn = m.sender === room.game.playerX
            isWin = true
        }

        let winner = isSurrender ? room.game.currentTurn : room.game.winner
        let str = `
${isWin ? `@${winner.split('@')[0]} انت الفائز 🎉 *+${winScore} XP*` : isTie ? `انتهت اللعبة بالتعادل 🤝 *+${playScore} XP*` : `لقد حان دورك ${['❎', '⭕'][1 * room.game._currentTurn]} (@${room.game.currentTurn.split('@')[0]})`} 

${arr.slice(0, 3).join('')}
${arr.slice(3, 6).join('')}
${arr.slice(6).join('')}

▩ *اللاعب 1* ❎ : @${room.game.playerX.split('@')[0]} 
▩ *اللاعب 2* ⭕ : @${room.game.playerO.split('@')[0]}

اكتب *انسحب* للانسحاب 
`.trim()

        let users = global.db.data.users
        if ((room.game._currentTurn ^ isSurrender ? room.x : room.o) !== m.chat)
            room[room.game._currentTurn ^ isSurrender ? 'x' : 'o'] = m.chat

        if (room.x !== room.o) {
            await this.reply(room.x, str, m, { mentions: this.parseMention(str) })
        } else {
            await this.reply(room.chat, str, m, { mentions: this.parseMention(str) })
        }

        if (isTie || isWin) {
            users[room.game.playerX].exp += playScore
            users[room.game.playerO].exp += playScore
            if (isWin) users[winner].exp += winScore - playScore
            delete this.game[room.id]
        }
    }
    return !0
}

export default handler // إصلاح الخطأ رقم 7
