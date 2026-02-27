const {  Worker } = require('bullmq');
const mlModelRunningQueue = require('../queue/mlModelRunningQueue.js');
const redisConfig = require('../redisConfig.js');
const path = require('path');
const { spawn } = require('child_process');

const appPath = path.join(__dirname, '../../../../app.py');
const pythonPath = path.resolve(
  __dirname,
  '../../../../.venv/bin/python'
);
console.log(pythonPath);
const mlModelWorker = new Worker('mlModelRunning', async (job) => {
  console.log(`Processing job ${job.id} with data:`, job.data);
  // call app.py here to run the ML model and update the database

  const pythonProcess = spawn(pythonPath, [appPath, JSON.stringify(job.data)]);

  pythonProcess.stdout.on('data', (data) => {
    console.log(`Python output: ${data}`);
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`Python error: ${data}`);
  });

  pythonProcess.on('error', (err) => {
    console.error('Spawn error:', err);
});

  return new Promise((resolve, reject) => {
    pythonProcess.on('close', (code) => {
      if (code === 0) {
        console.log(`Job ${job.id} completed successfully.`);
        resolve();
      } else {
        reject(new Error(`Python process exited with code ${code}`));
      }
    });
  });
}, {
  connection: redisConfig,
});

mlModelWorker.on('completed', (job) => {
  console.log(`Job ${job.id} completed successfully.`);
});

mlModelWorker.on('failed', (job, err) => {
  console.error(`Job ${job.id} failed with error:`, err);
});

console.log('ML Model Worker is running and waiting for jobs...');