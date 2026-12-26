import fs from 'fs';
import transporter from '../../config/mailer.js';
import Lead from '../models/Lead.js';
import EmailLog from '../models/EmailLog.js';

// Email ke beech gap dene ke liye simple delay helper
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 1. Selected leads ko personalized email + PDF attachment bhejna
export const sendCampaignEmails = async (req, res) => {
  const filePath = req.file?.path;
  const attachmentName = req.file?.originalname || '';

  try {
    const { subject, message, leadIds } = req.body;

    if (!subject || !message || !leadIds) {
      return res.status(400).json({ message: 'Subject, message, and leadIds are required' });
    }

    // Frontend FormData se leadIds JSON string banke aata hai
    const parsedIds = typeof leadIds === 'string' ? JSON.parse(leadIds) : leadIds;

    if (!Array.isArray(parsedIds) || parsedIds.length === 0) {
      return res.status(400).json({ message: 'Select at least one lead' });
    }

    // Sirf valid aur jinhe abhi email nahi gaya hai unhi leads ko uthao
    const leads = await Lead.find({
      _id: { $in: parsedIds },
      emailStatus: 'valid',
      emailed: false,
    });

    if (leads.length === 0) {
      return res.status(400).json({ message: 'No eligible valid leads found (already emailed or invalid)' });
    }

    let sentCount = 0;
    let failedCount = 0;

    for (let i = 0; i < leads.length; i++) {
      const lead = leads[i];

      // Template placeholders replace karo
      const personalizedBody = message
        .replaceAll('{{name}}', lead.name !== 'Unknown' ? lead.name : 'Sir/Madam')
        .replaceAll('{{company}}', lead.company);

      const mailOptions = {
        from: process.env.SMTP_USER,
        to: lead.email,
        subject,
        text: personalizedBody,
        attachments: filePath
          ? [{ filename: attachmentName, path: filePath }]
          : [],
      };

      try {
        await transporter.sendMail(mailOptions);

        lead.emailed = true;
        await lead.save();

        await EmailLog.create({
          leadId: lead._id,
          toEmail: lead.email,
          subject,
          attachmentName,
          status: 'sent',
        });

        sentCount++;
      } catch (err) {
        console.error(`Failed to send email to ${lead.email}:`, err.message);
      
        await EmailLog.create({
          leadId: lead._id,
          toEmail: lead.email,
          subject,
          attachmentName,
          status: 'failed',
          error: err.message,
        });

        failedCount++;
      }
    

      // Last email ke baad wait karne ki zaroorat nahi
      if (i < leads.length - 1) {
        await sleep(3000);
      }
    }

    res.json({
      message: 'Email campaign completed',
      totalAttempted: leads.length,
      sentCount,
      failedCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
    console.error('Error in sendCampaignEmails:', err);
  } finally {
    // Kaam khatam hone par temporary PDF delete kar do
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};

// 2. Sent emails ki history fetch karna
export const getEmailHistory = async (req, res) => {
  try {
    const logs = await EmailLog.find()
      .populate('leadId', 'name company country buyerType')
      .sort({ createdAt: -1 });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
