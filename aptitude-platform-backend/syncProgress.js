/**
 * Sync Progress - One-time script
 * Syncs existing Attempts to Progress collection
 * 
 * Run: node syncProgress.js
 */

require('dotenv').config();
require('colors');
const mongoose = require('mongoose');
const Attempt = require('./src/models/Attempt');
const Progress = require('./src/models/Progress');

const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected'.cyan.underline);
  } catch (error) {
    console.error(`Error: ${error.message}`.red);
    process.exit(1);
  }
};

const syncProgress = async () => {
  await connectDB();

  console.log('\nSyncing Attempts to Progress...'.yellow);

  // Get all attempts
  const attempts = await Attempt.find({});
  console.log(`Found ${attempts.length} attempts to sync`.cyan);

  // Group attempts by user-topic-level
  const progressMap = {};

  for (const attempt of attempts) {
    const key = `${attempt.userId}-${attempt.topicId}-${capitalize(attempt.level)}`;
    
    if (!progressMap[key]) {
      progressMap[key] = {
        userId: attempt.userId,
        topicId: attempt.topicId,
        difficultyLevel: capitalize(attempt.level),
        totalAttempts: 0,
        correctAttempts: 0,
        lastAttemptedAt: attempt.attemptedAt
      };
    }

    progressMap[key].totalAttempts += 1;
    if (attempt.isCorrect) progressMap[key].correctAttempts += 1;
    
    // Keep the latest attempt date
    if (attempt.attemptedAt > progressMap[key].lastAttemptedAt) {
      progressMap[key].lastAttemptedAt = attempt.attemptedAt;
    }
  }

  // Upsert progress records
  let created = 0;
  let updated = 0;

  for (const data of Object.values(progressMap)) {
    const existing = await Progress.findOne({
      userId: data.userId,
      topicId: data.topicId,
      difficultyLevel: data.difficultyLevel
    });

    if (existing) {
      existing.totalAttempts = data.totalAttempts;
      existing.correctAttempts = data.correctAttempts;
      existing.lastAttemptedAt = data.lastAttemptedAt;
      existing.calculateAccuracy();
      await existing.save();
      updated++;
    } else {
      const progress = new Progress(data);
      progress.calculateAccuracy();
      await progress.save();
      created++;
    }
  }

  console.log('\n========================================'.green);
  console.log('✓ Progress Sync Complete!'.green.bold);
  console.log('========================================'.green);
  console.log(`\nCreated: ${created} progress records`.cyan);
  console.log(`Updated: ${updated} progress records`.cyan);

  await mongoose.connection.close();
  console.log('\nDatabase connection closed'.gray);
};

syncProgress().catch(err => {
  console.error('Sync failed:', err);
  process.exit(1);
});
