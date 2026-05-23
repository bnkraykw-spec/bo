import fetch from 'node-fetch'

const sessions = {}

const characters = {
  كيلوا: {
    name: 'Killua Zoldyck',
    react: '⚡',
    system:
      'تقمص شخصية كيلوا زولديك من Hunter x Hunter. كن ساخرًا وهادئًا وواثقًا. ممنوع الرد الطويل. رد بجملة واحدة قصيرة جدًا فقط.'
  },

  غون: {
    name: 'Gon Freecss',
    react: '🌿',
    system:
      'تقمص شخصية غون فريكس من Hunter x Hunter. كن لطيفًا ومتحمسًا وإيجابيًا. ممنوع الرد الطويل. رد بجملة واحدة قصيرة جدًا فقط.'
  }
}

const ai = {
  async getCookie() {
    try {
      const res = await fetch(
        'https://gemini.google.com/app'
      )

      const raw = res.headers.get('set-cookie')
      return raw ? raw.split(';')[0] : ''
    } catch {
      return ''
    }
  },

  encode(data) {
    return Buffer.from(
      JSON.stringify(data)
    ).toString('base64')
  },

  decode(data) {
    return JSON.parse(
      Buffer.from(data, 'base64').toString()
    )
  },

  async ask(prompt, system, previousId = null) {
    let cookie = await this.getCookie()
    let resume = null

    if (previousId) {
      try {
        const parsed = this.decode(previousId)
        cookie = parsed.cookie || cookie
        resume = parsed.resume || null
      } catch {}
    }

    const finalPrompt =
`${system}

السؤال: ${prompt}

تذكر:
- رد بجملة واحدة فقط
- الرد يكون قصير جدًا
- بدون شرح
- بدون تعداد
`

    const payload = [
      [finalPrompt],
      ['ar'],
      resume
    ]

    const body = new URLSearchParams({
      'f.req': JSON.stringify([
        null,
        JSON.stringify(payload)
      ])
    })

    const res = await fetch(
      'https://gemini.google.com/_/BardChatUi/data/assistant.lamda.BardFrontendService/StreamGenerate?bl=boq_assistant-bard-web-server_20250729.06_p0&_reqid=2813378&rt=c',
      {
        method: 'POST',
        headers: {
          'content-type':
            'application/x-www-form-urlencoded;charset=UTF-8',
          cookie
        },
        body
      }
    )

    const txt = await res.text()

    let answer = '...'
    let newResume = null

    const matches = [
      ...txt.matchAll(/\n(\[.+?\])\n/gms)
    ]

    for (const m of matches.reverse()) {
      try {
        const outer = JSON.parse(m[1])
        const inner = JSON.parse(outer[0][2])

        const response =
          inner?.[4]?.[0]?.[1]?.[0]

        if (response) {
          answer = response
            .replace(/\*\*/g, '')
            .replace(/\n/g, ' ')
            .trim()

          answer = answer.split(/[.!؟]/)[0] + '.'

          newResume = [
            ...inner[1],
            inner[4][0][0]
          ]

          break
        }
      } catch {}
    }

    const id = this.encode({
      cookie,
      resume: newResume
    })

    return {
      text: answer,
      id
    }
  }
}

let handler = async (m, { conn, command, text }) => {
  if (!text)
    throw 'اكتب ماذا تريد.'

  const char =
    command.toLowerCase() === 'كيلوا'
      ? characters.كيلوا
      : characters.غون

  const sessionKey =
    `${m.sender}_${command}`

  if (text === '--reset') {
    delete sessions[sessionKey]
    return m.reply('تم حذف الذكريات.')
  }

  try {
    await conn.sendMessage(m.chat, {
      react: {
        text: char.react,
        key: m.key
      }
    })

    const prev = sessions[sessionKey]

    const result = await ai.ask(
      text,
      char.system,
      prev
    )

    sessions[sessionKey] = result.id

    await m.reply(
      `*${char.name}:* ${result.text}`
    )
  } catch (e) {
    console.log(e)
    m.reply('لا أستطيع الرد الآن.')
  }
}

handler.help = ['كيلوا', 'غون']
handler.tags = ['ai']
handler.command = /^(كيلوا|غون)$/i

export default handler