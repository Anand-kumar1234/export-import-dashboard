import fs from 'fs';
import csv from 'csv-parser';
import Lead from '../models/Lead.js';
import { validateEmail } from '../services/validatorService.js';

// 1. Single lead add karna (duplicate check ke saath)
export const addLead = async (req, res) => {
  try {
    const { name, company, email, phone, website, country, source } = req.body;

    if (!company || !email) {
      return res.status(400).json({ message: 'Company and email are required' });
    }

    const existing = await Lead.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Duplicate lead: email already exists' });
    }

    const check = await validateEmail(email);

    const lead = await Lead.create({
      name,
      company,
      email,
      phone,
      website,
      country,
      source: source || 'Manual',
      emailStatus: check.valid ? 'valid' : 'invalid',
    });

    res.status(201).json(lead);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Saari leads fetch karna (optional filters ke saath)
export const getLeads = async (req, res) => {
  try {
    const { emailStatus, buyerType } = req.query;
    const filter = {};

    if (emailStatus) filter.emailStatus = emailStatus;
    if (buyerType) filter.buyerType = buyerType;

    const leads = await Lead.find(filter).sort({ createdAt: -1 });
    res.json(leads);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 3. CSV upload karke bulk leads import karna
export const uploadCsvLeads = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'CSV file is required' });
  }

  const rows = [];
  const filePath = req.file.path;

  fs.createReadStream(filePath)
    .pipe(csv())
    .on('data', (row) => rows.push(row))
    .on('end', async () => {
      let added = 0;
      let skipped = 0;

      try {
        for (const row of rows) {
          const email = row.email?.trim().toLowerCase();
          const company = row.company?.trim();

          if (!email || !company) {
            skipped++;
            continue;
          }

          const exists = await Lead.findOne({ email });
          if (exists) {
            skipped++;
            continue;
          }

          await Lead.create({
            name: row.name?.trim() || 'Unknown',
            company,
            email,
            phone: row.phone?.trim() || '',
            website: row.website?.trim() || '',
            country: row.country?.trim() || 'USA',
            source: 'CSV',
            emailStatus: 'pending',
          });
          added++;
        }

        // Import ke baad temp CSV file delete kar do
        fs.unlinkSync(filePath);
        res.json({ message: 'CSV processed', added, skipped, total: rows.length });
      } catch (err) {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        res.status(500).json({ message: err.message });
      }
    });
};

// 4. Pending leads ki email validation run karna
export const validatePendingLeads = async (req, res) => {
  try {
    const pendingLeads = await Lead.find({ emailStatus: 'pending' });
    let validCount = 0;
    let invalidCount = 0;

    for (const lead of pendingLeads) {
      const check = await validateEmail(lead.email);
      lead.emailStatus = check.valid ? 'valid' : 'invalid';
      await lead.save();

      if (check.valid) validCount++;
      else invalidCount++;
    }

    res.json({
      message: 'Validation completed',
      checked: pendingLeads.length,
      validCount,
      invalidCount,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
