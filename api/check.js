
const { readRecords } = require('../lib/github');

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).send('METHOD_NOT_ALLOWED');
  }

  const service = String(req.query.Service || '').trim();
  const serial = String(req.query.serial || '').trim();

  if (!service || !serial) {
    return res.status(400).send('MISSING_PARAMETERS');
  }

  try {
    const { records } = await readRecords();

    const authorized = records.some((record) =>
      record.service.toLowerCase() === service.toLowerCase() &&
      record.serial.toUpperCase() === serial.toUpperCase()
    );

    return res.status(200).send(
      authorized ? 'AUTHORIZED' : 'NOT_AUTHORIZED'
    );

  } catch (error) {
    console.error('License verification failed:', error);
    return res.status(503).send('SERVER_ERROR');
  }
};
