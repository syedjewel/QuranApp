// Kids Reading Mode - Slow motion word-by-word Quran reading for children
// Features: Word sliding animation, attractive UI, audio pronunciation, word highlighting

class KidsReaderManager {
    constructor() {
        this.currentSurah = 1;
        this.currentVerse = 1;
        this.currentWordIndex = 0;
        this.isPlaying = false;
        this.wordDuration = 3000; // milliseconds per word
        this.allSurahs = [];
        this.currentArabicText = [];
        this.currentBanglaText = '';
        this.wordTimers = [];
        this.playbackSpeed = 'normal'; // slow, normal, fast
    }

    // Initialize the kids reader
    async init() {
        console.log('🎨 Initializing Kids Reader...');
        
        // First priority: Load from directDataLoader (has bengali field)
        if (typeof directDataLoader !== 'undefined' && directDataLoader && !directDataLoader.isLoaded) {
            console.log('⏳ Loading data from Direct Data Loader...');
            const loaded = await directDataLoader.load();
            if (loaded && loaded.length > 0) {
                this.allSurahs = loaded;
                console.log(`✅ Loaded ${loaded.length} Surahs from Direct Data Loader with Bengali translations`);
            }
        } else if (typeof directDataLoader !== 'undefined' && directDataLoader && directDataLoader.isLoaded) {
            this.allSurahs = directDataLoader.getAllSurahs();
            console.log(`✅ Using cached Direct Data Loader with ${this.allSurahs.length} Surahs`);
        }
        
        // Second priority: Try window.quranBanglaData (should be set by direct-data-loader)
        if (!this.allSurahs || this.allSurahs.length === 0) {
            if (typeof window.quranBanglaData !== 'undefined' && window.quranBanglaData && window.quranBanglaData.length > 0) {
                this.allSurahs = window.quranBanglaData;
                console.log(`✅ Loaded ${window.quranBanglaData.length} Surahs from window.quranBanglaData`);
            }
        }
        
        // Third priority: Try app-enhanced's appData (also from direct-data-loader)
        if (!this.allSurahs || this.allSurahs.length === 0) {
            if (typeof appData !== 'undefined' && appData && appData.length > 0) {
                this.allSurahs = appData;
                console.log(`✅ Loaded ${appData.length} Surahs from appData`);
            }
        }
        
        // Final fallback: quranData from data.js (WARNING: no bengali field)
        if (!this.allSurahs || this.allSurahs.length === 0) {
            if (typeof quranBanglaData !== 'undefined' && quranBanglaData) {
                this.allSurahs = quranBanglaData;
                console.log('✅ Loaded Bangla Quran data');
            } else if (typeof quranData !== 'undefined' && quranData) {
                this.allSurahs = quranData;
                console.warn('⚠️ Using fallback quranData (may not have bengali field)');
            }
        }
        
        if (!this.allSurahs || this.allSurahs.length === 0) {
            console.warn('⚠️ No Quran data available yet - waiting for data to load');
            return;
        }

        this.setupUIListeners();
        this.loadSurah(this.currentSurah);
    }

    setupUIListeners() {
        // Setup event listeners for controls
        const playBtn = document.getElementById('kidsPlayBtn');
        const pauseBtn = document.getElementById('kidsPauseBtn');
        const nextBtn = document.getElementById('kidsNextBtn');
        const prevBtn = document.getElementById('kidsPrevBtn');
        const speedBtn = document.getElementById('kidsSpeedBtn');
        const surahSelect = document.getElementById('kidsSurahSelect');

        if (playBtn) playBtn.addEventListener('click', () => this.play());
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.pause());
        if (nextBtn) nextBtn.addEventListener('click', () => this.nextVerse());
        if (prevBtn) prevBtn.addEventListener('click', () => this.previousVerse());
        if (speedBtn) speedBtn.addEventListener('click', () => this.changeSpeed());
        if (surahSelect) surahSelect.addEventListener('change', (e) => {
            this.currentSurah = parseInt(e.target.value);
            this.currentVerse = 1;
            this.currentWordIndex = 0;
            this.pause();
            this.loadSurah(this.currentSurah);
        });

        // Populate Surah dropdown
        this.populateSurahDropdown();
    }

    populateSurahDropdown() {
        const select = document.getElementById('kidsSurahSelect');
        if (!select) return;

        select.innerHTML = '';
        this.allSurahs.forEach((surah, index) => {
            const option = document.createElement('option');
            option.value = surah.number;
            
            // Get surah names from global surahNamesBangla if available
            const surahInfo = typeof surahNamesBangla !== 'undefined' ? surahNamesBangla[surah.number] : null;
            const banglaName = surahInfo ? surahInfo.banglaName : (surah.banglaName || `সূরা ${surah.number}`);
            const englishName = surahInfo ? surahInfo.name : (surah.name || `Chapter ${surah.number}`);
            
            option.textContent = `${surah.number}. ${banglaName} (${englishName})`;
            select.appendChild(option);
        });
        select.value = this.currentSurah;
    }

    loadSurah(surahNumber) {
        const surah = this.allSurahs.find(s => s.number === surahNumber);
        if (!surah) return;

        // Get surah names from global data
        const surahInfo = typeof surahNamesBangla !== 'undefined' ? surahNamesBangla[surahNumber] : null;
        const surahName = surahInfo ? surahInfo.banglaName : (surah.banglaName || `সূরা ${surahNumber}`);
        const surahMeaning = surahInfo ? surahInfo.banglaMeaning : (surah.banglaMeaning || '');

        // Update header
        const surahHeader = document.getElementById('kidsCurrentSurah');
        if (surahHeader) {
            surahHeader.innerHTML = `
                <div class="kids-surah-header">
                    <h2>📖 ${surahName}</h2>
                    <p class="surah-meaning">${surahMeaning}</p>
                    <p class="verse-info">সূরাহ সংখ্যা: ${surah.number} | মোট আয়াত: ${surah.verses ? surah.verses.length : 0}</p>
                </div>
            `;
        }

        this.displayVerse(surah, 0);
    }

    displayVerse(surah, verseIndex) {
        if (!surah.verses || verseIndex >= surah.verses.length) {
            this.nextSurah();
            return;
        }

        this.currentVerse = verseIndex + 1;
        const verse = surah.verses[verseIndex];
        
        // Split Arabic text into words
        this.currentArabicText = (verse.arabic || '').split(/\s+/).filter(w => w.length > 0);
        // Use bengali or bangla or translation as fallback
        this.currentBanglaText = verse.bengali || verse.bangla || verse.translation || '';

        // Update verse display
        const verseDisplay = document.getElementById('kidsVerseDisplay');
        if (verseDisplay) {
            verseDisplay.innerHTML = `
                <div class="kids-verse-container">
                    <div class="kids-verse-number">আয়াত: ${verse.number}</div>
                    <div class="kids-arabic-text">${verse.arabic || ''}</div>
                    <div class="kids-bangla-text">${this.currentBanglaText || 'অনুবাদ উপলব্ধ নয়'}</div>
                </div>
            `;
        }

        // Apply current font preference
        if (typeof applyArabicFont === 'function') {
            const prefs = StorageManager.getPreferences();
            if (prefs.arabicFont) {
                applyArabicFont(prefs.arabicFont);
            }
        }

        // Setup word display area
        this.setupWordDisplay();
        this.currentWordIndex = 0;
    }

    setupWordDisplay() {
        const wordContainer = document.getElementById('kidsWordDisplay');
        if (!wordContainer) return;

        wordContainer.innerHTML = '';
        
        this.currentArabicText.forEach((word, index) => {
            const wordEl = document.createElement('div');
            wordEl.className = 'kids-word-item';
            wordEl.id = `kids-word-${index}`;
            wordEl.textContent = word;
            wordContainer.appendChild(wordEl);
        });
    }

    play() {
        if (this.isPlaying) return;
        this.isPlaying = true;

        const playBtn = document.getElementById('kidsPlayBtn');
        const pauseBtn = document.getElementById('kidsPauseBtn');
        if (playBtn) playBtn.disabled = true;
        if (pauseBtn) pauseBtn.disabled = false;

        this.playNextWord();
    }

    playNextWord() {
        if (!this.isPlaying || this.currentWordIndex >= this.currentArabicText.length) {
            // Move to next verse
            const surah = this.allSurahs.find(s => s.number === this.currentSurah);
            if (surah && this.currentVerse < surah.verses.length) {
                this.displayVerse(surah, this.currentVerse);
                setTimeout(() => {
                    if (this.isPlaying) this.playNextWord();
                }, 500);
            }
            return;
        }

        // Highlight current word
        this.highlightWord(this.currentWordIndex);

        // Auto move to next word
        const delay = this.getWordDuration();
        const timer = setTimeout(() => {
            this.currentWordIndex++;
            if (this.isPlaying) this.playNextWord();
        }, delay);

        this.wordTimers.push(timer);
    }

    highlightWord(index) {
        // Remove previous highlights
        document.querySelectorAll('.kids-word-item.active').forEach(el => {
            el.classList.remove('active');
        });

        // Highlight current word
        const wordEl = document.getElementById(`kids-word-${index}`);
        if (wordEl) {
            wordEl.classList.add('active');
            wordEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        // Update progress
        this.updateProgress();
    }

    updateProgress() {
        const progressBar = document.getElementById('kidsProgressBar');
        if (progressBar && this.currentArabicText.length > 0) {
            const progress = ((this.currentWordIndex + 1) / this.currentArabicText.length) * 100;
            progressBar.style.width = progress + '%';
        }
    }

    pause() {
        this.isPlaying = false;
        
        // Clear all pending timers
        this.wordTimers.forEach(timer => clearTimeout(timer));
        this.wordTimers = [];

        const playBtn = document.getElementById('kidsPlayBtn');
        const pauseBtn = document.getElementById('kidsPauseBtn');
        if (playBtn) playBtn.disabled = false;
        if (pauseBtn) pauseBtn.disabled = true;

        // Show pause indicator
        document.querySelectorAll('.kids-word-item.active').forEach(el => {
            el.classList.add('paused');
        });
    }

    nextVerse() {
        this.pause();
        const surah = this.allSurahs.find(s => s.number === this.currentSurah);
        if (surah && this.currentVerse < surah.verses.length) {
            this.displayVerse(surah, this.currentVerse);
        }
    }

    previousVerse() {
        this.pause();
        if (this.currentVerse > 1) {
            const surah = this.allSurahs.find(s => s.number === this.currentSurah);
            if (surah) {
                this.displayVerse(surah, this.currentVerse - 2);
            }
        }
    }

    nextSurah() {
        this.pause();
        if (this.currentSurah < 114) {
            this.currentSurah++;
            this.currentVerse = 1;
            this.currentWordIndex = 0;
            this.loadSurah(this.currentSurah);
        }
    }

    previousSurah() {
        this.pause();
        if (this.currentSurah > 1) {
            this.currentSurah--;
            this.currentVerse = 1;
            this.currentWordIndex = 0;
            this.loadSurah(this.currentSurah);
        }
    }

    changeSpeed() {
        const speeds = ['slow', 'normal', 'fast'];
        const currentIndex = speeds.indexOf(this.playbackSpeed);
        this.playbackSpeed = speeds[(currentIndex + 1) % speeds.length];

        const speedBtn = document.getElementById('kidsSpeedBtn');
        if (speedBtn) {
            const speedLabels = { slow: '🐢 ধীর', normal: '⏱️ স্বাভাবিক', fast: '🚀 দ্রুত' };
            speedBtn.textContent = speedLabels[this.playbackSpeed];
        }

        // Show notification
        showNotification(`গতি: ${this.playbackSpeed === 'slow' ? 'ধীর' : this.playbackSpeed === 'normal' ? 'স্বাভাবিক' : 'দ্রুত'} 🎯`);
    }

    getWordDuration() {
        const durations = {
            slow: 4000,
            normal: 3000,
            fast: 1500
        };
        return durations[this.playbackSpeed] || 3000;
    }

    // Auto scroll to jump to specific surah
    jumpToSurah(surahNumber) {
        this.currentSurah = surahNumber;
        this.currentVerse = 1;
        this.currentWordIndex = 0;
        this.pause();
        this.loadSurah(this.currentSurah);
    }

    // Toggle fullscreen mode
    toggleFullscreen() {
        const container = document.querySelector('.kids-reading-container');
        if (!container) return;

        const isFullscreen = container.classList.contains('fullscreen');

        if (!isFullscreen) {
            // Enter fullscreen
            container.classList.add('fullscreen');
            const fullscreenBtn = document.getElementById('kidsFullscreenBtn');
            if (fullscreenBtn) fullscreenBtn.textContent = '📺 Exit Fullscreen';
            console.log('📺 Kids reader entered fullscreen mode');
        } else {
            // Exit fullscreen
            container.classList.remove('fullscreen');
            const fullscreenBtn = document.getElementById('kidsFullscreenBtn');
            if (fullscreenBtn) fullscreenBtn.textContent = '🖥️ Fullscreen';
            console.log('📺 Kids reader exited fullscreen mode');
        }
    }
}

// Global instance
let kidsReader = null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('kidsReadingMode')) {
        kidsReader = new KidsReaderManager();
        kidsReader.init();
    }
});
