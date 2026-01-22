/**
 * Seed Learning Content - Phase 1
 * Topics: Percentages, Time & Work
 * Levels: Basic, Intermediate, Advanced
 *
 * Run: node seedLearningContent.js
 */

require('dotenv').config();
require('colors');
const mongoose = require('mongoose');
const Topic = require('./src/models/Topic');
const LearningContent = require('./src/models/LearningContent');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected'.cyan.underline);
  } catch (error) {
    console.error(`Error: ${error.message}`.red);
    process.exit(1);
  }
};

// Topics to seed
const topicsData = [
  {
    name: 'Percentages',
    description: 'Master percentage calculations, profit/loss, discounts, and percentage-based problems',
    icon: '📊',
    color: '#4CAF50',
    orderIndex: 1
  },
  {
    name: 'Time & Work',
    description: 'Learn time and work problems, efficiency calculations, and work completion scenarios',
    icon: '⏱️',
    color: '#2196F3',
    orderIndex: 2
  }
];

// Learning Content Data
const learningContentData = {
  'Percentages': {
    basic: {
      conceptExplanation: 'Percentages represent parts per hundred and are used to express proportions, rates, and comparisons. Basic percentage calculations involve finding percentages of numbers and converting between percentages, fractions, and decimals.',
      formulas: [
        'Percentage Formula: (Part/Whole) × 100 = Percentage',
        'Finding a percentage: (Percentage/100) × Whole = Part',
        'Percentage increase/decrease: ((New - Old)/Old) × 100'
      ],
      shortcuts: [
        'To find 10%: Divide by 10',
        'To find 1%: Divide by 100',
        'To find 50%: Divide by 2',
        'To find 25%: Divide by 4',
        'To find 20%: Divide by 5'
      ],
      workedExample: 'Problem: What is 25% of 200?\nStep 1: Convert percentage to decimal: 25% = 25/100 = 0.25\nStep 2: Multiply: 0.25 × 200 = 50\nAnswer: 50'
    },
    intermediate: {
      conceptExplanation: 'Intermediate percentages involve profit/loss calculations, successive percentage changes, and mixture problems. Understanding the effects of multiple percentage operations is crucial.',
      formulas: [
        'Profit Percentage: ((Selling Price - Cost Price)/Cost Price) × 100',
        'Loss Percentage: ((Cost Price - Selling Price)/Cost Price) × 100',
        'Successive Changes: If A% increase followed by B% decrease: Net = A - B - (AB/100)%'
      ],
      shortcuts: [
        'Successive increases: Use formula for net effect',
        'Profit/Loss problems: Always calculate on cost price',
        'Mixture problems: Use alligation method',
        'Population problems: Use formula P(1 ± r/100)^n'
      ],
      workedExample: 'Problem: A shopkeeper marks his goods 50% above cost price and gives 20% discount. What is his profit percentage?\n\nStep 1: Let cost price be ₹100\nStep 2: Marked price = ₹100 + 50% of ₹100 = ₹150\nStep 3: Selling price after discount = ₹150 - 20% of ₹150 = ₹150 - ₹30 = ₹120\nStep 4: Profit = ₹120 - ₹100 = ₹20\nStep 5: Profit % = (20/100) × 100 = 20%\n\nAnswer: 20% profit'
    },
    advanced: {
      conceptExplanation: 'Advanced percentages involve complex scenarios like compound growth, depreciation, and intricate mixture problems. These require careful application of percentage concepts in multi-step problems.',
      formulas: [
        'Compound Growth: Final = Initial × (1 + r/100)^n',
        'Depreciation: Final = Initial × (1 - r/100)^n',
        'Alligation: (Cheaper quantity / Difference) × Total quantity'
      ],
      shortcuts: [
        'For compound interest: Use (1 + r/100)^n formula',
        'For mixtures: Use alligation when two qualities mix',
        'For population: Use compound growth formula',
        'For depreciation: Use compound decay formula'
      ],
      workedExample: 'Problem: A mixture contains 40% alcohol. How much pure alcohol must be added to 10 liters to make it 60% alcohol?\n\nThis problem requires replacement method since we cannot reach 60% by adding pure alcohol to 40% mixture.\n\nLet V liters of mixture be replaced with pure alcohol.\nAlcohol removed = 0.4V\nAlcohol added = V\nNet alcohol = 4 - 0.4V + V = 4 + 0.6V\nTotal volume remains 10L\n0.6 = (4 + 0.6V)/10\n6 = 4 + 0.6V\n0.6V = 2\nV = 2/0.6 = 3.33L\n\nAnswer: Replace 3.33L of mixture with pure alcohol'
    }
  },
  'Time & Work': {
    basic: {
      conceptExplanation: 'Time and work problems involve calculating how long it takes for workers to complete tasks individually or together. Basic concepts include work rates and combined work.',
      formulas: [
        'Work Rate: Work done per unit time',
        'Total Work: 1 unit (or LCM of individual times)',
        'Combined Work: Sum of individual work rates'
      ],
      shortcuts: [
        'If A takes x days, work rate = 1/x per day',
        'Together: 1/x + 1/y = 1/z, where z is time together',
        'Man-days: Total work = (men) × (days)'
      ],
      workedExample: 'Problem: A can complete work in 10 days, B in 15 days. How long together?\n\nStep 1: A\'s rate = 1/10 per day\nStep 2: B\'s rate = 1/15 per day\nStep 3: Combined rate = 1/10 + 1/15 = 1/6 per day\nStep 4: Time together = 1 / (1/6) = 6 days\n\nAnswer: 6 days'
    },
    intermediate: {
      conceptExplanation: 'Intermediate time and work problems involve workers leaving/joining, efficiency differences, and complex scenarios with multiple workers.',
      formulas: [
        'Efficiency: Work rate comparison',
        'Leaving/Joining: Calculate work done in phases',
        'Man-hours: (men × hours) for work completion'
      ],
      shortcuts: [
        'When workers leave: Calculate work done so far',
        'Different efficiencies: Convert to same units',
        'Partial work: Use fractions of total work'
      ],
      workedExample: 'Problem: A works twice as fast as B. Together they finish in 6 days. How long for A alone?\n\nStep 1: Let B takes x days, so A takes x/2 days\nStep 2: A\'s rate = 2/x per day, B\'s rate = 1/x per day\nStep 3: Combined: 2/x + 1/x = 3/x = 1/6\nStep 4: 3/x = 1/6 → x = 18 days\nStep 5: A takes x/2 = 9 days\n\nAnswer: A takes 9 days alone'
    },
    advanced: {
      conceptExplanation: 'Advanced time and work problems involve complex scenarios with pipes/cisterns, alternating work patterns, and optimization problems.',
      formulas: [
        'Pipes: Filling/Emptying rates with + and - signs',
        'Alternating: Calculate work in cycles',
        'Optimization: Minimize time or maximize efficiency'
      ],
      shortcuts: [
        'Pipes and cisterns: Net rate = filling - emptying',
        'Alternating work: Use LCM for cycles',
        'Complex leaving: Track work completion phases'
      ],
      workedExample: 'Problem: Two pipes A and B fill tank in 10, 15 hours. Pipe C empties in 12 hours. All open, time to fill?\n\nStep 1: A rate = +1/10, B rate = +1/15, C rate = -1/12\nStep 2: Net rate = 1/10 + 1/15 - 1/12\nStep 3: LCM of 10,15,12 = 60\nStep 4: Net rate = 6/60 + 4/60 - 5/60 = 5/60 per hour\nStep 5: Time = 60/5 = 12 hours\n\nAnswer: 12 hours'
    }
  }
};

const seedLearningContent = async () => {
  try {
    await connectDB();

    // Clear existing topics and learning content
    await Topic.deleteMany({ name: { $in: ['Percentages', 'Time & Work'] } });
    await LearningContent.deleteMany({});
    console.log('Cleared existing Percentages & Time & Work data...'.yellow);

    // Create topics and their learning content
    for (const topicData of topicsData) {
      // Create topic
      const topic = await Topic.create(topicData);
      console.log(`✓ Created topic: ${topic.name}`.green);

      // Get learning content for this topic
      const contentData = learningContentData[topicData.name];

      // Create learning content for each level
      for (const level of ['basic', 'intermediate', 'advanced']) {
        const content = contentData[level];
        await LearningContent.create({
          topicId: topic._id,
          level,
          conceptExplanation: content.conceptExplanation,
          formulas: content.formulas,
          shortcuts: content.shortcuts,
          workedExample: content.workedExample
        });
        console.log(`  ✓ Added ${level} level content`.cyan);
      }
    }

    console.log('\n========================================'.green);
    console.log('✓ Learning Content Seeding Complete!'.green.bold);
    console.log('========================================'.green);
    console.log('\nSeeded:'.white);
    console.log('• 2 Topics (Percentages, Time & Work)'.white);
    console.log('• 6 Learning Content documents (3 levels each)'.white);
    console.log('\nVerify in MongoDB Compass:'.yellow);
    console.log('• Database: aptitude-platform'.yellow);
    console.log('• Collections: topics, learningcontents'.yellow);

    process.exit(0);
  } catch (error) {
    console.error(`Error seeding data: ${error.message}`.red);
    console.error(error);
    process.exit(1);
  }
};

seedLearningContent();
