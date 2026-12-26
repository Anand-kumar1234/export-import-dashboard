import dns from 'dns/promises';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = async (email) => {
  const cleaned = email?.trim().toLowerCase();

  if (!cleaned || !EMAIL_REGEX.test(cleaned)) {
    return { valid: false, reason: 'Invalid email format' };
  }

  const domain = cleaned.split('@')[1];

  try {
    const mxRecords = await dns.resolveMx(domain);
    if (mxRecords && mxRecords.length > 0) {
      return { valid: true, reason: 'Valid format and MX record found' };
    }
    return { valid: false, reason: 'No MX record found for domain' };
  } catch (err) {
    return { valid: false, reason: 'Domain unreachable or does not accept email' };
  }
};
