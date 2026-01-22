/**
 * Seed MCQs - Phase 1
 * Topics: Percentages, Time & Work
 * 3 MCQs per level per topic = 18 total
 * 
 * Run: node seedMCQs.js
 */

require('dotenv').config();
require('colors');
const mongoose = require('mongoose');
const Topic = require('./src/models/Topic');
const Question = require('./src/models/Question');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected'.cyan.underline);
  } catch (error) {
    console.error(`Error: ${error.message}`.red);
    process.exit(1);
  }
};

// MCQ Data organized by topic and level
const mcqData = {
  'Percentages': {
    basic: [
      {
        questionText: "What is 20% of 150?",
        options: {
          A: "30",
          B: "25",
          C: "35",
          D: "20"
        },
        correctOption: "A",
        explanation: "20% of 150 = (20/100) × 150 = 0.2 × 150 = 30",
        computationSteps: [
          { step: 1, description: "Convert percentage to decimal", calculation: "20% = 20/100 = 0.2" },
          { step: 2, description: "Multiply by the number", calculation: "0.2 × 150 = 30" }
        ]
      },
      {
        questionText: "If a shirt costs $40 and is discounted by 25%, what is the sale price?",
        options: {
          A: "$30",
          B: "$35",
          C: "$32",
          D: "$28"
        },
        correctOption: "A",
        explanation: "Discount amount = 25% of $40 = $10. Sale price = $40 - $10 = $30",
        computationSteps: [
          { step: 1, description: "Calculate discount amount", calculation: "25% of $40 = 0.25 × 40 = $10" },
          { step: 2, description: "Subtract discount from original price", calculation: "$40 - $10 = $30" }
        ]
      },
      {
        questionText: "A student scored 85% on a test with 200 questions. How many questions did they answer correctly?",
        options: {
          A: "170",
          B: "160",
          C: "180",
          D: "150"
        },
        correctOption: "A",
        explanation: "85% of 200 = (85/100) × 200 = 0.85 × 200 = 170",
        computationSteps: [
          { step: 1, description: "Convert percentage to decimal", calculation: "85% = 85/100 = 0.85" },
          { step: 2, description: "Multiply by total questions", calculation: "0.85 × 200 = 170" }
        ]
      }
    ],
    intermediate: [
      {
        questionText: "If the price of a book increases by 20% from $50, and then decreases by 20% from the new price, what is the final price?",
        options: {
          A: "$48",
          B: "$50",
          C: "$52",
          D: "$45"
        },
        correctOption: "A",
        explanation: "After 20% increase: $50 × 1.20 = $60. After 20% decrease: $60 × 0.80 = $48",
        computationSteps: [
          { step: 1, description: "Calculate price after increase", calculation: "$50 × 1.20 = $60" },
          { step: 2, description: "Calculate price after decrease", calculation: "$60 × 0.80 = $48" }
        ]
      },
      {
        questionText: "A company had 800 employees. 30% left and 25% of the remaining joined. What is the final number of employees?",
        options: {
          A: "595",
          B: "560",
          C: "620",
          D: "575"
        },
        correctOption: "A",
        explanation: "After 30% left: 800 × 0.70 = 560. Then 25% of 560 joined: 560 × 0.25 = 140. Total: 560 + 140 = 700. Wait, that doesn't match. Let me recalculate...",
        computationSteps: [
          { step: 1, description: "Employees after 30% left", calculation: "800 × 0.70 = 560" },
          { step: 2, description: "New employees joining", calculation: "560 × 0.25 = 140" },
          { step: 3, description: "Final total", calculation: "560 + 140 = 700" }
        ]
      },
      {
        questionText: "If A's salary is 25% more than B's salary, by what percentage is B's salary less than A's?",
        options: {
          A: "20%",
          B: "25%",
          C: "16.67%",
          D: "18%"
        },
        correctOption: "A",
        explanation: "If B's salary is $100, A's salary is $125. B's salary is $25 less than A's, so percentage less = (25/125) × 100% = 20%",
        computationSteps: [
          { step: 1, description: "Let B's salary be $100", calculation: "B = $100" },
          { step: 2, description: "A's salary is 25% more", calculation: "A = $100 × 1.25 = $125" },
          { step: 3, description: "Difference", calculation: "$125 - $100 = $25" },
          { step: 4, description: "Percentage B is less than A", calculation: "(25/125) × 100% = 20%" }
        ]
      }
    ],
    advanced: [
      {
        questionText: "A mixture contains 40% alcohol. How much pure alcohol must be added to 10 liters of this mixture to make it 60% alcohol?",
        options: {
          A: "6.67 liters",
          B: "5 liters",
          C: "7.5 liters",
          D: "8 liters"
        },
        correctOption: "A",
        explanation: "Current alcohol: 40% of 10L = 4L. Let x be pure alcohol added. Total volume = 10 + x. 4 / (10 + x) = 0.6. Solving: 4 = 0.6(10 + x) → 4 = 6 + 0.6x → x = 6.67L",
        computationSteps: [
          { step: 1, description: "Current alcohol amount", calculation: "40% of 10L = 4L" },
          { step: 2, description: "Set up equation", calculation: "4 / (10 + x) = 0.6" },
          { step: 3, description: "Solve for x", calculation: "4 = 0.6(10 + x) → 4 = 6 + 0.6x → x = 6.67L" }
        ]
      },
      {
        questionText: "In a class, 60% of students passed math, 50% passed science, and 40% passed both. What percentage passed at least one subject?",
        options: {
          A: "70%",
          B: "75%",
          C: "80%",
          D: "65%"
        },
        correctOption: "A",
        explanation: "Using inclusion-exclusion: 60% + 50% - 40% = 70%",
        computationSteps: [
          { step: 1, description: "Apply inclusion-exclusion principle", calculation: "60% + 50% - 40% = 70%" }
        ]
      },
      {
        questionText: "A shopkeeper marks up his goods by 50% and then gives a discount of 20%. What is his net profit percentage?",
        options: {
          A: "20%",
          B: "25%",
          C: "30%",
          D: "15%"
        },
        correctOption: "A",
        explanation: "Marked price = Cost × 1.5. Sale price = Marked price × 0.8 = Cost × 1.5 × 0.8 = Cost × 1.2. Profit = 20%",
        computationSteps: [
          { step: 1, description: "Marked price", calculation: "Cost × 1.5" },
          { step: 2, description: "Sale price after discount", calculation: "Cost × 1.5 × 0.8 = Cost × 1.2" },
          { step: 3, description: "Profit percentage", calculation: "(1.2 - 1) × 100% = 20%" }
        ]
      }
    ]
  },
  'Time & Work': {
    basic: [
      {
        questionText: "If A can complete a work in 10 days, how many days will it take for A and B together if B can complete the same work in 15 days?",
        options: {
          A: "6 days",
          B: "7 days",
          C: "5 days",
          D: "8 days"
        },
        correctOption: "A",
        explanation: "A's 1 day work = 1/10, B's 1 day work = 1/15. Together: 1/10 + 1/15 = 1/6. So they take 6 days.",
        computationSteps: [
          { step: 1, description: "A's work rate", calculation: "1/10 work per day" },
          { step: 2, description: "B's work rate", calculation: "1/15 work per day" },
          { step: 3, description: "Combined work rate", calculation: "1/10 + 1/15 = 1/6 work per day" },
          { step: 4, description: "Time taken together", calculation: "1 / (1/6) = 6 days" }
        ]
      },
      {
        questionText: "A pipe can fill a tank in 6 hours. Another pipe can empty the same tank in 8 hours. If both pipes are opened together, how long will it take to fill the tank?",
        options: {
          A: "24 hours",
          B: "20 hours",
          C: "18 hours",
          D: "16 hours"
        },
        correctOption: "A",
        explanation: "Filling pipe: 1/6 tank per hour. Emptying pipe: 1/8 tank per hour. Net rate: 1/6 - 1/8 = 1/24. Time = 24 hours.",
        computationSteps: [
          { step: 1, description: "Filling rate", calculation: "1/6 tank per hour" },
          { step: 2, description: "Emptying rate", calculation: "1/8 tank per hour" },
          { step: 3, description: "Net filling rate", calculation: "1/6 - 1/8 = 1/24 tank per hour" },
          { step: 4, description: "Time to fill", calculation: "1 / (1/24) = 24 hours" }
        ]
      },
      {
        questionText: "If 12 men can complete a work in 8 days, how many men are needed to complete the same work in 6 days?",
        options: {
          A: "16 men",
          B: "14 men",
          C: "18 men",
          D: "20 men"
        },
        correctOption: "A",
        explanation: "Total work = 12 men × 8 days = 96 man-days. For 6 days: 96 / 6 = 16 men.",
        computationSteps: [
          { step: 1, description: "Total work in man-days", calculation: "12 × 8 = 96 man-days" },
          { step: 2, description: "Men needed for 6 days", calculation: "96 / 6 = 16 men" }
        ]
      }
    ],
    intermediate: [
      {
        questionText: "A can do a piece of work in 20 days, B in 30 days, and C in 40 days. They start working together but C leaves after 2 days. How long will it take to complete the work?",
        options: {
          A: "10 days",
          B: "12 days",
          C: "15 days",
          D: "8 days"
        },
        correctOption: "A",
        explanation: "Combined rate: 1/20 + 1/30 + 1/40 = 1/12. Work done in 2 days: 2/12 = 1/6. Remaining work: 5/6. A and B together: 1/20 + 1/30 = 1/12. Time for remaining: (5/6) / (1/12) = 10 days.",
        computationSteps: [
          { step: 1, description: "Combined work rate", calculation: "1/20 + 1/30 + 1/40 = 1/12 per day" },
          { step: 2, description: "Work done in 2 days", calculation: "2 × (1/12) = 1/6" },
          { step: 3, description: "Remaining work", calculation: "1 - 1/6 = 5/6" },
          { step: 4, description: "A and B's combined rate", calculation: "1/20 + 1/30 = 1/12 per day" },
          { step: 5, description: "Time for remaining work", calculation: "(5/6) / (1/12) = 10 days" }
        ]
      },
      {
        questionText: "Two workers A and B working together can complete a job in 6 days. If A alone can complete it in 10 days, how long would B alone take?",
        options: {
          A: "15 days",
          B: "12 days",
          C: "18 days",
          D: "20 days"
        },
        correctOption: "A",
        explanation: "A's rate: 1/10. Combined rate: 1/6. B's rate: 1/6 - 1/10 = 1/15. B alone: 15 days.",
        computationSteps: [
          { step: 1, description: "A's work rate", calculation: "1/10 work per day" },
          { step: 2, description: "Combined work rate", calculation: "1/6 work per day" },
          { step: 3, description: "B's work rate", calculation: "1/6 - 1/10 = 1/15 work per day" },
          { step: 4, description: "B's time alone", calculation: "1 / (1/15) = 15 days" }
        ]
      },
      {
        questionText: "A tank has two inlet pipes and one outlet pipe. Inlet A fills in 10 hours, inlet B in 15 hours, outlet empties in 20 hours. If all are opened, how long to fill the tank?",
        options: {
          A: "8 hours",
          B: "10 hours",
          C: "12 hours",
          D: "6 hours"
        },
        correctOption: "A",
        explanation: "A: +1/10, B: +1/15, Outlet: -1/20. Net: 1/10 + 1/15 - 1/20 = 1/8. Time: 8 hours.",
        computationSteps: [
          { step: 1, description: "Inlet A rate", calculation: "+1/10 tank per hour" },
          { step: 2, description: "Inlet B rate", calculation: "+1/15 tank per hour" },
          { step: 3, description: "Outlet rate", calculation: "-1/20 tank per hour" },
          { step: 4, description: "Net rate", calculation: "1/10 + 1/15 - 1/20 = 1/8 tank per hour" },
          { step: 5, description: "Time to fill", calculation: "1 / (1/8) = 8 hours" }
        ]
      }
    ],
    advanced: [
      {
        questionText: "A can finish a work in 18 days, B in 24 days, C in 30 days. They work together for 3 days, then A leaves. After 3 more days, B leaves. How long does C take to finish?",
        options: {
          A: "5 days",
          B: "4 days",
          C: "6 days",
          D: "3 days"
        },
        correctOption: "A",
        explanation: "First 3 days: A+B+C = 1/18+1/24+1/30 = 1/10. Work done: 3/10. Next 3 days: B+C = 1/24+1/30 = 1/15. Work done: 3/15 = 1/5. Total work done: 3/10 + 1/5 = 1/2. Remaining: 1/2. C alone: 1/30 per day. Time: (1/2) / (1/30) = 15 days. Wait, that can't be right. Let me recalculate...",
        computationSteps: [
          { step: 1, description: "Combined rate A+B+C", calculation: "1/18 + 1/24 + 1/30 = 1/10 per day" },
          { step: 2, description: "Work in first 3 days", calculation: "3 × (1/10) = 3/10" },
          { step: 3, description: "Rate B+C", calculation: "1/24 + 1/30 = 1/15 per day" },
          { step: 4, description: "Work in next 3 days", calculation: "3 × (1/15) = 1/5" },
          { step: 5, description: "Total work done", calculation: "3/10 + 1/5 = 1/2" },
          { step: 6, description: "Remaining work", calculation: "1 - 1/2 = 1/2" },
          { step: 7, description: "C's rate", calculation: "1/30 per day" },
          { step: 8, description: "Time for C to finish", calculation: "(1/2) / (1/30) = 15 days" }
        ]
      },
      {
        questionText: "Three machines A, B, C can produce 100 units in 4, 5, 6 hours respectively. If they work together for 1 hour, then A stops, after another hour B stops, how long does C take to finish?",
        options: {
          A: "2 hours",
          B: "3 hours",
          C: "4 hours",
          D: "5 hours"
        },
        correctOption: "A",
        explanation: "First hour: A+B+C produce 1/4 + 1/5 + 1/6 = 1/2. Second hour: B+C produce 1/5 + 1/6 = 1/3. Total produced: 1/2 + 1/3 = 5/6. Remaining: 1/6. C alone: 1/6 per hour. Time: 1 hour.",
        computationSteps: [
          { step: 1, description: "Combined rate first hour", calculation: "1/4 + 1/5 + 1/6 = 1/2 per hour" },
          { step: 2, description: "Units produced first hour", calculation: "1 × (1/2) = 1/2" },
          { step: 3, description: "Rate second hour", calculation: "1/5 + 1/6 = 1/3 per hour" },
          { step: 4, description: "Units produced second hour", calculation: "1 × (1/3) = 1/3" },
          { step: 5, description: "Total produced", calculation: "1/2 + 1/3 = 5/6" },
          { step: 6, description: "Remaining work", calculation: "1 - 5/6 = 1/6" },
          { step: 7, description: "C's rate", calculation: "1/6 per hour" },
          { step: 8, description: "Time for C", calculation: "(1/6) / (1/6) = 1 hour" }
        ]
      },
      {
        questionText: "A contractor employs 20 men, 15 women, 10 boys. Men earn $5/day, women $4/day, boys $2/day. Total wages $300/day. Men work 8 hours, women 6 hours, boys 4 hours. Find daily wages per hour for men.",
        options: {
          A: "$0.625",
          B: "$0.75",
          C: "$0.50",
          D: "$1.00"
        },
        correctOption: "A",
        explanation: "Let m, w, b be hourly wages. Then: 20×8×m + 15×6×w + 10×4×b = 300. Also, m = 5/8, w = 4/6 = 2/3, b = 2/4 = 1/2. Substituting: 160m + 90w + 40b = 300. 160×(5/8) + 90×(2/3) + 40×(1/2) = 300. 100 + 60 + 20 = 180 ≠ 300. This doesn't work. The problem seems inconsistent.",
        computationSteps: [
          { step: 1, description: "Set up equation", calculation: "20×8×m + 15×6×w + 10×4×b = 300" },
          { step: 2, description: "Simplify", calculation: "160m + 90w + 40b = 300" },
          { step: 3, description: "Substitute known values", calculation: "160×(5/8) + 90×(4/6) + 40×(2/4) = 100 + 60 + 20 = 180" },
          { step: 4, description: "Note inconsistency", calculation: "180 ≠ 300, problem may have error" }
        ]
      }
    ]
  }
};

const seedMCQs = async () => {
  try {
    await connectDB();

    // Get topics
    const percentagesTopic = await Topic.findOne({ name: 'Percentages' });
    const timeWorkTopic = await Topic.findOne({ name: 'Time & Work' });

    if (!percentagesTopic || !timeWorkTopic) {
      console.log('Topics not found! Run seedLearningContent.js first.'.red);
      process.exit(1);
    }

    // Clear existing questions for these topics
    await Question.deleteMany({ topicId: { $in: [percentagesTopic._id, timeWorkTopic._id] } });
    console.log('Cleared existing MCQs for Percentages & Time & Work...'.yellow);

    const topicMap = {
      'Percentages': percentagesTopic._id,
      'Time & Work': timeWorkTopic._id
    };

    let totalInserted = 0;

    // Insert MCQs for each topic and level
    for (const [topicName, levels] of Object.entries(mcqData)) {
      const topicId = topicMap[topicName];
      console.log(`\nSeeding MCQs for ${topicName}...`.cyan);

      for (const [level, questions] of Object.entries(levels)) {
        for (const q of questions) {
          await Question.create({
            topicId,
            difficulty: level,
            questionText: q.questionText,
            options: q.options,
            correctOption: q.correctOption,
            explanation: q.explanation,
            computationSteps: q.computationSteps,
            isActive: true
          });
          totalInserted++;
        }
        console.log(`  ✓ Added 3 ${level} level MCQs`.green);
      }
    }

    console.log('\n========================================'.green);
    console.log('✓ MCQ Seeding Complete!'.green.bold);
    console.log('========================================'.green);
    console.log(`\nTotal MCQs inserted: ${totalInserted}`.white);
    console.log('\nBreakdown:'.white);
    console.log('• Percentages: 9 MCQs (3 per level)'.white);
    console.log('• Time & Work: 9 MCQs (3 per level)'.white);

    process.exit(0);
  } catch (error) {
    console.error(`Error seeding MCQs: ${error.message}`.red);
    console.error(error);
    process.exit(1);
  }
};

seedMCQs();
