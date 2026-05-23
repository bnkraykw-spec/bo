import axios from 'axios';

// إعدادات البوت العامة (تم تنظيف الروابط الخارجية)
const BOT_NAME = 'BOTY PRO'; 

class TempMail {
  constructor() {
    this.cookie = null;
    this.baseUrl = 'https://tempmail.so';
  }

  async updateCookie(response) {
    if (response.headers['set-cookie']) {
      this.cookie = response.headers['set-cookie'].join('; ');
    }
  }

  async makeRequest(url) {
    const response = await axios({
      method: 'GET',
      url: url,
      headers: {
        'accept': 'application/json',
        'cookie': this.cookie || '',
        'referer': this.baseUrl + '/',
        'x-inbox-lifespan': '600',
        'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0.0.0 Mobile Safari/537.36'
      }
    });
    await this.updateCookie(response);
    return response;
  }

  async initialize() {
    const response = await axios.get(this.baseUrl, {
      headers: {
        'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9',
        'user-agent': 'Mozilla/5.0'
      }
    });
    await this.updateCookie(response);
    return this;
  }

  async getInbox() {
    const url = `${this.baseUrl}/us/api/inbox?requestTime=${Date.now()}&lang=us`;
    const response = await this.makeRequest(url);
    return response.data;
  }

  async getMessage(messageId) {
    const url = `${this.baseUrl}/us/api/inbox/messagehtmlbody/${messageId}?requestTime=${Date.now()}&lang=us`;
    const response = await this.makeRequest(url);
    return response.data;
  }
}

async function createTempMail() {
  const mail = new TempMail();
  await mail.initialize();
  return mail;
}

let handler = async (m, { conn }) => {
  try {
    const mail = await createTempMail();
    const inbox = await mail.getInbox();

    if (!inbox.data?.name) {
      throw new Error('فشل في إنشاء البريد، حاول مجدداً.');
    }

    const emailInfo = `📧 *بـريـد مـؤقـت جـديـد*\n\n✉️ الـبريـد: ${inbox.data.name}\n⏱️ الـصلاحيـة: 10 دقائـق\n📬 الوارد: ${inbox.data.inbox?.length || 0} رسالة\n\n> سأقوم بإرسال أي رسالة تصلك هنا تلقائياً.`;
    await m.reply(emailInfo);

    let isRunning = true;
    const processedMessages = new Set();

    const processInbox = async () => {
      if (!isRunning) return;
      try {
        const updatedInbox = await mail.getInbox();
        if (updatedInbox.data?.inbox?.length > 0) {
          const sortedMessages = [...updatedInbox.data.inbox].sort((a, b) => new Date(b.date) - new Date(a.date));
          for (const message of sortedMessages) {
            if (!processedMessages.has(message.id)) {
              const messageDetail = await mail.getMessage(message.id);
              let cleanContent = messageDetail.data?.html
                ? messageDetail.data.html.replace(/<[^>]*>?/gm, '').trim()
                : 'لا يوجد نص محتوى';
              
              const messageInfo = `📩 *رسـالـة جـديـدة*\n\n👤 مـن: ${message.from}\n📌 الـموضـوع: ${message.subject}\n\n📝 الـمحتـوى:\n${cleanContent}\n\n*${BOT_NAME}*`;
              await conn.sendMessage(m.chat, { text: messageInfo }, { quoted: m });
              processedMessages.add(message.id);
            }
          }
        }
      } catch (err) {
        console.error('خطأ أثناء فحص البريد:', err);
      }
    };

    const interval = setInterval(processInbox, 10000);

    setTimeout(() => {
      isRunning = false;
      clearInterval(interval);
      m.reply(`🗑️ انتهت صلاحية البريد المؤقت الخاص بك.`);
    }, 600000); 

  } catch (error) {
    m.reply(`❌ عذراً، حدث خطأ فني.`);
    console.error(error);
  }
};

handler.command = ['بريد', 'tempmail'];
handler.tags = ['tools'];
handler.help = ['بريد'];

export default handler;
