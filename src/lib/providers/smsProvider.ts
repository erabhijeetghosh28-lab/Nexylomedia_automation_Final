import { logger } from '../logger';
import * as fs from 'fs';
import * as path from 'path';

const USE_REAL_TWILIO = process.env.FEATURE_USE_REAL_TWILIO === 'true';
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID || '';
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN || '';
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || '';

export async function sendOtp(phone: string, code: string): Promise<void> {
  const message = `Your Nexylo verification code is: ${code}`;
  
  if (USE_REAL_TWILIO && TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
    await sendSmsTwilio(phone, message);
  } else {
    await sendSmsMock(phone, message);
  }
}

export async function sendSms(phone: string, text: string): Promise<void> {
  if (USE_REAL_TWILIO && TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
    await sendSmsTwilio(phone, text);
  } else {
    await sendSmsMock(phone, text);
  }
}

async function sendSmsTwilio(phone: string, message: string): Promise<void> {
  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Authorization': `Basic ${Buffer.from(`${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`).toString('base64')}`,
        },
        body: new URLSearchParams({
          From: TWILIO_PHONE_NUMBER,
          To: phone,
          Body: message,
        }),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Twilio error: ${error}`);
    }

    logger.info({ phone }, 'SMS sent via Twilio');
  } catch (err) {
    logger.error({ err, phone }, 'Failed to send SMS via Twilio');
    throw err;
  }
}

async function sendSmsMock(phone: string, message: string): Promise<void> {
  const mockDir = path.join(process.cwd(), 'storage', 'mock_sms');
  if (!fs.existsSync(mockDir)) {
    fs.mkdirSync(mockDir, { recursive: true });
  }

  const filePath = path.join(mockDir, `sms_${Date.now()}_${phone.replace(/\D/g, '')}.txt`);
  fs.writeFileSync(filePath, `To: ${phone}\nMessage: ${message}\nTimestamp: ${new Date().toISOString()}\n`);

  logger.info({ phone, filePath }, 'SMS saved to mock storage');
}

export function health() {
  return {
    provider: USE_REAL_TWILIO ? 'twilio' : 'mock',
    available: USE_REAL_TWILIO ? !!(TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) : true,
  };
}

