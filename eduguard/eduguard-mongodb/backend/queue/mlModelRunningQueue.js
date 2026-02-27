const Queue = require('bullmq').Queue;
const { redisConfig } = require('../redisConfig.js');

const mlModelRunningQueue = new Queue('mlModelRunning', {
  connection: redisConfig,
});

module.exports = mlModelRunningQueue;