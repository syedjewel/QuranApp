// Storage Manager - Handles Quran data downloading and local storage
const StorageManager = {
    // Storage keys
    KEYS: {
        QURAN_DATA: 'quran_complete_data',
        DOWNLOAD_STATUS: 'quran_download_status',
        LAST_UPDATE: 'quran_last_update',
        STORAGE_VERSION: 'quran_storage_version',
        USER_PREFERENCES: 'user_preferences',
        QUIZ_HISTORY: 'quiz_history'
    },

    VERSION: '1.0',
    MAX_STORAGE_SIZE: 50 * 1024 * 1024, // 50MB limit

    // Initialize storage
    async init() {
        console.log('🔄 Initializing Storage Manager...');
        const hasData = this.hasCompleteData();
        console.log(`📊 Has complete data: ${hasData}`);
        
        if (!hasData) {
            console.log('⬇️ No data found. Ready to download.');
        } else {
            console.log('✅ Quran data available offline');
        }
    },

    // Check if complete Quran data exists
    hasCompleteData() {
        const data = localStorage.getItem(this.KEYS.QURAN_DATA);
        const status = localStorage.getItem(this.KEYS.DOWNLOAD_STATUS);
        return data && status === 'complete';
    },

    // Get download status
    getDownloadStatus() {
        const status = localStorage.getItem(this.KEYS.DOWNLOAD_STATUS) || 'pending';
        const progress = localStorage.getItem('quran_download_progress') || '0';
        return { status, progress: parseInt(progress) };
    },

    // Download all Quran data from API
    async downloadAllQuranData(onProgress = null) {
        try {
            console.log('🚀 Starting Quran data download...');
            
            // Set initial status
            this.setDownloadStatus('downloading', 0);
            
            // Fetch all Surahs first
            const surahsRes = await fetch(`${QURAN_API}/chapters`);
            if (!surahsRes.ok) throw new Error('Failed to fetch Surahs');
            
            const surahsData = await surahsRes.json();
            const chapters = surahsData.chapters;
            const totalChapters = chapters.length;
            
            const allVerses = [];
            
            // Download verses for each Surah
            for (let i = 0; i < totalChapters; i++) {
                const chapter = chapters[i];
                
                try {
                    // Fetch Arabic verses
                    const versesRes = await fetch(
                        `${QURAN_API}/verses/by_chapter/${chapter.id}?language=en&fields=text_uthmani,verse_key,verse_number`
                    );
                    
                    if (versesRes.ok) {
                        const versesData = await versesRes.json();
                        
                        // Try to fetch Bangla translation
                        let bengaliVerses = [];
                        try {
                            const bengaliRes = await fetch(
                                `${QURAN_API}/verses/by_chapter/${chapter.id}?translation=131` // Bangla translation ID
                            );
                            if (bengaliRes.ok) {
                                const bengaliData = await bengaliRes.json();
                                bengaliVerses = bengaliData.verses || [];
                            }
                        } catch (e) {
                            console.warn(`Could not fetch Bangla for Surah ${chapter.id}`);
                        }
                        
                        // Combine verses
                        const surahVerses = versesData.verses.map((verse, index) => ({
                            number: verse.verse_number,
                            arabic: verse.text_uthmani,
                            bangla: bengaliVerses[index]?.translations?.[0]?.text || 'Translation not available',
                            verseKey: verse.verse_key
                        }));
                        
                        allVerses.push({
                            number: chapter.id,
                            name: chapter.name,
                            banglaName: chapter.name_arabic || chapter.name,
                            meaning: chapter.translated_name?.name || chapter.name,
                            versesCount: chapter.verses_count,
                            verses: surahVerses
                        });
                    }
                } catch (error) {
                    console.error(`Error fetching Surah ${chapter.id}:`, error);
                    allVerses.push({
                        number: chapter.id,
                        name: chapter.name,
                        banglaName: chapter.name_arabic || chapter.name,
                        meaning: chapter.translated_name?.name || chapter.name,
                        versesCount: chapter.verses_count,
                        verses: [],
                        error: true
                    });
                }
                
                // Update progress
                const progress = Math.round((i + 1) / totalChapters * 100);
                this.setDownloadStatus('downloading', progress);
                
                if (onProgress) {
                    onProgress(progress, `Downloaded Surah ${i + 1}/${totalChapters}`);
                }
                
                // Delay to avoid API rate limiting
                await this.delay(100);
            }
            
            // Save data to localStorage
            try {
                const dataStr = JSON.stringify(allVerses);
                localStorage.setItem(this.KEYS.QURAN_DATA, dataStr);
                localStorage.setItem(this.KEYS.LAST_UPDATE, new Date().toISOString());
                localStorage.setItem(this.KEYS.STORAGE_VERSION, this.VERSION);
                this.setDownloadStatus('complete', 100);
                
                console.log('✅ Download complete and saved to storage');
                return { success: true, verses: allVerses };
            } catch (error) {
                if (error.name === 'QuotaExceededError') {
                    console.error('❌ Storage quota exceeded');
                    this.setDownloadStatus('error', 0);
                    throw new Error('Storage quota exceeded. Clear some data and try again.');
                }
                throw error;
            }
        } catch (error) {
            console.error('❌ Download failed:', error);
            this.setDownloadStatus('error', 0);
            throw error;
        }
    },

    // Set download status
    setDownloadStatus(status, progress) {
        localStorage.setItem(this.KEYS.DOWNLOAD_STATUS, status);
        localStorage.setItem('quran_download_progress', progress.toString());
    },

    // Get all Quran data from storage
    getAllQuranData() {
        const data = localStorage.getItem(this.KEYS.QURAN_DATA);
        return data ? JSON.parse(data) : null;
    },

    // Get specific Surah
    getSurah(surahNumber) {
        const data = this.getAllQuranData();
        if (!data) return null;
        return data.find(s => s.number === surahNumber);
    },

    // Clear all data
    clearAllData() {
        localStorage.removeItem(this.KEYS.QURAN_DATA);
        localStorage.removeItem(this.KEYS.DOWNLOAD_STATUS);
        localStorage.removeItem(this.KEYS.LAST_UPDATE);
        localStorage.removeItem('quran_download_progress');
        console.log('🗑️ All Quran data cleared from storage');
    },

    // Get storage info
    getStorageInfo() {
        const data = localStorage.getItem(this.KEYS.QURAN_DATA);
        const lastUpdate = localStorage.getItem(this.KEYS.LAST_UPDATE);
        const status = localStorage.getItem(this.KEYS.DOWNLOAD_STATUS);
        
        let storageSize = 0;
        if (data) {
            storageSize = new Blob([data]).size;
        }
        
        return {
            hasData: !!data,
            status: status || 'unknown',
            lastUpdate: lastUpdate ? new Date(lastUpdate).toLocaleString() : 'Never',
            storageSizeKB: (storageSize / 1024).toFixed(2),
            storagePercentage: ((storageSize / this.MAX_STORAGE_SIZE) * 100).toFixed(2)
        };
    },

    // Save quiz history
    addQuizResult(result) {
        let history = localStorage.getItem(this.KEYS.QUIZ_HISTORY);
        let quizHistory = history ? JSON.parse(history) : [];
        
        quizHistory.push({
            timestamp: new Date().toISOString(),
            score: result.score,
            totalQuestions: result.totalQuestions,
            category: result.category,
            correctAnswers: result.correctAnswers,
            timeSpent: result.timeSpent
        });
        
        // Keep only last 100 quizzes
        if (quizHistory.length > 100) {
            quizHistory = quizHistory.slice(-100);
        }
        
        localStorage.setItem(this.KEYS.QUIZ_HISTORY, JSON.stringify(quizHistory));
    },

    // Get quiz history
    getQuizHistory() {
        const history = localStorage.getItem(this.KEYS.QUIZ_HISTORY);
        return history ? JSON.parse(history) : [];
    },

    // Get quiz statistics
    getQuizStats() {
        const history = this.getQuizHistory();
        if (history.length === 0) {
            return {
                totalQuizzes: 0,
                averageScore: 0,
                totalCorrect: 0,
                bestScore: 0,
                categories: {}
            };
        }

        const stats = {
            totalQuizzes: history.length,
            averageScore: 0,
            totalCorrect: 0,
            bestScore: 0,
            categories: {}
        };

        let totalScore = 0;
        history.forEach(quiz => {
            totalScore += quiz.score;
            stats.totalCorrect += quiz.correctAnswers;
            stats.bestScore = Math.max(stats.bestScore, quiz.score);
            
            if (!stats.categories[quiz.category]) {
                stats.categories[quiz.category] = {
                    count: 0,
                    score: 0
                };
            }
            stats.categories[quiz.category].count++;
            stats.categories[quiz.category].score += quiz.score;
        });

        stats.averageScore = (totalScore / history.length).toFixed(1);
        
        // Calculate average per category
        Object.keys(stats.categories).forEach(category => {
            stats.categories[category].average = 
                (stats.categories[category].score / stats.categories[category].count).toFixed(1);
        });

        return stats;
    },

    // Save user preferences
    savePreferences(preferences) {
        localStorage.setItem(this.KEYS.USER_PREFERENCES, JSON.stringify(preferences));
    },

    // Get user preferences
    getPreferences() {
        const prefs = localStorage.getItem(this.KEYS.USER_PREFERENCES);
        return prefs ? JSON.parse(prefs) : {
            textSize: 1,
            showTranslation: true,
            readingSpeed: 1000,
            theme: 'light'
        };
    },

    // Utility: delay function
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
};

// Initialize on script load
if (typeof StorageManager !== 'undefined') {
    console.log('✅ Storage Manager loaded');
}
