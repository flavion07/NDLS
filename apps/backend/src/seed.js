const mongoose = require('mongoose');

const User = require('./models/User');
const Subject = require('./models/Subject');
const Lesson = require('./models/Lesson');
const Quiz = require('./models/Quiz');
const Result = require('./models/Result');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ndls';

async function seed() {
  await mongoose.connect(MONGO_URI);

  await Promise.all([
    User.deleteMany({}),
    Subject.deleteMany({}),
    Lesson.deleteMany({}),
    Quiz.deleteMany({}),
    Result.deleteMany({}),
  ]);

  const subjects = await Subject.insertMany([
    { name: 'Mathematics', description: 'Core numeracy and problem solving', topics: ['Algebra', 'Geometry'] },
    { name: 'Science', description: 'Physics, chemistry and biology basics', topics: ['Plants', 'Motion'] },
    { name: 'English', description: 'Language, grammar and reading', topics: ['Grammar', 'Comprehension'] },
    { name: 'Social Studies', description: 'History, civics and geography', topics: ['Democracy', 'Maps'] },
  ]);

  const lessons = await Lesson.insertMany([
    {
      title: 'Introduction to Algebra',
      subject: 'Mathematics',
      topic: 'Algebra',
      content: 'Learn variables, expressions, and simple equations.',
      videoPath: 'content/videos/math/algebra-intro.mp4',
      pdfPath: 'content/pdfs/math/algebra-intro.pdf',
    },
    {
      title: 'Basic Geometry Shapes',
      subject: 'Mathematics',
      topic: 'Geometry',
      content: 'Identify and compare common geometric shapes.',
      videoPath: 'content/videos/math/geometry-shapes.mp4',
      pdfPath: 'content/pdfs/math/geometry-shapes.pdf',
    },
    {
      title: 'Plant Life Basics',
      subject: 'Science',
      topic: 'Plants',
      content: 'Understand parts of plants and their functions.',
      videoPath: 'content/videos/science/plants.mp4',
      pdfPath: 'content/pdfs/science/plants.pdf',
    },
    {
      title: 'Parts of Speech',
      subject: 'English',
      topic: 'Grammar',
      content: 'Nouns, verbs, adjectives, and sentence building.',
      videoPath: 'content/videos/english/parts-of-speech.mp4',
      pdfPath: 'content/pdfs/english/parts-of-speech.pdf',
    },
    {
      title: 'Indian Democracy',
      subject: 'Social Studies',
      topic: 'Democracy',
      content: 'Understand institutions and citizen participation.',
      videoPath: 'content/videos/social/democracy.mp4',
      pdfPath: 'content/pdfs/social/democracy.pdf',
    },
  ]);

  const quizzes = await Quiz.insertMany([
    // Mathematics - Algebra
    {
      title: 'Algebra Basics Quiz',
      subject: 'Mathematics',
      topic: 'Algebra',
      difficulty: 'Easy',
      questions: [
        {
          question: 'If x + 2 = 6, what is x?',
          options: ['2', '3', '4', '5'],
          correctAnswer: 2,
        },
        {
          question: 'Which is a variable?',
          options: ['7', 'x', '14', '3'],
          correctAnswer: 1,
        },
        {
          question: 'Simplify: 2x + 3x',
          options: ['5x', '6x', '5x²', 'x'],
          correctAnswer: 0,
        },
        {
          question: 'If 2y = 10, what is y?',
          options: ['5', '8', '12', '20'],
          correctAnswer: 0,
        },
        {
          question: 'What is the value of 3a - 1 when a = 4?',
          options: ['11', '12', '10', '13'],
          correctAnswer: 0,
        },
      ],
    },
    {
      title: 'Algebra Intermediate',
      subject: 'Mathematics',
      topic: 'Algebra',
      difficulty: 'Medium',
      questions: [
        {
          question: 'Solve: 2x + 5 = 13',
          options: ['3', '4', '5', '6'],
          correctAnswer: 1,
        },
        {
          question: 'Factorize: x² + 5x + 6',
          options: ['(x+1)(x+6)', '(x+2)(x+3)', '(x+3)(x+2)', '(x+4)(x+1)'],
          correctAnswer: 1,
        },
        {
          question: 'What is -3 × (-4)?',
          options: ['-12', '12', '-7', '1'],
          correctAnswer: 1,
        },
        {
          question: 'If 3x = 15, then x = ?',
          options: ['5', '3', '15', '12'],
          correctAnswer: 0,
        },
      ],
    },
    // Mathematics - Geometry
    {
      title: 'Geometry Basics Quiz',
      subject: 'Mathematics',
      topic: 'Geometry',
      difficulty: 'Easy',
      questions: [
        {
          question: 'How many sides does a triangle have?',
          options: ['2', '3', '4', '5'],
          correctAnswer: 1,
        },
        {
          question: 'What is the sum of angles in a triangle?',
          options: ['180°', '90°', '360°', '270°'],
          correctAnswer: 0,
        },
        {
          question: 'What shape has 4 equal sides and 4 right angles?',
          options: ['Rectangle', 'Square', 'Rhombus', 'Triangle'],
          correctAnswer: 1,
        },
        {
          question: 'A circle has how many lines of symmetry?',
          options: ['0', '1', 'Infinite', '4'],
          correctAnswer: 2,
        },
        {
          question: 'What is the perimeter of a square with side 5 cm?',
          options: ['10 cm', '15 cm', '20 cm', '25 cm'],
          correctAnswer: 2,
        },
      ],
    },
    {
      title: 'Geometry Advanced',
      subject: 'Mathematics',
      topic: 'Geometry',
      difficulty: 'Medium',
      questions: [
        {
          question: 'What is the area of a rectangle with length 8 and width 5?',
          options: ['13', '26', '40', '80'],
          correctAnswer: 2,
        },
        {
          question: 'Find the area of a triangle with base 6 and height 4',
          options: ['10', '12', '24', '48'],
          correctAnswer: 1,
        },
        {
          question: 'What is the radius of a circle with diameter 10 cm?',
          options: ['5 cm', '10 cm', '20 cm', '15 cm'],
          correctAnswer: 0,
        },
        {
          question: 'A right triangle has angles of 90° and 45°. What is the third angle?',
          options: ['45°', '60°', '90°', '30°'],
          correctAnswer: 0,
        },
      ],
    },
    // Science - Plants
    {
      title: 'Plant Science Quiz',
      subject: 'Science',
      topic: 'Plants',
      difficulty: 'Easy',
      questions: [
        {
          question: 'Which part absorbs water from soil?',
          options: ['Leaf', 'Flower', 'Root', 'Stem'],
          correctAnswer: 2,
        },
        {
          question: 'Chlorophyll helps plants in:',
          options: ['Digestion', 'Breathing', 'Photosynthesis', 'Movement'],
          correctAnswer: 2,
        },
        {
          question: 'What do plants need for photosynthesis?',
          options: ['Water only', 'Light and water', 'Soil only', 'Air only'],
          correctAnswer: 1,
        },
        {
          question: 'Which part of the plant produces seeds?',
          options: ['Leaf', 'Root', 'Flower', 'Stem'],
          correctAnswer: 2,
        },
        {
          question: 'What gas do plants release during photosynthesis?',
          options: ['Nitrogen', 'Oxygen', 'Carbon dioxide', 'Hydrogen'],
          correctAnswer: 1,
        },
      ],
    },
    {
      title: 'Plant Parts and Functions',
      subject: 'Science',
      topic: 'Plants',
      difficulty: 'Medium',
      questions: [
        {
          question: 'The main function of the stem is to:',
          options: ['Absorb water', 'Support and transport', 'Make food', 'Reproduce'],
          correctAnswer: 1,
        },
        {
          question: 'Xylem in plants transports:',
          options: ['Minerals only', 'Water and minerals', 'Sugar', 'Oxygen'],
          correctAnswer: 1,
        },
        {
          question: 'Stomata are found mainly on which part of the leaf?',
          options: ['Upper surface', 'Lower surface', 'Edge', 'Stem'],
          correctAnswer: 1,
        },
        {
          question: 'What is the process by which plants lose water vapor?',
          options: ['Osmosis', 'Transpiration', 'Photosynthesis', 'Respiration'],
          correctAnswer: 1,
        },
      ],
    },
    // Science - Motion
    {
      title: 'Motion Basics Quiz',
      subject: 'Science',
      topic: 'Motion',
      difficulty: 'Easy',
      questions: [
        {
          question: 'What does motion mean?',
          options: ['Staying still', 'Change in position', 'Force applied', 'Speed only'],
          correctAnswer: 1,
        },
        {
          question: 'Speed is measured in:',
          options: ['Meters', 'Seconds', 'Meters per second', 'Kilograms'],
          correctAnswer: 2,
        },
        {
          question: 'Is velocity the same as speed?',
          options: ['Yes', 'No, velocity includes direction', 'Only sometimes', 'Never'],
          correctAnswer: 1,
        },
        {
          question: 'What is acceleration?',
          options: ['Moving forward', 'Change in velocity', 'Stopping motion', 'Resting state'],
          correctAnswer: 1,
        },
        {
          question: 'A car traveling at constant speed is:',
          options: ['Accelerating', 'Not accelerating', 'Always speeding up', 'Slowing down'],
          correctAnswer: 1,
        },
      ],
    },
    {
      title: 'Motion and Forces',
      subject: 'Science',
      topic: 'Motion',
      difficulty: 'Medium',
      questions: [
        {
          question: 'Newton\'s first law states that an object in motion will continue unless:',
          options: ['Time passes', 'A force acts on it', 'It slows down', 'It changes direction'],
          correctAnswer: 1,
        },
        {
          question: 'Friction acts:',
          options: ['With motion', 'Against motion', 'Parallel to motion', 'Upward only'],
          correctAnswer: 1,
        },
        {
          question: 'If an object travels 100 meters in 5 seconds, its speed is:',
          options: ['20 m/s', '25 m/s', '500 m/s', '5 m/s'],
          correctAnswer: 0,
        },
        {
          question: 'Which force keeps planets in orbit?',
          options: ['Friction', 'Gravity', 'Magnetism', 'Electric force'],
          correctAnswer: 1,
        },
      ],
    },
    // English - Grammar
    {
      title: 'Parts of Speech Quiz',
      subject: 'English',
      topic: 'Grammar',
      difficulty: 'Easy',
      questions: [
        {
          question: 'Which word is a noun?',
          options: ['Run', 'Happy', 'Quickly', 'Book'],
          correctAnswer: 3,
        },
        {
          question: 'Which word is a verb?',
          options: ['Blue', 'Jump', 'Beautiful', 'Slowly'],
          correctAnswer: 1,
        },
        {
          question: 'Which word is an adjective?',
          options: ['Run', 'Happy', 'She', 'Quickly'],
          correctAnswer: 1,
        },
        {
          question: 'Identify the adverb: She runs quickly.',
          options: ['She', 'Runs', 'Quickly', 'Period'],
          correctAnswer: 2,
        },
        {
          question: 'Which is a pronoun?',
          options: ['Book', 'Run', 'He', 'Happy'],
          correctAnswer: 2,
        },
      ],
    },
    {
      title: 'Sentence Structure and Grammar',
      subject: 'English',
      topic: 'Grammar',
      difficulty: 'Medium',
      questions: [
        {
          question: 'Choose the correct sentence:',
          options: ['She go to school', 'She goes to school', 'She going to school', 'She gone to school'],
          correctAnswer: 1,
        },
        {
          question: 'Which sentence is in passive voice?',
          options: ['The cat ate the fish', 'The fish was eaten by the cat', 'The cat eats', 'A cat eats fish'],
          correctAnswer: 1,
        },
        {
          question: 'What is the tense of: "I have written"?',
          options: ['Past simple', 'Present perfect', 'Past perfect', 'Future'],
          correctAnswer: 1,
        },
        {
          question: 'Identify the subject in: "The dog runs fast"',
          options: ['Dog', 'The dog', 'Runs', 'Fast'],
          correctAnswer: 1,
        },
      ],
    },
    // English - Comprehension
    {
      title: 'Reading Comprehension Quiz',
      subject: 'English',
      topic: 'Comprehension',
      difficulty: 'Easy',
      questions: [
        {
          question: 'What is the main purpose of a summary?',
          options: ['To extend the text', 'To shorten and capture main ideas', 'To add details', 'To change meaning'],
          correctAnswer: 1,
        },
        {
          question: 'When reading, you should:',
          options: ['Skim only', 'Read every word slowly', 'Read and understand main points', 'Read backwards'],
          correctAnswer: 2,
        },
        {
          question: 'What does inference mean?',
          options: ['Reading aloud', 'Drawing conclusions', 'Memorizing', 'Guessing randomly'],
          correctAnswer: 1,
        },
        {
          question: 'The main idea is usually:',
          options: ['Hidden everywhere', 'In the beginning', 'Obvious and clear', 'Never stated'],
          correctAnswer: 2,
        },
        {
          question: 'What helps with comprehension?',
          options: ['Speed only', 'Vocabulary and focus', 'Ignoring unknown words', 'External noise'],
          correctAnswer: 1,
        },
      ],
    },
    {
      title: 'Advanced Comprehension',
      subject: 'English',
      topic: 'Comprehension',
      difficulty: 'Medium',
      questions: [
        {
          question: 'What is a main idea vs. detail?',
          options: ['Same thing', 'Main idea is central, details support it', 'Details are more important', 'Cannot distinguish'],
          correctAnswer: 1,
        },
        {
          question: 'How should you analyze a text?',
          options: ['Quickly read it', 'Read, understand, question, interpret', 'Skip confusing parts', 'Ask others'],
          correctAnswer: 1,
        },
        {
          question: 'What is the purpose of transition words?',
          options: ['Confuse readers', 'Connect ideas and show flow', 'Make text longer', 'Slow down reading'],
          correctAnswer: 1,
        },
        {
          question: 'When do you need to infer?',
          options: ['Never', 'Only with difficult texts', 'When information is not stated directly', 'Always'],
          correctAnswer: 2,
        },
      ],
    },
    // Social Studies - Democracy
    {
      title: 'Indian Democracy Basics',
      subject: 'Social Studies',
      topic: 'Democracy',
      difficulty: 'Easy',
      questions: [
        {
          question: 'What does democracy mean?',
          options: ['Rule by one', 'Rule by the people', 'Rule by army', 'Rule by wealthy'],
          correctAnswer: 1,
        },
        {
          question: 'India is a:',
          options: ['Monarchy', 'Dictatorship', 'Democratic republic', 'Autocracy'],
          correctAnswer: 2,
        },
        {
          question: 'Who has the right to vote in India?',
          options: ['Only men', 'Only the rich', 'All adult citizens', 'Only the educated'],
          correctAnswer: 2,
        },
        {
          question: 'What is the Parliament of India?',
          options: ['A court', 'A government building', 'The legislature', 'A school'],
          correctAnswer: 2,
        },
        {
          question: 'The Constitution of India guarantees:',
          options: ['Wealth for all', 'Equal rights and freedoms', 'Only education', 'Only food'],
          correctAnswer: 1,
        },
      ],
    },
    {
      title: 'Indian Government and Institutions',
      subject: 'Social Studies',
      topic: 'Democracy',
      difficulty: 'Medium',
      questions: [
        {
          question: 'How many houses does Indian Parliament have?',
          options: ['One', 'Two', 'Three', 'Four'],
          correctAnswer: 1,
        },
        {
          question: 'The President of India is:',
          options: ['Chief executive', 'Ceremonial head', 'Judicial head', 'Military commander'],
          correctAnswer: 1,
        },
        {
          question: 'What is the role of the Prime Minister?',
          options: ['Ceremonial', 'Executive and administrative', 'Judicial', 'Military'],
          correctAnswer: 1,
        },
        {
          question: 'Indian citizens can participate in democracy by:',
          options: ['Voting only', 'Voting and holding office', 'Being silent', 'Following orders'],
          correctAnswer: 1,
        },
      ],
    },
    // Social Studies - Maps/Geography
    {
      title: 'Geography and Maps Basics',
      subject: 'Social Studies',
      topic: 'Maps',
      difficulty: 'Easy',
      questions: [
        {
          question: 'What does a compass show?',
          options: ['Distance', 'Directions', 'Elevation', 'Population'],
          correctAnswer: 1,
        },
        {
          question: 'What is the equator?',
          options: ['North Pole', 'Imaginary line dividing Earth equally', 'Prime Meridian', 'Tropic'],
          correctAnswer: 1,
        },
        {
          question: 'How many continents are there?',
          options: ['5', '6', '7', '8'],
          correctAnswer: 2,
        },
        {
          question: 'Latitude lines run:',
          options: ['North-South', 'East-West', 'Diagonally', 'Randomly'],
          correctAnswer: 1,
        },
        {
          question: 'What is a map key used for?',
          options: ['Decoration', 'Explaining map symbols', 'Measuring distance', 'Finding directions'],
          correctAnswer: 1,
        },
      ],
    },
    {
      title: 'India Geography and Maps',
      subject: 'Social Studies',
      topic: 'Maps',
      difficulty: 'Medium',
      questions: [
        {
          question: 'How many states does India have?',
          options: ['22', '25', '28', '30'],
          correctAnswer: 2,
        },
        {
          question: 'Which is the capital of India?',
          options: ['Mumbai', 'Delhi', 'Calcutta', 'Chennai'],
          correctAnswer: 1,
        },
        {
          question: 'India is located in:',
          options: ['Southeast Asia', 'South Asia', 'East Asia', 'Central Asia'],
          correctAnswer: 1,
        },
        {
          question: 'Punjab is a state in:',
          options: ['South India', 'Northeast India', 'North India', 'East India'],
          correctAnswer: 2,
        },
      ],
    },
  ]);

  const [student] = await User.insertMany([
    {
      name: 'Amanpreet Singh',
      email: 'student@ndls.local',
      password: 'student123',
      role: 'student',
      class: '8',
      school: 'Nabha Government School',
      completedLessonIds: [lessons[0]._id],
    },
    {
      name: 'Harpreet Kaur',
      email: 'teacher@ndls.local',
      password: 'teacher123',
      role: 'teacher',
      class: '8',
      school: 'Nabha Government School',
    },
    {
      name: 'NDLS Administrator',
      email: 'admin@ndls.local',
      password: 'admin123',
      role: 'admin',
      class: '-',
      school: 'Nabha Government School',
    },
  ]);

  await Result.insertMany([
    {
      userId: student._id,
      quizId: quizzes[0]._id,
      subject: 'Mathematics',
      topic: 'Algebra',
      score: 2,
      totalQuestions: 2,
      accuracy: 100,
    },
    {
      userId: student._id,
      quizId: quizzes[1]._id,
      subject: 'Science',
      topic: 'Plants',
      score: 0,
      totalQuestions: 2,
      accuracy: 0,
    },
  ]);

  await mongoose.disconnect();
  console.log(`NDLS seed completed: ${subjects.length} subjects, ${lessons.length} lessons, ${quizzes.length} quizzes.`);
}

seed().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
