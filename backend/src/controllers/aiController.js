import ai from '../../config/gemini.js';
import Lead from '../models/Lead.js';

export const classifyLeads = async (req, res) => {
  try {
    // Sirf valid aur unclassified leads uthao
    const leads = await Lead.find({
      emailStatus: 'valid',
      buyerType: 'unclassified',
    });

    if (leads.length === 0) {
      return res.json({ message: 'No unclassified valid leads found', classified: 0 });
    }

    let b2bCount = 0;
    let individualCount = 0;

    for (const lead of leads) {
      const prompt = `
You are a B2B export sales assistant. Classify this lead for Indian home decor / singing bowls export.
Company: ${lead.company}
Contact Name: ${lead.name}
Email: ${lead.email}
Website: ${lead.website || 'N/A'}

Reply ONLY in valid JSON format with no markdown:
{
  "buyerType": "B2B" or "Individual",
  "reason": "one short line reason"
}
`;

      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: prompt,
        });

        // Agar Gemini galti se markdown ```json ... ``` de de toh use clean kar lo
        const rawText = response.text.replace(/```json|```/g, '').trim();
        const result = JSON.parse(rawText);

        lead.buyerType = result.buyerType === 'B2B' ? 'B2B' : 'Individual';
        lead.aiReason = result.reason || '';
        await lead.save();

        if (lead.buyerType === 'B2B') b2bCount++;
        else individualCount++;
      } catch (err) {
        console.error(`AI error for \${lead.email}:`, err.message);
      }
    }

    res.json({
      message: 'AI classification completed',
      totalChecked: leads.length,
      b2bCount,
      individualCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
