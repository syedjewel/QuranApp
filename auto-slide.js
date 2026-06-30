// Auto-Slide Reading Mode - Automatic Ayat Display for Kids
// Each Ayat automatically displays with configurable timing

// Font size management - Global
let fontSizeMultiplier = parseFloat(localStorage.getItem('fontSizeMultiplier')) || 1;

class AutoSlideManager {
    constructor() {
        this.currentSurah = 1;
        this.currentVerse = 1;
        this.isPlaying = false;
        this.slideTimer = null;
        this.slideInterval = 3000; // milliseconds between slides
        this.allSurahs = [];
    }

    async init() {
        console.log('🎬 Initializing Auto-Slide Reader...');
        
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
        
        // Second priority: Try window.quranBanglaData
        if (!this.allSurahs || this.allSurahs.length === 0) {
            if (typeof window.quranBanglaData !== 'undefined' && window.quranBanglaData && window.quranBanglaData.length > 0) {
                this.allSurahs = window.quranBanglaData;
                console.log(`✅ Loaded ${window.quranBanglaData.length} Surahs from window.quranBanglaData`);
            }
        }
        
        // Third priority: Try app-enhanced's appData
        if (!this.allSurahs || this.allSurahs.length === 0) {
            if (typeof appData !== 'undefined' && appData && appData.length > 0) {
                this.allSurahs = appData;
                console.log(`✅ Loaded ${appData.length} Surahs from appData`);
            }
        }
        
        // Final fallback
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
            console.warn('⚠️ No Quran data available yet');
            return;
        }

        this.setupUIListeners();
        this.populateSurahDropdown();
        this.displayVerse(this.currentSurah, this.currentVerse);
    }

    setupUIListeners() {
        const playBtn = document.getElementById('autoSlidePlayBtn');
        const pauseBtn = document.getElementById('autoSlidePauseBtn');
        const surahSelect = document.getElementById('autoSlideSurahSelect');

        if (playBtn) playBtn.addEventListener('click', () => this.togglePlay());
        if (pauseBtn) pauseBtn.addEventListener('click', () => this.pauseSlide());
        if (surahSelect) {
            surahSelect.addEventListener('change', (e) => {
                this.currentSurah = parseInt(e.target.value);
                this.currentVerse = 1;
                this.pauseSlide();
                this.displayVerse(this.currentSurah, this.currentVerse);
            });
        }
    }

    populateSurahDropdown() {
        const select = document.getElementById('autoSlideSurahSelect');
        if (!select) return;

        select.innerHTML = '';
        this.allSurahs.forEach((surah) => {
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

    displayVerse(surahNumber, verseNumber) {
        const surah = this.allSurahs.find(s => s.number === surahNumber);
        if (!surah || !surah.verses || verseNumber < 1 || verseNumber > surah.verses.length) {
            this.handleEndOfSurah();
            return;
        }

        const verse = surah.verses[verseNumber - 1];
        this.currentSurah = surahNumber;
        this.currentVerse = verseNumber;

        // Get surah info for proper display
        const surahInfo = typeof surahNamesBangla !== 'undefined' ? surahNamesBangla[surahNumber] : null;
        const surahName = surahInfo ? surahInfo.name : (surah.name || `Chapter ${surahNumber}`);
        const banglaSurahName = surahInfo ? surahInfo.banglaName : (surah.banglaName || `সূরা ${surahNumber}`);

        // Update verse display
        const verseNum = document.getElementById('autoSlideVerseNum');
        const arabicText = document.getElementById('autoSlideArabicText');
        const banglaText = document.getElementById('autoSlideBanglaText');

        if (verseNum) verseNum.textContent = `سورة ${surahName} - آية ${verse.number} | ${banglaSurahName} - আয়াত ${verse.number}`;
        if (arabicText) arabicText.textContent = verse.arabic;
        if (banglaText) banglaText.textContent = verse.bengali || verse.bangla || verse.translation || 'অনুবাদ উপলব্ধ নয়';

        // Apply current font preference
        if (typeof applyArabicFont === 'function') {
            const prefs = StorageManager.getPreferences();
            if (prefs.arabicFont) {
                applyArabicFont(prefs.arabicFont);
            }
        }

        this.updateStatus();
    }

    togglePlay() {
        if (this.isPlaying) {
            this.pauseSlide();
        } else {
            this.playSlide();
        }
    }

    playSlide() {
        if (this.isPlaying) return;
        this.isPlaying = true;

        const playBtn = document.getElementById('autoSlidePlayBtn');
        const pauseBtn = document.getElementById('autoSlidePauseBtn');

        if (playBtn) {
            playBtn.classList.add('hidden');
            playBtn.disabled = true;
        }
        if (pauseBtn) {
            pauseBtn.classList.remove('hidden');
            pauseBtn.disabled = false;
        }

        this.updateStatus('Playing... ▶️');
        this.scheduleNextSlide();
    }

    pauseSlide() {
        this.isPlaying = false;

        if (this.slideTimer) {
            clearTimeout(this.slideTimer);
            this.slideTimer = null;
        }

        const playBtn = document.getElementById('autoSlidePlayBtn');
        const pauseBtn = document.getElementById('autoSlidePauseBtn');

        if (playBtn) {
            playBtn.classList.remove('hidden');
            playBtn.disabled = false;
        }
        if (pauseBtn) {
            pauseBtn.classList.add('hidden');
            pauseBtn.disabled = true;
        }

        this.updateStatus('Paused ⏸️');
    }

    scheduleNextSlide() {
        if (!this.isPlaying) return;

        this.slideTimer = setTimeout(() => {
            this.nextVerse();
        }, this.slideInterval);
    }

    nextVerse() {
        const surah = this.allSurahs.find(s => s.number === this.currentSurah);
        
        if (this.currentVerse < surah.verses.length) {
            this.displayVerse(this.currentSurah, this.currentVerse + 1);
            if (this.isPlaying) {
                this.scheduleNextSlide();
            }
        } else {
            this.nextSurah();
        }
    }

    previousVerse() {
        if (this.currentVerse > 1) {
            this.displayVerse(this.currentSurah, this.currentVerse - 1);
        } else {
            // Go to last verse of previous surah
            if (this.currentSurah > 1) {
                const prevSurah = this.allSurahs.find(s => s.number === this.currentSurah - 1);
                this.displayVerse(this.currentSurah - 1, prevSurah.verses.length);
            }
        }
    }

    nextSurah() {
        if (this.currentSurah < 114) {
            this.displayVerse(this.currentSurah + 1, 1);
            if (this.isPlaying) {
                this.scheduleNextSlide();
            }
        } else {
            this.handleEndOfQuran();
        }
    }

    previousSurah() {
        if (this.currentSurah > 1) {
            this.displayVerse(this.currentSurah - 1, 1);
        }
    }

    handleEndOfSurah() {
        if (this.currentSurah < 114) {
            this.nextSurah();
        } else {
            this.pauseSlide();
            this.updateStatus('📕 Completed! Quran reading finished.');
        }
    }

    handleEndOfQuran() {
        this.pauseSlide();
        this.updateStatus('🎉 Quran Completed! Mashallah! 🎉');
    }

    changeSlideInterval(milliseconds) {
        this.slideInterval = parseInt(milliseconds);
        const wasPlaying = this.isPlaying;
        if (wasPlaying) {
            this.pauseSlide();
            this.playSlide();
        }
        this.updateStatus(`⏱️ Timing changed to ${milliseconds / 1000} seconds`);
    }

    updateStatus(message = null) {
        const statusEl = document.getElementById('autoSlideStatus');
        if (!statusEl) return;

        if (message) {
            statusEl.textContent = message;
        } else {
            const surah = this.allSurahs.find(s => s.number === this.currentSurah);
            const verseCount = surah.verses.length;
            statusEl.textContent = `Reading: ${surah.banglaName} (${surah.name}) - Verse ${this.currentVerse} of ${verseCount}`;
        }
    }
}

// Global instance
let autoSlideManager = null;

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('autoSlideMode')) {
        autoSlideManager = new AutoSlideManager();
        autoSlideManager.init();
    }
});

// Global functions for HTML onclick handlers
function toggleAutoSlide() {
    if (autoSlideManager) {
        autoSlideManager.togglePlay();
    }
}

function pauseAutoSlide() {
    if (autoSlideManager) {
        autoSlideManager.pauseSlide();
    }
}

function autoSlideNext() {
    if (autoSlideManager) {
        autoSlideManager.pauseSlide();
        autoSlideManager.nextVerse();
    }
}

function autoSlidePrevious() {
    if (autoSlideManager) {
        autoSlideManager.pauseSlide();
        autoSlideManager.previousVerse();
    }
}

function changeAutoSlideTimer() {
    const timerSelect = document.getElementById('autoSlideTimerSelect');
    if (timerSelect && autoSlideManager) {
        autoSlideManager.changeSlideInterval(timerSelect.value);
    }
}

function toggleAutoSlideFullscreen() {
    const container = document.querySelector('.auto-slide-container');
    const mainContent = document.querySelector('.main-content');
    const header = document.querySelector('.header');
    const sidebar = document.querySelector('.sidebar');
    const bodyElement = document.body;

    if (!container) return;

    const isFullscreen = container.classList.contains('fullscreen');

    if (!isFullscreen) {
        // Enter fullscreen
        container.classList.add('fullscreen');
        if (header) header.style.display = 'none';
        if (sidebar) sidebar.style.display = 'none';
        if (mainContent) mainContent.style.padding = '0';
        bodyElement.style.overflow = 'hidden';
        
        const fullscreenBtn = document.getElementById('autoSlideFullscreenBtn');
        if (fullscreenBtn) fullscreenBtn.textContent = '📺 Exit Fullscreen';
        
        console.log('📺 Entered fullscreen mode');
    } else {
        // Exit fullscreen
        container.classList.remove('fullscreen');
        if (header) header.style.display = 'block';
        if (sidebar) sidebar.style.display = 'none';
        if (mainContent) mainContent.style.padding = '';
        bodyElement.style.overflow = '';
        
        const fullscreenBtn = document.getElementById('autoSlideFullscreenBtn');
        if (fullscreenBtn) fullscreenBtn.textContent = '🖥️ Fullscreen';
        
        console.log('📺 Exited fullscreen mode');
    }
}

// Toggle Translation Visibility
function toggleAutoSlideTranslation() {
    const banglaText = document.getElementById('autoSlideBanglaText');
    const toggleBtn = document.getElementById('autoSlideTranslationToggleBtn');
    
    if (!banglaText || !toggleBtn) return;
    
    banglaText.classList.toggle('hidden');
    
    // Update button text to show current state
    if (banglaText.classList.contains('hidden')) {
        toggleBtn.textContent = '🌐 Translation (Hidden)';
        console.log('🔇 Translation hidden');
    } else {
        toggleBtn.textContent = '🌐 Translation (Shown)';
        console.log('🔊 Translation shown');
    }
}

// Toggle Kids Full Screen
function toggleKidsFullscreen() {
    const container = document.querySelector('.kids-reading-container');
    const mainContent = document.querySelector('.main-content');
    const header = document.querySelector('.header');
    const sidebar = document.querySelector('.sidebar');
    const bodyElement = document.body;

    if (!container) return;

    const isFullscreen = container.classList.contains('fullscreen');

    if (!isFullscreen) {
        // Enter fullscreen
        container.classList.add('fullscreen');
        if (header) header.style.display = 'none';
        if (sidebar) sidebar.style.display = 'none';
        if (mainContent) mainContent.style.padding = '0';
        bodyElement.style.overflow = 'hidden';
        
        const fullscreenBtn = document.getElementById('kidsFullscreenBtn');
        if (fullscreenBtn) fullscreenBtn.textContent = '📺 Exit Fullscreen';
        
        console.log('📺 Kids page entered fullscreen mode');
    } else {
        // Exit fullscreen
        container.classList.remove('fullscreen');
        if (header) header.style.display = 'block';
        if (sidebar) sidebar.style.display = 'none';
        if (mainContent) mainContent.style.padding = '';
        bodyElement.style.overflow = '';
        
        const fullscreenBtn = document.getElementById('kidsFullscreenBtn');
        if (fullscreenBtn) fullscreenBtn.textContent = '🖥️ Fullscreen';
        
        console.log('📺 Kids page exited fullscreen mode');
    }
}

function increaseFontSize() {
    fontSizeMultiplier += 0.2;
    fontSizeMultiplier = Math.min(fontSizeMultiplier, 2.5); // Max 2.5x
    applyFontSize();
    console.log('📏 Font size increased to ' + (fontSizeMultiplier * 100).toFixed(0) + '%');
}

function decreaseFontSize() {
    fontSizeMultiplier -= 0.2;
    fontSizeMultiplier = Math.max(fontSizeMultiplier, 0.8); // Min 0.8x
    applyFontSize();
    console.log('📏 Font size decreased to ' + (fontSizeMultiplier * 100).toFixed(0) + '%');
}

function applyFontSize() {
    // For kids page - scale the WORD DISPLAY items
    const wordItems = document.querySelectorAll('.kids-word-item');
    wordItems.forEach(elem => {
        elem.style.fontSize = (fontSizeMultiplier * 2) + 'em';
        elem.style.padding = (fontSizeMultiplier * 15) + 'px ' + (fontSizeMultiplier * 25) + 'px';
    });
    
    // Also scale for auto-slide
    const autoSlideWords = document.querySelectorAll('.kids-word-item');
    autoSlideWords.forEach(elem => {
        elem.style.fontSize = (fontSizeMultiplier * 2) + 'em';
        elem.style.padding = (fontSizeMultiplier * 15) + 'px ' + (fontSizeMultiplier * 25) + 'px';
    });
    
    // Store preference
    localStorage.setItem('fontSizeMultiplier', fontSizeMultiplier);
    console.log('📏 Applied word font size: ' + (fontSizeMultiplier * 100).toFixed(0) + '%');
}

function resetFontSize() {
    fontSizeMultiplier = 1;
    applyFontSize();
    console.log('📏 Font size reset to default');
}

