// Quiz Manager - Improved Quiz System
const QuizManager = {
    current: null,
    currentQuestionIndex: 0,
    selectedAnswers: [],
    startTime: null,
    quizTypes: {
        SURAH: 'surah',
        VERSES: 'verses',
        TRANSLATION: 'translation',
        MEMORIZATION: 'memorization',
        WORD_MEANING: 'word_meaning',
        KIDS_WORD_GAME: 'kids_word_game',
        KIDS_QUIZ: 'kids_quiz'
    },

    // Initialize a new quiz
    initializeQuiz(type = 'surah', config = {}) {
        console.log(`📝 Initializing ${type} quiz...`);
        
        const quranData = StorageManager.getAllQuranData();
        if (!quranData || quranData.length === 0) {
            throw new Error('Quran data not available. Please download data first.');
        }

        this.selectedAnswers = [];
        this.currentQuestionIndex = 0;
        this.startTime = new Date();

        switch(type) {
            case this.quizTypes.SURAH:
                this.current = this.createSurahQuiz(quranData, config);
                break;
            case this.quizTypes.VERSES:
                this.current = this.createVerseQuiz(quranData, config);
                break;
            case this.quizTypes.TRANSLATION:
                this.current = this.createTranslationQuiz(quranData, config);
                break;
            case this.quizTypes.MEMORIZATION:
                this.current = this.createMemorizationQuiz(quranData, config);
                break;
            case this.quizTypes.WORD_MEANING:
                this.current = this.createWordMeaningQuiz(quranData, config);
                break;
            case this.quizTypes.KIDS_WORD_GAME:
                this.current = this.createKidsWordGame(quranData, config);
                break;
            case this.quizTypes.KIDS_QUIZ:
                this.current = this.createKidsQuiz(quranData, config);
                break;
            default:
                this.current = this.createSurahQuiz(quranData, config);
        }

        return this.current;
    },

    // Create Surah identification quiz
    createSurahQuiz(quranData, config = {}) {
        const numQuestions = config.numQuestions || 10;
        const questions = [];
        const usedSurahs = new Set();

        for (let i = 0; i < Math.min(numQuestions, quranData.length); i++) {
            let randomSurah;
            do {
                randomSurah = quranData[Math.floor(Math.random() * quranData.length)];
            } while (usedSurahs.has(randomSurah.number) && usedSurahs.size < Math.min(numQuestions * 2, quranData.length));
            
            usedSurahs.add(randomSurah.number);

            // Get a random verse from this Surah
            const randomVerse = randomSurah.verses[Math.floor(Math.random() * randomSurah.verses.length)];

            // Create options: correct answer and 3 random Surahs
            const options = [randomSurah.name];
            const otherSurahs = new Set([randomSurah.number]);

            while (options.length < 4) {
                const randomOption = quranData[Math.floor(Math.random() * quranData.length)];
                if (!otherSurahs.has(randomOption.number)) {
                    options.push(randomOption.name);
                    otherSurahs.add(randomOption.number);
                }
            }

            // Shuffle options
            const shuffledOptions = this.shuffleArray(options);

            questions.push({
                id: i + 1,
                type: 'surah_identification',
                question: `Which Surah does this verse belong to?\n\n${randomVerse.arabic}`,
                verse: randomVerse.arabic,
                bangla: randomVerse.bangla,
                correctAnswer: randomSurah.name,
                options: shuffledOptions,
                surahNumber: randomSurah.number,
                difficulty: 'medium'
            });
        }

        return {
            type: 'surah',
            title: 'Surah Identification Quiz',
            description: 'Identify which Surah each verse belongs to',
            totalQuestions: questions.length,
            questions: questions,
            timeLimit: numQuestions * 30 // 30 seconds per question
        };
    },

    // Create verse matching quiz
    createVerseQuiz(quranData, config = {}) {
        const numQuestions = config.numQuestions || 8;
        const questions = [];
        const selectedSurahs = quranData.sort(() => 0.5 - Math.random()).slice(0, 10);

        let questionId = 1;
        for (let i = 0; i < Math.min(numQuestions, selectedSurahs.length); i++) {
            const surah = selectedSurahs[i];
            const allVerses = surah.verses;
            
            if (allVerses.length < 2) continue;

            const randomVerse = allVerses[Math.floor(Math.random() * allVerses.length)];
            const options = [randomVerse.arabic];
            const usedIndices = new Set([allVerses.indexOf(randomVerse)]);

            // Get 3 other verses from different Surahs
            while (options.length < 4) {
                const randomSurah = quranData[Math.floor(Math.random() * quranData.length)];
                const randomOtherVerse = randomSurah.verses[Math.floor(Math.random() * randomSurah.verses.length)];
                if (!options.includes(randomOtherVerse.arabic)) {
                    options.push(randomOtherVerse.arabic);
                }
            }

            questions.push({
                id: questionId++,
                type: 'verse_matching',
                question: `Match the Bangla translation:\n\n${randomVerse.bangla}`,
                correctAnswer: randomVerse.arabic,
                options: this.shuffleArray(options),
                surahNumber: surah.number,
                verseNumber: randomVerse.number,
                difficulty: 'hard'
            });
        }

        return {
            type: 'verses',
            title: 'Verse Matching Quiz',
            description: 'Match Bangla translation to Arabic verse',
            totalQuestions: questions.length,
            questions: questions,
            timeLimit: numQuestions * 45
        };
    },

    // Create translation quiz
    createTranslationQuiz(quranData, config = {}) {
        const numQuestions = config.numQuestions || 10;
        const questions = [];
        const selectedSurahs = quranData.sort(() => 0.5 - Math.random()).slice(0, 15);

        let questionId = 1;
        for (let i = 0; i < Math.min(numQuestions, selectedSurahs.length); i++) {
            const surah = selectedSurahs[i];
            const randomVerse = surah.verses[Math.floor(Math.random() * surah.verses.length)];

            // Create translation options
            const correctTranslation = randomVerse.bangla;
            const options = [correctTranslation];

            // Add 3 random translations from other verses
            const otherVerses = surah.verses.filter(v => v.number !== randomVerse.number).sort(() => 0.5 - Math.random()).slice(0, 3);
            options.push(...otherVerses.map(v => v.bangla).slice(0, 3));

            // If not enough options, add from other Surahs
            while (options.length < 4) {
                const randomSurah = quranData[Math.floor(Math.random() * quranData.length)];
                const randomOtherVerse = randomSurah.verses[Math.floor(Math.random() * randomSurah.verses.length)];
                if (!options.includes(randomOtherVerse.bangla)) {
                    options.push(randomOtherVerse.bangla);
                }
            }

            questions.push({
                id: questionId++,
                type: 'translation',
                question: `What is the Bangla translation of:\n\n${randomVerse.arabic}`,
                arabic: randomVerse.arabic,
                correctAnswer: correctTranslation,
                options: this.shuffleArray(options.slice(0, 4)),
                surahNumber: surah.number,
                verseNumber: randomVerse.number,
                difficulty: 'easy'
            });
        }

        return {
            type: 'translation',
            title: 'Translation Quiz',
            description: 'Select the correct Bangla translation',
            totalQuestions: questions.length,
            questions: questions,
            timeLimit: numQuestions * 30
        };
    },

    // Create memorization quiz
    createMemorizationQuiz(quranData, config = {}) {
        const numQuestions = config.numQuestions || 5;
        const questions = [];
        const selectedSurahs = quranData.sort(() => 0.5 - Math.random()).slice(0, 8);

        let questionId = 1;
        for (let i = 0; i < Math.min(numQuestions, selectedSurahs.length); i++) {
            const surah = selectedSurahs[i];
            const randomVerse = surah.verses[Math.floor(Math.random() * surah.verses.length)];

            // Hide part of the verse
            const arabicText = randomVerse.arabic;
            const words = arabicText.split(' ');
            const hiddenCount = Math.ceil(words.length / 3);
            const hiddenIndices = [];
            
            for (let j = 0; j < hiddenCount; j++) {
                hiddenIndices.push(Math.floor(Math.random() * words.length));
            }

            const hiddenVerse = words.map((word, idx) => 
                hiddenIndices.includes(idx) ? '____' : word
            ).join(' ');

            questions.push({
                id: questionId++,
                type: 'memorization',
                question: `Complete the verse:\n\n${hiddenVerse}`,
                hiddenVerse: hiddenVerse,
                correctAnswer: arabicText,
                fullVerse: arabicText,
                bangla: randomVerse.bangla,
                surahNumber: surah.number,
                verseNumber: randomVerse.number,
                difficulty: 'very_hard',
                isTextInput: true
            });
        }

        return {
            type: 'memorization',
            title: 'Memorization Challenge',
            description: 'Complete the Arabic verses',
            totalQuestions: questions.length,
            questions: questions,
            timeLimit: numQuestions * 60
        };
    },

    // Create word meaning quiz
    createWordMeaningQuiz(quranData, config = {}) {
        const numQuestions = config.numQuestions || 8;
        const questions = [];

        // Common Quranic words and their meanings
        const wordDatabase = [
            { word: 'الله', meaning: 'Allah (God)' },
            { word: 'الرحمن', meaning: 'The Most Merciful' },
            { word: 'الرحيم', meaning: 'The Most Compassionate' },
            { word: 'الحمد', meaning: 'Praise' },
            { word: 'يعبد', meaning: 'To worship' },
            { word: 'الجنة', meaning: 'Paradise/Garden' },
            { word: 'النار', meaning: 'Fire/Hell' },
            { word: 'الملائكة', meaning: 'Angels' },
            { word: 'الكتاب', meaning: 'The Book/Scripture' },
            { word: 'نبي', meaning: 'Prophet' }
        ];

        for (let i = 0; i < Math.min(numQuestions, wordDatabase.length); i++) {
            const word = wordDatabase[i];
            const options = [word.meaning];

            // Add 3 random other meanings
            const otherMeanings = wordDatabase.filter(w => w !== word).sort(() => 0.5 - Math.random()).slice(0, 3);
            options.push(...otherMeanings.map(w => w.meaning));

            questions.push({
                id: i + 1,
                type: 'word_meaning',
                question: `What does this word mean?\n\n${word.word}`,
                word: word.word,
                correctAnswer: word.meaning,
                options: this.shuffleArray(options),
                difficulty: 'easy'
            });
        }

        return {
            type: 'word_meaning',
            title: 'Word Meaning Quiz',
            description: 'Learn common Quranic word meanings',
            totalQuestions: questions.length,
            questions: questions,
            timeLimit: numQuestions * 25
        };
    },

    // Create Kids Quiz - Easy version for children
    createKidsQuiz(quranData, config = {}) {
        const numQuestions = config.numQuestions || 5; // Only 5 simple questions
        const questions = [];

        // Simple, kid-friendly word meanings
        const kidsWordDatabase = [
            { word: 'الله', meaning: 'Allah (God) ✨', emoji: '😇' },
            { word: 'السلام', meaning: 'Peace 🕊️', emoji: '🕊️' },
            { word: 'نور', meaning: 'Light 💡', emoji: '💡' },
            { word: 'رحمة', meaning: 'Mercy & Kindness ❤️', emoji: '❤️' },
            { word: 'حب', meaning: 'Love 💕', emoji: '💕' }
        ];

        for (let i = 0; i < Math.min(numQuestions, kidsWordDatabase.length); i++) {
            const word = kidsWordDatabase[i];
            const options = [word.meaning];

            // Add 2 other kid-friendly meanings (not 3)
            const otherMeanings = kidsWordDatabase.filter(w => w !== word).sort(() => 0.5 - Math.random()).slice(0, 2);
            options.push(...otherMeanings.map(w => w.meaning));

            questions.push({
                id: i + 1,
                type: 'kids_word_meaning',
                question: `What does this beautiful word mean?\n\n${word.word}`,
                word: word.word,
                correctAnswer: word.meaning,
                options: this.shuffleArray(options),
                difficulty: 'very_easy',
                emoji: word.emoji,
                encouragement: '🌟 You\'re doing great!'
            });
        }

        return {
            type: 'kids_quiz',
            title: '🌈 Kids Quran Quiz',
            description: 'Fun & Easy Learning for Kids',
            totalQuestions: questions.length,
            questions: questions,
            timeLimit: numQuestions * 20 // 20 seconds per question - plenty of time
        };
    },

    // Submit answer
    submitAnswer(questionId, answer) {
        if (!this.current || !this.current.questions) {
            return { success: false, error: 'No quiz in progress' };
        }

        const question = this.current.questions[this.currentQuestionIndex];
        if (question.id !== questionId) {
            return { success: false, error: 'Question ID mismatch' };
        }

        const isCorrect = this.compareAnswers(answer, question.correctAnswer);
        
        this.selectedAnswers.push({
            questionId: questionId,
            selected: answer,
            correct: question.correctAnswer,
            isCorrect: isCorrect,
            timeSpent: (new Date() - this.startTime) / 1000
        });

        return {
            success: true,
            isCorrect: isCorrect,
            correctAnswer: question.correctAnswer
        };
    },

    // Compare answers (handles different formats)
    compareAnswers(selected, correct) {
        if (typeof selected === 'string' && typeof correct === 'string') {
            // Normalize Arabic text
            const normalize = (text) => text.replace(/\s+/g, ' ').trim().toLowerCase();
            return normalize(selected) === normalize(correct);
        }
        return selected === correct;
    },

    // Get current question
    getCurrentQuestion() {
        if (!this.current || this.currentQuestionIndex >= this.current.questions.length) {
            return null;
        }
        return this.current.questions[this.currentQuestionIndex];
    },

    // Move to next question
    nextQuestion() {
        if (this.currentQuestionIndex < this.current.questions.length - 1) {
            this.currentQuestionIndex++;
            return true;
        }
        return false;
    },

    // Move to previous question
    previousQuestion() {
        if (this.currentQuestionIndex > 0) {
            this.currentQuestionIndex--;
            return true;
        }
        return false;
    },

    // Finish quiz and get results
    finishQuiz() {
        if (!this.current) {
            return null;
        }

        const totalTime = (new Date() - this.startTime) / 1000;
        const correctAnswers = this.selectedAnswers.filter(a => a.isCorrect).length;
        const score = Math.round((correctAnswers / this.current.totalQuestions) * 100);

        const result = {
            type: this.current.type,
            title: this.current.title,
            totalQuestions: this.current.totalQuestions,
            correctAnswers: correctAnswers,
            wrongAnswers: this.current.totalQuestions - correctAnswers,
            score: score,
            timeSpent: Math.round(totalTime),
            category: this.current.type,
            answers: this.selectedAnswers
        };

        // Save result to storage
        StorageManager.addQuizResult(result);

        // Reset
        this.current = null;
        this.currentQuestionIndex = 0;
        this.selectedAnswers = [];
        this.startTime = null;

        return result;
    },

    // Utility: shuffle array
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    },

    // Get quiz progress
    getProgress() {
        if (!this.current) return null;
        return {
            current: this.currentQuestionIndex + 1,
            total: this.current.totalQuestions,
            percentage: Math.round(((this.currentQuestionIndex + 1) / this.current.totalQuestions) * 100),
            answered: this.selectedAnswers.length
        };
    }
};

console.log('✅ Quiz Manager loaded');
