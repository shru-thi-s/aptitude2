require('dotenv').config();
require('colors');
const mongoose = require('mongoose');
const User = require('./src/models/User');
const Topic = require('./src/models/Topic');
const LearningContent = require('./src/models/LearningContent');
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

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Topic.deleteMany();
    await LearningContent.deleteMany();
    await Question.deleteMany();
    console.log('Cleared existing data...'.yellow);

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@aptitude.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('Admin user created'.green);

    // Create instructor
    const instructor = await User.create({
      name: 'John Instructor',
      email: 'instructor@aptitude.com',
      password: 'instructor123',
      role: 'instructor'
    });
    console.log('Instructor user created'.green);

    // Create student
    const student = await User.create({
      name: 'Alice Student',
      email: 'student@aptitude.com',
      password: 'student123',
      role: 'student'
    });
    console.log('Student user created'.green);

    // Create Topic 1: Percentages
    const percentagesTopic = await Topic.create({
      domain: 'Quantitative Aptitude',
      title: 'Percentages',
      description: 'Master percentage calculations, conversions, and applications in real-world scenarios',
      difficultyLevel: 'Basic',
      isPublished: true,
      createdBy: instructor._id,
      orderIndex: 1
    });
    console.log('Percentages topic created'.green);

    // Create Learning Content for Percentages
    await LearningContent.create({
      topicId: percentagesTopic._id,
      concepts: 'Percentage is a way to express a number as a fraction of 100. The word "percent" means "per hundred". It is denoted by the symbol %. Understanding percentages is crucial for solving many real-world problems involving discounts, profit/loss, and data analysis.',
      formulas: [
        {
          name: 'Basic Percentage',
          formula: 'Percentage = (Value/Total) × 100',
          description: 'Calculate percentage of a value',
          example: 'If you scored 45 out of 50, percentage = (45/50) × 100 = 90%'
        },
        {
          name: 'Finding Value from Percentage',
          formula: 'Value = (Percentage/100) × Total',
          description: 'Find the actual value when percentage is known',
          example: '30% of 200 = (30/100) × 200 = 60'
        },
        {
          name: 'Percentage Increase',
          formula: '% Increase = ((New - Old)/Old) × 100',
          description: 'Calculate percentage increase',
          example: 'Price increased from 100 to 120: ((120-100)/100) × 100 = 20%'
        }
      ],
      shortcuts: [
        {
          title: 'Quick 10% calculation',
          description: 'To find 10% of any number, simply divide it by 10',
          example: '10% of 250 = 250/10 = 25'
        },
        {
          title: 'Finding 5%',
          description: 'Find 10% and divide by 2',
          example: '5% of 200 = (200/10)/2 = 10'
        },
        {
          title: '1% trick',
          description: 'To find 1%, divide by 100. Then multiply to get any percentage',
          example: '1% of 500 = 5, so 7% = 7 × 5 = 35'
        }
      ],
      tips: [
        'Always convert percentages to fractions or decimals before calculations',
        'Remember common conversions: 50% = 1/2, 25% = 1/4, 75% = 3/4, 20% = 1/5',
        'Practice mental math for common percentages (10%, 20%, 25%, 50%)',
        'Check if your answer makes logical sense (e.g., 20% should be less than 25%)'
      ],
      createdBy: instructor._id
    });
    console.log('Percentages learning content created'.green);

    // Create Questions for Percentages
    const percentageQuestions = [
      {
        questionText: 'What is 20% of 150?',
        options: ['20', '25', '30', '35'],
        correctOptionIndex: 2,
        explanation: 'To find 20% of 150, convert 20% to decimal (0.20) and multiply: 150 × 0.20 = 30',
        computationSteps: [
          { step: 1, description: 'Convert percentage to decimal', calculation: '20% = 20/100 = 0.20' },
          { step: 2, description: 'Multiply with the number', calculation: '150 × 0.20 = 30' }
        ],
        difficultyLevel: 'Basic',
        marks: 1,
        negativeMarks: 0.25
      },
      {
        questionText: 'If a student scores 85 out of 100, what is the percentage?',
        options: ['80%', '85%', '90%', '95%'],
        correctOptionIndex: 1,
        explanation: 'Percentage = (Marks Obtained/Total Marks) × 100 = (85/100) × 100 = 85%',
        computationSteps: [
          { step: 1, description: 'Apply the formula', calculation: 'Percentage = (85/100) × 100' },
          { step: 2, description: 'Simplify', calculation: '= 85%' }
        ],
        difficultyLevel: 'Basic',
        marks: 1,
        negativeMarks: 0.25
      },
      {
        questionText: 'A shirt originally priced at $200 is on sale for $160. What is the discount percentage?',
        options: ['15%', '20%', '25%', '30%'],
        correctOptionIndex: 1,
        explanation: 'Discount = 200 - 160 = 40. Discount % = (40/200) × 100 = 20%',
        computationSteps: [
          { step: 1, description: 'Find the discount amount', calculation: 'Discount = 200 - 160 = 40' },
          { step: 2, description: 'Apply percentage formula', calculation: '(40/200) × 100 = 20%' }
        ],
        difficultyLevel: 'Basic',
        marks: 1,
        negativeMarks: 0.25
      }
    ];

    for (const q of percentageQuestions) {
      await Question.create({
        ...q,
        topicId: percentagesTopic._id,
        createdBy: instructor._id,
        isActive: true
      });
    }
    console.log('Percentages questions created'.green);

    // Create Topic 2: Profit and Loss
    const profitLossTopic = await Topic.create({
      domain: 'Quantitative Aptitude',
      title: 'Profit and Loss',
      description: 'Learn about profit, loss, cost price, selling price, and related calculations',
      difficultyLevel: 'Intermediate',
      isPublished: true,
      createdBy: instructor._id,
      orderIndex: 2
    });
    console.log('Profit and Loss topic created'.green);

    // Create Learning Content for Profit and Loss
    await LearningContent.create({
      topicId: profitLossTopic._id,
      concepts: 'Profit and Loss deals with the financial outcome of buying and selling goods. Cost Price (CP) is the price at which an item is purchased. Selling Price (SP) is the price at which it is sold. Profit occurs when SP > CP, and Loss occurs when SP < CP.',
      formulas: [
        {
          name: 'Profit',
          formula: 'Profit = SP - CP',
          description: 'Calculate profit when selling price is greater than cost price'
        },
        {
          name: 'Loss',
          formula: 'Loss = CP - SP',
          description: 'Calculate loss when cost price is greater than selling price'
        },
        {
          name: 'Profit Percentage',
          formula: 'Profit% = (Profit/CP) × 100',
          description: 'Calculate profit as a percentage of cost price'
        },
        {
          name: 'Loss Percentage',
          formula: 'Loss% = (Loss/CP) × 100',
          description: 'Calculate loss as a percentage of cost price'
        }
      ],
      shortcuts: [
        {
          title: 'Quick Profit/Loss Check',
          description: 'If SP > CP, it\'s profit. If CP > SP, it\'s loss',
          example: 'CP = 100, SP = 120 → Profit (120 > 100)'
        },
        {
          title: 'Finding SP from Profit%',
          description: 'SP = CP × (100 + Profit%)/100',
          example: 'CP = 200, Profit = 10% → SP = 200 × 110/100 = 220'
        }
      ],
      tips: [
        'Always identify CP and SP first',
        'Remember: Profit/Loss % is always calculated on Cost Price',
        'Selling Price can be greater or less than Cost Price',
        'Double-check your calculations for sign errors'
      ],
      createdBy: instructor._id
    });
    console.log('Profit and Loss learning content created'.green);

    // Create Questions for Profit and Loss
    const profitLossQuestions = [
      {
        questionText: 'A product is bought for $500 and sold for $600. What is the profit percentage?',
        options: ['15%', '20%', '25%', '30%'],
        correctOptionIndex: 1,
        explanation: 'Profit = 600 - 500 = 100. Profit% = (100/500) × 100 = 20%',
        computationSteps: [
          { step: 1, description: 'Calculate profit', calculation: 'Profit = SP - CP = 600 - 500 = 100' },
          { step: 2, description: 'Calculate profit percentage', calculation: 'Profit% = (100/500) × 100 = 20%' }
        ],
        difficultyLevel: 'Intermediate',
        marks: 2,
        negativeMarks: 0.5
      },
      {
        questionText: 'If an item is sold at a loss of 10% for $450, what was the cost price?',
        options: ['$480', '$500', '$520', '$550'],
        correctOptionIndex: 1,
        explanation: 'If loss is 10%, then SP = 90% of CP. So, 0.9 × CP = 450, CP = 450/0.9 = 500',
        computationSteps: [
          { step: 1, description: 'Understand the relationship', calculation: 'SP = CP × (100 - Loss%)/100 = CP × 0.9' },
          { step: 2, description: 'Solve for CP', calculation: 'CP = 450/0.9 = 500' }
        ],
        difficultyLevel: 'Intermediate',
        marks: 2,
        negativeMarks: 0.5
      }
    ];

    for (const q of profitLossQuestions) {
      await Question.create({
        ...q,
        topicId: profitLossTopic._id,
        createdBy: instructor._id,
        isActive: true
      });
    }
    console.log('Profit and Loss questions created'.green);

    console.log('\n✅ Sample data seeded successfully!'.green.bold);
    console.log('\n📝 Test Credentials:'.cyan.bold);
    console.log('Admin: admin@aptitude.com / admin123'.yellow);
    console.log('Instructor: instructor@aptitude.com / instructor123'.yellow);
    console.log('Student: student@aptitude.com / student123'.yellow);
    console.log('\n📚 Created:'.cyan.bold);
    console.log('- 3 Users (Admin, Instructor, Student)'.white);
    console.log('- 2 Topics (Percentages, Profit & Loss)'.white);
    console.log('- 2 Learning Contents'.white);
    console.log('- 5 Questions'.white);

    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`.red);
    process.exit(1);
  }
};

// Run the seeder
connectDB().then(() => seedData());
