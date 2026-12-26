import axios from 'axios';
import * as cheerio from 'cheerio';

const EMAIL_MATCH = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_MATCH = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/g;

const IGNORED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif'];

export const extractContactFromWebsite = async (url) => {
  try {
    const normalizedUrl = url.startsWith('http') ? url : `https://${url}`;

    const { data } = await axios.get(normalizedUrl, {
      timeout: 8000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    const $ = cheerio.load(data);
    const bodyText = $('body').text();

    const emails = [...new Set(bodyText.match(EMAIL_MATCH) || [])].filter((email) => {
      const lower = email.toLowerCase();
      const isImage = IGNORED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      const isDummy = lower.includes('example.com') || lower.includes('sentry.io');
      return !isImage && !isDummy;
    });

    const phones = [...new Set(bodyText.match(PHONE_MATCH) || [])];

    return {
      email: emails[0] || '',
      phone: phones[0] || '',
    };
  } catch (err) {
    return {
      email: '',
      phone: '',
      error: err.message,
    };
  }
};
