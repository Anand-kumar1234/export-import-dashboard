import axios from 'axios';
import Lead from '../models/Lead.js';

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

export const discoverLeads = async (req, res) => {
  try {
    const { query, location = '', num = 10 } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ message: 'Search query required hai' });
    }

    const searchQuery = location.trim()
      ? `${query.trim()} ${location.trim()} email OR contact`
      : `${query.trim()} email OR contact`;

    const response = await axios.post(
      'https://google.serper.dev/search',
      { q: searchQuery, num: Number(num) },
      {
        headers: {
          'X-API-KEY': process.env.SERPER_API_KEY,
          'Content-Type': 'application/json',
        },
      }
    );

    const results = response.data.organic || [];
    const savedLeads = [];
    let skipped = 0;

    for (const item of results) {
      const text = `${item.title || ''} ${item.snippet || ''}`;
      const emails = text.match(EMAIL_REGEX) || [];
      const uniqueEmails = [...new Set(emails.map((e) => e.toLowerCase()))];

      if (uniqueEmails.length === 0) continue;

      const email = uniqueEmails[0];
      const existing = await Lead.findOne({ email });
      if (existing) {
        skipped++;
        continue;
      }

      const lead = await Lead.create({
        company: (item.title || 'Unknown Company').split('|')[0].split('-')[0].trim(),
        name: 'Team',
        email,
        status: 'pending',
        type: 'unclassified',
        emailed: false,
      });
      savedLeads.push(lead);
    }

    res.json({
      message: `${savedLeads.length} naye leads save hue (${skipped} duplicates skip hue).`,
      savedCount: savedLeads.length,
      skippedCount: skipped,
      leads: savedLeads,
    });
  } catch (err) {
    console.error('DISCOVERY ERROR:', err.response?.data || err.message);
    res.status(500).json({ message: 'Lead discovery failed', error: err.message });
  }
};
