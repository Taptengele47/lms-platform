// Example BullMQ background job queue. Requires REDIS_URL to be set.
// This offloads slow operations (bulk emails, certificate PDF generation)
// from the request/response cycle. Wire this up once Redis is available;
// until then, email.service.js sends mail inline, which is fine for low volume.

const { Queue, Worker } = require('bullmq');
const env = require('../config/env');
const emailService = require('../services/email.service');

let connection;
function getConnection() {
  if (!env.redisUrl) return null;
  if (!connection) connection = { url: env.redisUrl };
  return connection;
}

function createEmailQueue() {
  const conn = getConnection();
  if (!conn) {
    console.warn('[jobs] REDIS_URL not set - background email queue disabled');
    return null;
  }
  return new Queue('emails', { connection: conn });
}

function startEmailWorker() {
  const conn = getConnection();
  if (!conn) return null;

  return new Worker(
    'emails',
    async (job) => {
      const { type, payload } = job.data;
      switch (type) {
        case 'campaign':
          return emailService.sendCampaign(payload.to, payload.subject, payload.html);
        default:
          throw new Error(`Unknown email job type: ${type}`);
      }
    },
    { connection: conn }
  );
}

module.exports = { createEmailQueue, startEmailWorker };
