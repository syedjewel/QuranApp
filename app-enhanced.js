// QURAN APP FOR KIDS - Enhanced Version
// Integrates StorageManager for offline data and QuizManager for interactive quizzes

// Global state
let currentMode = 'dashboard';
let appData = null;
let userProfile = {
    name: 'Zairah',
    avatar: '🧕',
    points: 0,
    level: 'Beginner',
    streak: 0,
    memorized: 0,
    readToday: 0
};

// Fetch complete Quran data with Bangla translations from local files
async function fetchCompleteQuranData() {
    try {
        // Use the new quran-integration module
        if (typeof quranIntegration === 'undefined') {
            console.warn('⚠️  quran-integration not loaded, falling back to old method');
            return null;
        }

        console.log('📥 Loading Quran data from local files...');
        const quranData = await quranIntegration.init();
        
        if (quranData && quranData.length > 0) {
            console.log(`✅ Successfully loaded ${quranData.length} Surahs!`);
            window.quranBanglaData = quranData;
            return quranData;
        }
        
        console.warn('⚠️  Could not load local Quran data');
        return null;
    } catch (error) {
        console.error("Error loading Quran data:", error);
        return null;
    }
}

// Initialize App
async function initApp() {
    try {
        console.log('🚀 Initializing Quran App for Kids...');
        
        // Make sure directDataLoader has loaded data
        if (typeof directDataLoader !== 'undefined' && !directDataLoader.isLoaded) {
            console.log('⏳ Ensuring Direct Data Loader has data...');
            const loaded = await directDataLoader.load();
            if (loaded && loaded.length > 0) {
                console.log(`✅ Direct Data Loader ensured ${loaded.length} Surahs`);
            }
        }
        
        // Initialize storage manager
        if (StorageManager && StorageManager.init) {
            await StorageManager.init();
        }
        
        // Load user profile
        try {
            loadUserProfile();
        } catch (e) {
            console.warn('Could not load user profile:', e);
        }
        
        // Load user preferences
        try {
            StorageManager.getPreferences();
        } catch (e) {
            console.warn('Could not load preferences:', e);
        }
        
        // Load app data - Primary: Use directDataLoader (fastest, direct from JSON)
        appData = null;
        
        // First try: Use directDataLoader if available
        if (typeof directDataLoader !== 'undefined' && directDataLoader) {
            try {
                const loaded = directDataLoader.getAllSurahs();
                if (loaded && loaded.length > 0) {
                    appData = loaded;
                    console.log(`✅ Loaded ${appData.length} Surahs from Direct Data Loader!`);
                }
            } catch (e) {
                console.warn('Could not get from directDataLoader:', e);
            }
        }
        
        // If not loaded yet, try to load it now
        if (!appData && typeof directDataLoader !== 'undefined') {
            try {
                console.log('📥 Loading data from directDataLoader...');
                appData = await directDataLoader.load();
                if (appData && appData.length > 0) {
                    console.log(`✅ Direct loaded ${appData.length} Surahs!`);
                }
            } catch (e) {
                console.warn('Could not async load from directDataLoader:', e);
            }
        }
        
        // Fallback: Use quran-integration with local data
        if (!appData && typeof quranIntegration !== 'undefined') {
            try {
                console.log('📥 Loading Quran data from quran-integration...');
                const quranData = await fetchCompleteQuranData();
                if (quranData && quranData.length > 0) {
                    appData = quranData;
                    console.log(`✅ Loaded ${quranData.length} Surahs from local data!`);
                }
            } catch (e) {
                console.warn('Could not load from quran-integration:', e);
            }
        }
        
        // Fallback: Try dataset manager
        if (!appData && typeof datasetManager !== 'undefined') {
            try {
                appData = datasetManager.getCurrentData();
                console.log(`✅ Loaded data from dataset: ${datasetManager.currentDataset}`);
            } catch (e) {
                console.warn('Could not get dataset data:', e);
            }
        }
        
        // Fallback: Try storage manager
        if (!appData) {
            try {
                appData = StorageManager.getAllQuranData();
                console.log('✅ Using data from Storage Manager');
            } catch (e) {
                console.warn('Could not get storage data:', e);
            }
        }
        
        // Final fallback to local hardcoded data
        if (!appData && typeof quranData !== 'undefined') {
            console.log('✅ Using local Quran data from data.js');
            appData = quranData;
        }
        
        if (!appData) {
            console.error('❌ No Quran data available!');
            appData = [];
        }
        
        // Set global data variables for compatibility with other modules
        if (appData.length > 0) {
            window.quranBanglaData = appData;
            console.log('✅ Set quranBanglaData global variable');
            
            // Reinitialize KidsReaderManager with data
            if (typeof kidsReader !== 'undefined' && kidsReader && typeof kidsReader.init === 'function') {
                await kidsReader.init();
                console.log('✅ KidsReaderManager reinitialized with data');
            }
        }
        
        console.log(`✅ App initialized - Data ready with ${appData.length} Surahs`);
        
        // Display surahs in dashboard
        if (appData.length > 0) {
            displaySurahs();
        }
        
        // Start with dashboard
        switchMode('dashboard');
        
    } catch (error) {
        console.error('Error during app initialization:', error);
        // Still show dashboard even if there are errors
        switchMode('dashboard');
    }
}

// STORAGE & DATA MANAGEMENT
function loadUserProfile() {
    const saved = localStorage.getItem('userProfile');
    if (saved) {
        userProfile = JSON.parse(saved);
    }
    updateProfileDisplay();
}

function saveUserProfile() {
    localStorage.setItem('userProfile', JSON.stringify(userProfile));
}

function updateProfileDisplay() {
    const nameEl = document.getElementById('userName');
    const levelEl = document.getElementById('userLevel');
    const pointsEl = document.getElementById('totalPoints');
    const streakEl = document.getElementById('streak');
    
    if (nameEl) nameEl.textContent = userProfile.name;
    if (levelEl) levelEl.textContent = userProfile.level;
    if (pointsEl) pointsEl.textContent = userProfile.points;
    if (streakEl) streakEl.textContent = userProfile.streak;
    
    // Update avatar display
    const avatarEl = document.querySelector('.profile-avatar');
    if (avatarEl) {
        avatarEl.textContent = userProfile.avatar;
    }
    
    updateUserLevel();
}

function updateUserLevel() {
    const points = userProfile.points;
    if (points < 100) userProfile.level = 'Beginner 🌱';
    else if (points < 300) userProfile.level = 'Student 📚';
    else if (points < 600) userProfile.level = 'Scholar 🎓';
    else if (points < 1000) userProfile.level = 'Expert 🏆';
    else userProfile.level = 'Legend ⭐';
    
    saveUserProfile();
}

function changeName() {
    const newName = prompt('Enter your name:', userProfile.name);
    if (newName && newName.trim()) {
        userProfile.name = newName.trim();
        saveUserProfile();
        updateProfileDisplay();
        showNotification(`Welcome, ${newName}! 👋`);
    }
}

function changeAvatar() {
    const avatars = ['🧕', '👧', '🧒', '👩', '😊', '🤓', '😄'];
    const current = avatars.indexOf(userProfile.avatar);
    userProfile.avatar = avatars[(current + 1) % avatars.length];
    saveUserProfile();
    
    const profileAvatar = document.querySelector('.profile-avatar');
    if (profileAvatar) profileAvatar.textContent = userProfile.avatar;
    
    showNotification(`Avatar changed to ${userProfile.avatar}!`);
}

// ADD POINTS
function addPoints(points, reason) {
    userProfile.points += points;
    updateUserLevel();
    saveUserProfile();
    showNotification(`+${points} Points! ${reason} ✨`);
    updateProfileDisplay();
}

// NOTIFICATION SYSTEM
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 3000;
        font-weight: 600;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 2500);
}

// MODE SWITCHING
function switchMode(mode) {
    console.log(`🔄 Switching to ${mode} mode`);
    
    // Hide all modes
    const modes = ['dashboardMode', 'normalMode', 'fluentMode', 'kidsReadingMode', 'autoSlideMode', 'quizMode', 'dataMode'];
    modes.forEach(m => {
        const el = document.getElementById(m);
        if (el) el.style.display = 'none';
    });
    
    // Remove active class from buttons
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
    
    // Show selected mode
    let modeElement;
    let buttonIndex = 0;
    
    switch(mode) {
        case 'dashboard':
            modeElement = document.getElementById('dashboardMode');
            buttonIndex = 0;
            updateDashboard();
            break;
        case 'fluent':
            modeElement = document.getElementById('fluentMode');
            buttonIndex = 2;
            displayFluentSurahs();
            break;
        case 'kidsread':
            modeElement = document.getElementById('kidsReadingMode');
            buttonIndex = 1;
            if (kidsReader) {
                kidsReader.init();
                // Apply saved font size
                setTimeout(() => {
                    applyFontSize();
                }, 100);
                showNotification('🎨 Kids Reading Mode - Special for Kids! 📖');
            }
            break;
        case 'autoslide':
            modeElement = document.getElementById('autoSlideMode');
            buttonIndex = 2;
            if (autoSlideManager) {
                autoSlideManager.init();
                // Apply saved font size
                setTimeout(() => {
                    applyFontSize();
                }, 100);
                showNotification('🎬 Auto-Slide Mode - Relax and Read! 📖');
            }
            break;
        case 'quiz':
            modeElement = document.getElementById('quizMode');
            buttonIndex = 3;
            initKidsQuiz();
            break;
        case 'data':
            modeElement = document.getElementById('dataMode');
            buttonIndex = 0;
            updateStorageDisplay();
            break;
        default:
            modeElement = document.getElementById('dashboardMode');
    }
    
    if (modeElement) modeElement.style.display = 'block';
    
    // Mark button as active
    const buttons = document.querySelectorAll('.mode-btn');
    if (buttons[buttonIndex]) buttons[buttonIndex].classList.add('active');
    
    currentMode = mode;
    closeSidebar();
}

// SIDEBAR MANAGEMENT
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.toggle('active');
}

function closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) sidebar.classList.remove('active');
}

// MODAL MANAGEMENT
function toggleSettings() {
    const modal = document.getElementById('settingsModal');
    if (!modal) return;
    
    // Update settings display
    
    // Update dataset selector info
    if (typeof initializeDatasetSelector === 'function') {
        initializeDatasetSelector();
    }
    
    modal.classList.toggle('hidden');
}

function showMyStats() {
    const modal = document.getElementById('statsModal');
    if (!modal) return;
    
    const stats = StorageManager.getQuizStats();
    let statsHTML = `
        <div class="stats-content-item">
            <strong>Total Quizzes:</strong> ${stats.totalQuizzes}
        </div>
        <div class="stats-content-item">
            <strong>Average Score:</strong> ${stats.averageScore}%
        </div>
        <div class="stats-content-item">
            <strong>Best Score:</strong> ${stats.bestScore}%
        </div>
        <div class="stats-content-item">
            <strong>Total Correct:</strong> ${stats.totalCorrect}
        </div>
    `;
    
    if (Object.keys(stats.categories).length > 0) {
        statsHTML += '<hr><h4>By Category:</h4>';
        Object.entries(stats.categories).forEach(([cat, data]) => {
            statsHTML += `
                <div class="stats-content-item">
                    <strong>${cat}:</strong> ${data.average}% (${data.count} quizzes)
                </div>
            `;
        });
    }
    
    const content = document.getElementById('statsContent');
    if (content) content.innerHTML = statsHTML || '<p>No quiz history yet.</p>';
    
    modal.classList.remove('hidden');
}

function showAbout() {
    const modal = document.getElementById('aboutModal');
    if (modal) modal.classList.remove('hidden');
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => modal.classList.add('hidden'));
}

function changeSetting(key, value) {
    const prefs = StorageManager.getPreferences();
    prefs[key] = value;
    StorageManager.savePreferences(prefs);
    
    showNotification(`Setting updated! 🎨`);
}

// BROWSE MODE - SURAHS DISPLAY
async function displaySurahs() {
    // Show the surah selector section
    const surahSelector = document.querySelector('.surah-selector');
    if (surahSelector) surahSelector.style.display = 'block';
    
    const grid = document.getElementById('surahGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    // Check if we have offline data - try multiple sources
    if (!appData) {
        // Try directDataLoader
        if (typeof directDataLoader !== 'undefined' && directDataLoader && directDataLoader.isLoaded) {
            appData = directDataLoader.getAllSurahs();
        }
        // Try window.quranBanglaData
        else if (typeof window.quranBanglaData !== 'undefined' && window.quranBanglaData) {
            appData = window.quranBanglaData;
        }
        // Try StorageManager
        else if (typeof StorageManager !== 'undefined') {
            appData = StorageManager.getAllQuranData();
        }
    }
    
    // Use quranData from data.js as fallback
    if (!appData && typeof quranData !== 'undefined') {
        appData = quranData;
    }
    
    if (!appData || appData.length === 0) {
        grid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px;">
                <p>📥 Loading Quran data... Please wait</p>
                <button class="btn-primary" onclick="location.reload()" style="margin-top: 15px;">
                    Refresh Page
                </button>
            </div>
        `;
        return;
    }
    
    // Create 114 Surah buttons or use available data
    const totalSurahs = Array.isArray(appData) ? appData.length : 114;
    
    for (let i = 1; i <= totalSurahs; i++) {
        const surahInfo = getSurahInfo(i);
        const surahData = Array.isArray(appData) ? appData.find(s => s.number === i) : (appData[i-1] || null);
        
        const btn = document.createElement('button');
        btn.className = 'surah-btn';
        
        btn.innerHTML = `
            <span class="surah-number">${i}</span>
            <span class="surah-name">${surahInfo ? surahInfo.name : 'Chapter ' + i}</span>
            <span class="surah-bangla" style="font-size: 0.75em; display: block; margin-top: 2px;">${surahInfo ? surahInfo.banglaName : ''}</span>
        `;
        
        btn.onclick = () => {
            // Create surah object with proper data - merge from both sources
            const surahObj = {
                number: i,
                name: surahInfo ? surahInfo.name : (surahData ? surahData.name : 'Chapter ' + i),
                arabicName: surahData ? surahData.arabicName : (surahInfo ? surahInfo.arabicName : ''),
                banglaName: surahInfo ? surahInfo.banglaName : (surahData ? surahData.banglaName : ''),
                meaning: surahInfo ? surahInfo.meaning : (surahData ? surahData.meaning : ''),
                banglaMeaning: surahInfo ? surahInfo.banglaMeaning : (surahData ? surahData.banglaMeaning : ''),
                verses: surahData ? surahData.verses : []
            };
            
            // If no verses in local data, fetch from API
            if (!surahObj.verses || surahObj.verses.length === 0) {
                fetchAndDisplaySurahFromAPI(surahObj);
            } else {
                displayVerses(surahObj);
            }
        };
        grid.appendChild(btn);
    }
    
    // Hide verse section
    const verseSection = document.getElementById('verseSection');
    if (verseSection) verseSection.style.display = 'none';
}

// DISPLAY VERSES
function displayVerses(surah) {
    const verseSection = document.getElementById('verseSection');
    if (!verseSection) return;
    
    // Update header with both English and Bangla
    const surahNameEl = document.getElementById('surahName');
    const surahMeaningEl = document.getElementById('surahMeaning');
    
    if (surahNameEl) {
        surahNameEl.innerHTML = `
            <div>${surah.name}</div>
            <div style="font-size: 0.8em; font-weight: normal; margin-top: 5px; color: #667eea;">
                ${surah.banglaName}
            </div>
        `;
    }
    
    if (surahMeaningEl) {
        surahMeaningEl.innerHTML = `
            <div>${surah.meaning}</div>
            <div style="font-size: 0.85em; font-weight: normal; margin-top: 3px;">
                ${surah.banglaMeaning}
            </div>
        `;
    }
    
    // Display verses
    const container = document.getElementById('versesContainer');
    container.innerHTML = '';
    
    if (!surah.verses || surah.verses.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #999;">No verses available</p>';
    } else {
        surah.verses.forEach(verse => {
            const item = document.createElement('div');
            item.className = 'verse-item';
            item.innerHTML = `
                <span class="verse-number">${verse.number}</span>
                <div class="arabic-text">${verse.arabic || ''}</div>
                <div class="bangla-text verse-translation">${verse.bangla || 'Translation not available'}</div>
            `;
            container.appendChild(item);
        });
    }
    
    // Update counter
    document.getElementById('verseCounter').textContent = 
        `${surah.verses && surah.verses.length ? surah.verses.length : 0} Verses`;
    
    // Font is now applied globally via CSS
    
    // Show verse section, hide surah grid
    document.querySelector('.surah-selector').style.display = 'none';
    verseSection.style.display = 'block';
    
    // Scroll to top
    window.scrollTo(0, 0);
    
    // Add points for reading
    setTimeout(() => {
        addPoints(5, 'Reading Surah! 📖');
    }, 500);
}

// Fetch Surah from API and display
async function fetchAndDisplaySurahFromAPI(surah) {
    const container = document.getElementById('versesContainer');
    container.innerHTML = '<p style="text-align: center; color: #667eea;">📥 Fetching from Quran API...</p>';
    
    // Show verse section first
    document.querySelector('.surah-selector').style.display = 'none';
    document.getElementById('verseSection').style.display = 'block';
    
    // Update header
    const surahNameEl = document.getElementById('surahName');
    const surahMeaningEl = document.getElementById('surahMeaning');
    
    if (surahNameEl) {
        surahNameEl.innerHTML = `
            <div>${surah.name}</div>
            <div style="font-size: 0.8em; font-weight: normal; margin-top: 5px; color: #667eea;">
                ${surah.banglaName}
            </div>
        `;
    }
    
    if (surahMeaningEl) {
        surahMeaningEl.innerHTML = `
            <div>${surah.meaning}</div>
            <div style="font-size: 0.85em; font-weight: normal; margin-top: 3px;">
                ${surah.banglaMeaning}
            </div>
        `;
    }
    
    try {
        // Fetch from Quran.com API - Arabic text
        const arabicRes = await fetch(`https://api.quran.com/api/v4/verses/by_chapter/${surah.number}?language=en&words=false&fields=text_uthmani,verse_key`);
        const arabicData = await arabicRes.json();
        
        // Try to fetch Bangla translation from Quran.com
        let bengaliVerses = {};
        try {
            // English translation as fallback
            const transRes = await fetch(`https://api.quran.com/api/v4/verses/by_chapter/${surah.number}?language=en&translation=20&words=false`);
            if (transRes.ok) {
                const transData = await transRes.json();
                transData.verses?.forEach(v => {
                    bengaliVerses[v.verse_number] = v.translations?.[0]?.text || 'Translation not available';
                });
            }
        } catch (e) {
            // Translation not available
        }
        
        if (arabicData.verses && arabicData.verses.length > 0) {
            surah.verses = arabicData.verses.map((verse) => ({
                number: verse.verse_number,
                arabic: verse.text_uthmani,
                bangla: bengaliVerses[verse.verse_number] || 'Translation not available'
            }));
            
            // Display the fetched verses
            displayVerses(surah);
        } else {
            container.innerHTML = '<p style="text-align: center; color: red;">❌ Failed to fetch verses</p>';
        }
    } catch (error) {
        console.error('Error fetching from API:', error);
        container.innerHTML = '<p style="text-align: center; color: red;">❌ Network error. Please check your connection.</p>';
    }
}

function backToSurahs() {
    document.querySelector('.surah-selector').style.display = 'block';
    document.getElementById('verseSection').style.display = 'none';
}

function toggleTranslation() {
    document.querySelectorAll('.verse-translation').forEach(el => {
        el.classList.toggle('hidden');
    });
}

function increaseTextSize() {
    const elements = document.querySelectorAll('.arabic-text, .bangla-text');
    elements.forEach(el => {
        const current = window.getComputedStyle(el).fontSize;
        el.style.fontSize = (parseFloat(current) * 1.2) + 'px';
    });
}

function decreaseTextSize() {
    const elements = document.querySelectorAll('.arabic-text, .bangla-text');
    elements.forEach(el => {
        const current = window.getComputedStyle(el).fontSize;
        el.style.fontSize = Math.max(12, parseFloat(current) / 1.2) + 'px';
    });
}

// FLUENT READING
function displayFluentSurahs() {
    const grid = document.getElementById('fluentSurahGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    if (!appData) {
        appData = StorageManager.getAllQuranData();
    }
    
    if (!appData) {
        grid.innerHTML = '<p>📥 Download data first</p>';
        return;
    }
    
    // Create 114 Surah buttons for fluent reading
    for (let i = 1; i <= 114; i++) {
        const surahInfo = getSurahInfo(i);
        const btn = document.createElement('button');
        btn.className = 'surah-btn';
        
        btn.innerHTML = `
            <span class="surah-number">${i}</span>
            <span class="surah-name">${surahInfo ? surahInfo.name : 'Chapter ' + i}</span>
            <span class="surah-bangla" style="font-size: 0.75em; display: block; margin-top: 2px;">${surahInfo ? surahInfo.banglaName : ''}</span>
        `;
        
        btn.onclick = () => {
            const surahObj = {
                number: i,
                name: surahInfo ? surahInfo.name : 'Chapter ' + i,
                banglaName: surahInfo ? surahInfo.banglaName : '',
                verses: appData && appData[i-1] && appData[i-1].verses ? appData[i-1].verses : []
            };
            startFluentReading(surahObj);
        };
        grid.appendChild(btn);
    }
}

function startFluentReading(surah) {
    // Update UI
    document.querySelector('.surah-selector').style.display = 'none';
    const fluentSection = document.getElementById('fluentReadingSection');
    if (fluentSection) fluentSection.style.display = 'block';
    
    document.getElementById('fluentSurahName').textContent = surah.name;
    
    // For demo - just show verses
    const display = document.getElementById('fluentArabicDisplay');
    if (display && surah.verses.length > 0) {
        display.innerHTML = `
            <div style="font-family: Uthmani; font-size: 2em; text-align: right; direction: rtl;">
                ${surah.verses[0].arabic}
            </div>
        `;
        document.getElementById('fluentTranslation').textContent = surah.verses[0].bangla;
    }
}

function backToFluentSurahs() {
    document.querySelector('.surah-selector').style.display = 'block';
    document.getElementById('fluentReadingSection').style.display = 'none';
}

// QUIZ MODE
function showQuizSelector() {
    const selector = document.getElementById('quizSelector');
    const section = document.getElementById('quizSection');
    
    if (selector) selector.style.display = 'block';
    if (section) section.style.display = 'none';
}

function startQuiz(type) {
    try {
        // Ensure we have data
        if (!appData) {
            appData = StorageManager.getAllQuranData();
        }
        
        if (!appData) {
            alert('Please download Quran data first!');
            switchMode('data');
            return;
        }
        
        // Initialize quiz based on type
        let quizType = 'surah';
        if (type === 'daily') {
            quizType = ['translation', 'word_meaning'][Math.floor(Math.random() * 2)];
        }
        
        const quiz = QuizManager.initializeQuiz(quizType);
        
        // Hide selector, show quiz
        document.getElementById('quizSelector').style.display = 'none';
        const quizSection = document.getElementById('quizSection');
        if (quizSection) quizSection.style.display = 'block';
        
        // Display first question
        displayQuizQuestion();
        
        addPoints(10, 'Quiz Started!');
    } catch (error) {
        console.error('Error starting quiz:', error);
        alert('Error: ' + error.message);
    }
}

function displayQuizQuestion() {
    if (!QuizManager.current) return;
    
    const question = QuizManager.getCurrentQuestion();
    if (!question) return;
    
    // Update progress
    const progress = QuizManager.getProgress();
    const fillEl = document.getElementById('progressFill');
    if (fillEl) fillEl.style.width = progress.percentage + '%';
    
    document.getElementById('questionCounter').textContent = 
        `Question ${progress.current} of ${progress.total}`;
    
    // Display question
    document.getElementById('questionText').textContent = question.question;
    
    // Update difficulty badge
    const diffEl = document.getElementById('difficulty');
    if (diffEl) {
        diffEl.textContent = question.difficulty.toUpperCase();
        diffEl.className = `difficulty-badge ${question.difficulty}`;
    }
    
    // Display options
    const grid = document.getElementById('optionsGrid');
    grid.innerHTML = '';
    
    question.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.onclick = () => selectOption(index, option);
        grid.appendChild(btn);
    });
    
    // Update buttons
    document.getElementById('prevQuizBtn').disabled = progress.current === 1;
    document.getElementById('nextQuizBtn').disabled = progress.answered < progress.current;
    
    // Hide feedback
    const feedback = document.getElementById('feedbackBox');
    if (feedback) feedback.classList.add('hidden');
}

function selectOption(index, option) {
    const question = QuizManager.getCurrentQuestion();
    const result = QuizManager.submitAnswer(question.id, option);
    
    if (result.success) {
        // Update button appearance
        const buttons = document.querySelectorAll('.option-btn');
        buttons[index].classList.add(result.isCorrect ? 'correct' : 'incorrect');
        
        // Show feedback
        const feedback = document.getElementById('feedbackBox');
        const feedbackText = document.getElementById('feedbackText');
        
        if (feedback && feedbackText) {
            feedback.classList.remove('hidden');
            feedback.classList.add(result.isCorrect ? 'correct' : 'incorrect');
            feedbackText.textContent = result.isCorrect ? '✅ Correct!' : '❌ Wrong';
        }
        
        // Enable next button
        document.getElementById('nextQuizBtn').disabled = false;
        
        // Add points for correct answer
        if (result.isCorrect) {
            addPoints(10, 'Correct Answer!');
        }
    }
}

function nextQuestion() {
    if (QuizManager.nextQuestion()) {
        displayQuizQuestion();
    }
}

function previousQuestion() {
    if (QuizManager.previousQuestion()) {
        displayQuizQuestion();
    }
}

function backToQuizSelector() {
    QuizManager.current = null;
    document.getElementById('quizSelector').style.display = 'block';
    document.getElementById('quizSection').style.display = 'none';
    document.getElementById('quizScore').classList.add('hidden');
}

function submitQuiz() {
    const result = QuizManager.finishQuiz();
    if (!result) return;
    
    // Display score
    const scoreEl = document.getElementById('quizScore');
    scoreEl.classList.remove('hidden');
    
    document.getElementById('scorePercentage').textContent = result.score + '%';
    document.getElementById('scoreMessage').textContent = 
        `You got ${result.correctAnswers} out of ${result.totalQuestions} correct!`;
    document.getElementById('pointsEarned').textContent = 
        `+${result.correctAnswers * 10} Points! 🌟`;
    
    // Hide quiz section
    document.getElementById('quizSection').style.display = 'none';
    
    // Award points
    addPoints(result.correctAnswers * 10, 'Quiz Completed!');
}

function retakeQuiz() {
    document.getElementById('quizScore').classList.add('hidden');
    showQuizSelector();
}

// DATA MANAGEMENT
async function downloadQuranData() {
    const btn = document.getElementById('downloadBtn');
    if (!btn) return;
    
    btn.disabled = true;
    btn.textContent = '⏳ Downloading...';
    
    const progressDiv = document.getElementById('downloadProgress');
    if (progressDiv) progressDiv.classList.remove('hidden');
    
    try {
        await StorageManager.downloadAllQuranData((progress, message) => {
            const fillEl = document.getElementById('downloadFill');
            if (fillEl) fillEl.style.width = progress + '%';
            
            document.getElementById('downloadPercent').textContent = progress + '%';
            document.getElementById('downloadMessage').textContent = message;
            
            console.log(`Progress: ${progress}% - ${message}`);
        });
        
        // Success
        updateStorageDisplay();
        showNotification('✅ Download completed! Data saved offline.');
        btn.textContent = '✅ Downloaded';
        
        // Show clear button
        const clearBtn = document.getElementById('clearBtn');
        if (clearBtn) clearBtn.style.display = 'block';
        
    } catch (error) {
        console.error('Download error:', error);
        showNotification('❌ Download failed: ' + error.message);
        btn.textContent = '⬇️ Download Data';
        btn.disabled = false;
    }
}

function updateStorageDisplay() {
    const info = StorageManager.getStorageInfo();
    
    document.getElementById('statusText').textContent = info.status;
    document.getElementById('storageUsed').textContent = info.storageSizeKB + ' KB';
    document.getElementById('lastUpdate').textContent = info.lastUpdate;
    document.getElementById('totalStorage').textContent = info.storageSizeKB + ' KB';
    
    const badge = document.querySelector('.status-badge');
    if (badge) {
        badge.textContent = info.status.toUpperCase();
        badge.classList.toggle('complete', info.status === 'complete');
    }
    
    // Show clear button if data exists
    const clearBtn = document.getElementById('clearBtn');
    if (clearBtn) {
        clearBtn.style.display = info.hasData ? 'block' : 'none';
    }
}

function clearData() {
    if (confirm('Are you sure you want to delete all downloaded data? 🗑️')) {
        StorageManager.clearAllData();
        appData = null;
        updateStorageDisplay();
        document.getElementById('downloadBtn').style.display = 'block';
        document.getElementById('clearBtn').style.display = 'none';
        showNotification('Data cleared! ✨');
    }
}

function showStorageInfo() {
    updateStorageDisplay();
    switchMode('data');
}

// DASHBOARD
function updateDashboard() {
    updateProfileDisplay();
    updateAchievements();
    updateChallenges();
    updateProgress();
}

function updateAchievements() {
    const grid = document.getElementById('achievementsGrid');
    if (!grid) return;
    
    const achievements = [
        { icon: '📖', name: 'Reader', unlocked: userProfile.readToday > 0 },
        { icon: '🧩', name: 'Quiz Master', unlocked: userProfile.points > 100 },
        { icon: '🔥', name: 'Streak', unlocked: userProfile.streak > 0 },
        { icon: '⭐', name: 'Star', unlocked: userProfile.points > 50 }
    ];
    
    grid.innerHTML = achievements.map(a => `
        <div class="achievement-item ${a.unlocked ? '' : 'locked'}" style="opacity: ${a.unlocked ? 1 : 0.5};">
            <div class="achievement-icon">${a.icon}</div>
            <div class="achievement-name">${a.name}</div>
        </div>
    `).join('');
}

function updateChallenges() {
    const list = document.getElementById('challengesList');
    if (!list) return;
    
    const challenges = [
        { icon: '📖', title: 'Read a Chapter', desc: 'Read any complete Surah', reward: '25 pts' },
        { icon: '🧩', title: 'Quiz 10', desc: 'Complete 10 quiz questions', reward: '50 pts' },
        { icon: '🔥', title: 'Daily Streak', desc: 'Use app 7 days in a row', reward: '100 pts' }
    ];
    
    list.innerHTML = challenges.map(c => `
        <div class="challenge-item">
            <div class="challenge-info">
                <h4>${c.icon} ${c.title}</h4>
                <p>${c.desc}</p>
            </div>
            <button class="challenge-btn" onclick="startChallenge()">${c.reward}</button>
        </div>
    `).join('');
}

function updateProgress() {
    const fillEl = document.getElementById('treeFill');
    const percentEl = document.getElementById('treePercent');
    const emojiEl = document.getElementById('treeEmoji');
    
    if (!fillEl) return;
    
    const points = userProfile.points;
    let percent = Math.min((points / 1000) * 100, 100);
    let emoji = '🌱';
    
    if (percent > 25) emoji = '🌿';
    if (percent > 50) emoji = '🌳';
    if (percent > 75) emoji = '🌲';
    if (percent === 100) emoji = '🏆';
    
    fillEl.style.width = percent + '%';
    if (percentEl) percentEl.textContent = Math.round(percent) + '% Complete';
    if (emojiEl) emojiEl.textContent = emoji;
}

function startChallenge() {
    switchMode('quiz');
    showNotification('Challenge started! 🎯');
}
// ============ AUDIO FUNCTIONS ============
let currentReciter = 'ar.alafasy';
let currentAudioSurah = 1;

function changeReciter() {
    const select = document.getElementById('reciterSelect');
    currentReciter = select.value;
    showNotification(`Reciter changed to ${select.options[select.selectedIndex].text}`);
}

function playAudio() {
    if (!kidsReader) {
        showNotification('❌ Please select a chapter first!');
        return;
    }
    
    const surahNumber = kidsReader.currentSurah;
    if (!surahNumber) {
        showNotification('❌ Please select a chapter!');
        return;
    }

    const audioUrl = `https://cdn.islamic.network/quran/audio/128/${currentReciter}/${surahNumber}.mp3`;
    const audio = document.getElementById('quranAudio');
    const playBtn = document.getElementById('playAudioBtn');
    const stopBtn = document.getElementById('stopAudioBtn');
    
    if (!audio) {
        showNotification('❌ Audio element not found!');
        return;
    }
    
    try {
        audio.src = audioUrl;
        audio.load();
        
        const playPromise = audio.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {
                playBtn.disabled = true;
                stopBtn.disabled = false;
                showNotification('🎵 Playing Quran audio...');
            }).catch(error => {
                console.error('Playback error:', error);
                showNotification('❌ Could not play audio. Check your connection.');
                playBtn.disabled = false;
                stopBtn.disabled = true;
            });
        }
        
        audio.onended = () => {
            playBtn.disabled = false;
            stopBtn.disabled = true;
            showNotification('✅ Audio finished! 🎵');
        };
        
        audio.onerror = () => {
            console.error('Audio loading error');
            showNotification('❌ Failed to load audio');
            playBtn.disabled = false;
            stopBtn.disabled = true;
        };
    } catch (error) {
        console.error('Play audio error:', error);
        showNotification('❌ Error playing audio');
        playBtn.disabled = false;
        stopBtn.disabled = true;
    }
}

function stopAudio() {
    const audio = document.getElementById('quranAudio');
    const playBtn = document.getElementById('playAudioBtn');
    const stopBtn = document.getElementById('stopAudioBtn');
    
    if (audio) {
        audio.pause();
        audio.currentTime = 0;
    }
    
    if (playBtn) playBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
    showNotification('⏹️ Audio stopped');
}

// ============ KIDS QUIZ FUNCTIONS ============
let kidsQuizData = [];
let currentQuizIndex = 0;
let quizScore = 0;
let totalQuestions = 5;
let quizAnswers = [];

function initKidsQuiz() {
    // Ensure we load data before generating questions
    let hasData = false;
    
    if (window.quranBanglaData && window.quranBanglaData.length > 0) {
        hasData = true;
    } else if (StorageManager && StorageManager.getAllQuranData) {
        const storageData = StorageManager.getAllQuranData();
        if (storageData && storageData.length > 0) {
            hasData = true;
        }
    }
    
    if (!hasData) {
        showNotification('❌ Quiz data not available. Downloading...');
        switchMode('data');
        return;
    }
    
    generateKidsQuizQuestions();
    
    if (kidsQuizData.length === 0) {
        showNotification('❌ Could not load quiz. Please try again.');
        return;
    }
    
    currentQuizIndex = 0;
    quizScore = 0;
    quizAnswers = [];
    
    // Hide score section
    document.getElementById('kidsQuizScore').classList.add('hidden');
    document.getElementById('kidsQuizSection').style.display = 'block';
    
    displayKidsQuizQuestion();
}

function generateKidsQuizQuestions() {
    // First check if we have Bangla data
    let dataSource = null;
    
    // Check multiple data sources
    if (window.quranBanglaData && Array.isArray(window.quranBanglaData) && window.quranBanglaData.length > 0) {
        dataSource = window.quranBanglaData;
    } else if (appData && Array.isArray(appData) && appData.length > 0) {
        dataSource = appData;
    } else if (window.quranData && Array.isArray(window.quranData) && window.quranData.length > 0) {
        dataSource = window.quranData;
    } else if (StorageManager && typeof StorageManager.getAllQuranData === 'function') {
        try {
            const storageData = StorageManager.getAllQuranData();
            if (storageData && Array.isArray(storageData) && storageData.length > 0) {
                dataSource = storageData;
            }
        } catch (e) {
            console.warn('Could not get storage data:', e);
        }
    }
    
    if (!dataSource || dataSource.length === 0) {
        showNotification('❌ No quiz data available. Using sample data...');
        // Use local data.js as fallback - it should always be available
        if (typeof quranData !== 'undefined' && quranData.length > 0) {
            dataSource = quranData;
        } else {
            switchMode('data');
            return;
        }
    }
    
    kidsQuizData = [];
    totalQuestions = Math.min(5, dataSource.length);
    
    // Create simple questions from Surahs
    for (let i = 0; i < totalQuestions; i++) {
        const randomSurah = dataSource[Math.floor(Math.random() * dataSource.length)];
        
        // Find random verse
        if (!randomSurah.verses || randomSurah.verses.length === 0) continue;
        
        const randomVerse = randomSurah.verses[Math.floor(Math.random() * randomSurah.verses.length)];
        
        // Create question with 4 options
        const correctAnswer = randomVerse.bangla || randomVerse.translation || 'Translation not available';
        const wrongAnswers = generateWrongAnswers(correctAnswer);
        const allAnswers = [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5);
        
        kidsQuizData.push({
            question: 'What is the meaning of this Arabic verse?',
            arabicText: randomVerse.arabic,
            verseNumber: randomVerse.number,
            surahName: randomSurah.name,
            correctAnswer: correctAnswer,
            options: allAnswers,
            answered: false,
            selectedAnswer: null
        });
    }
    
    if (kidsQuizData.length === 0) {
        showNotification('❌ Could not generate quiz questions!');
        return;
    }
}

function generateWrongAnswers(correct) {
    const genericAnswers = [
        'This is a guidance',
        'This is a prayer',
        'This is a story',
    ];
    return genericAnswers.slice(0, 3);
}

function displayKidsQuizQuestion() {
    const question = kidsQuizData[currentQuizIndex];
    
    // Update progress
    document.getElementById('quizQuestionNumber').textContent = `Question ${currentQuizIndex + 1} / ${totalQuestions}`;
    const progress = ((currentQuizIndex + 1) / totalQuestions) * 100;
    document.getElementById('quizProgressFill').style.width = progress + '%';
    
    // Display question
    document.getElementById('kidsQuizQuestion').textContent = question.question;
    
    // Display options
    question.options.forEach((option, index) => {
        document.getElementById(`quizOption${index}`).textContent = option;
    });
    
    // Clear feedback
    document.getElementById('quizFeedback').classList.add('hidden');
    
    // Clear selected state
    document.querySelectorAll('.quiz-option-btn').forEach(btn => {
        btn.classList.remove('selected', 'correct', 'incorrect');
        btn.disabled = false;
    });
    
    // Update navigation buttons
    document.getElementById('quizPrevBtn').disabled = currentQuizIndex === 0;
    document.getElementById('quizNextBtn').disabled = !question.answered;
}

function selectQuizOption(optionIndex) {
    const question = kidsQuizData[currentQuizIndex];
    const selectedAnswer = question.options[optionIndex];
    const isCorrect = selectedAnswer === question.correctAnswer;
    
    // Mark buttons
    document.querySelectorAll('.quiz-option-btn').forEach((btn, idx) => {
        btn.disabled = true;
        if (idx === optionIndex) {
            btn.classList.add(isCorrect ? 'correct' : 'incorrect');
        }
    });
    
    // Show feedback
    const feedback = document.getElementById('quizFeedback');
    const feedbackText = document.getElementById('quizFeedbackText');
    
    if (isCorrect) {
        quizScore++;
        feedbackText.textContent = '✅ Correct! Great! 🎉';
        feedback.classList.remove('hidden', 'incorrect');
        feedback.classList.add('correct');
    } else {
        feedbackText.textContent = `❌ Wrong. Correct answer: ${question.correctAnswer}`;
        feedback.classList.remove('hidden', 'correct');
        feedback.classList.add('incorrect');
    }
    
    question.answered = true;
    question.selectedAnswer = selectedAnswer;
    
    // Enable next button
    document.getElementById('quizNextBtn').disabled = false;
}

// ============ MISSING FUNCTIONS - ADD THEM HERE ============

// Fluent Reading Functions
function pauseFluentReading() {
    const pauseBtn = document.getElementById('pauseReadBtn');
    const startBtn = document.getElementById('startReadBtn');
    
    if (pauseBtn && startBtn) {
        pauseBtn.classList.add('hidden');
        startBtn.classList.remove('hidden');
    }
    
    showNotification('⏸️ Reading paused');
}

function stopFluentReading() {
    document.querySelector('.surah-selector').style.display = 'block';
    document.getElementById('fluentReadingSection').style.display = 'none';
    showNotification('⏹️ Reading stopped');
}

function previousFluentVerse() {
    showNotification('◀️ Previous verse feature coming soon!');
}

function nextFluentVerse() {
    showNotification('▶️ Next verse feature coming soon!');
}

function changeSpeed() {
    const slider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    if (slider && speedValue) {
        const speed = parseInt(slider.value);
        let speedLabel = 'Slow';
        if (speed >= 800 && speed <= 1200) speedLabel = 'Normal';
        if (speed > 1200) speedLabel = 'Fast';
        
        speedValue.textContent = speedLabel;
        showNotification(`⏱️ Speed: ${speedLabel}`);
    }
}

// Browse Mode - Normal Reading Functions
function previousVerse() {
    showNotification('◀️ Previous verse');
}

function nextVerse() {
    showNotification('▶️ Next verse');
}

function nextQuizQuestion() {
    if (currentQuizIndex < totalQuestions - 1) {
        currentQuizIndex++;
        displayKidsQuizQuestion();
    } else {
        showKidsQuizScore();
    }
}

function previousQuizQuestion() {
    if (currentQuizIndex > 0) {
        currentQuizIndex--;
        displayKidsQuizQuestion();
    }
}

function showKidsQuizScore() {
    document.getElementById('kidsQuizSection').style.display = 'none';
    document.getElementById('kidsQuizScore').classList.remove('hidden');
    
    const percentage = Math.round((quizScore / totalQuestions) * 100);
    
    document.getElementById('quizFinalScore').textContent = quizScore;
    document.getElementById('quizTotalQuestions').textContent = totalQuestions;
    document.getElementById('quizScoreMessage').textContent = `You got ${quizScore} correct!`;
    
    let title = '🎉 Excellent! 🎉';
    let points = 0;
    
    if (percentage === 100) {
        title = '🏆 Perfect Score! 🏆';
        points = 100;
    } else if (percentage >= 80) {
        title = '⭐ Great Job! ⭐';
        points = 80;
    } else if (percentage >= 60) {
        title = '👍 Good! 👍';
        points = 60;
    } else {
        title = '📚 Try Again!';
        points = 0;
    }
    
    document.getElementById('quizScoreTitle').textContent = title;
    document.getElementById('quizPointsEarned').textContent = `⭐ +${points} Points!`;
}

function restartKidsQuiz() {
    initKidsQuiz();
}
// Initialize app when page loads
window.addEventListener('DOMContentLoaded', () => {
    initApp();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
    
    // Initialize dataset selector
    initializeDatasetSelector();
    
    // Listen for dataset changes
    window.addEventListener('datasetChanged', () => {
        console.log('📊 Dataset changed - reloading app');
        location.reload();
    });
});

// Initialize dataset selector in settings
function initializeDatasetSelector() {
    const selector = document.getElementById('datasetSelector');
    if (selector) {
        const current = datasetManager.currentDataset;
        selector.value = current;
        updateDatasetInfo();
        console.log(`✅ Dataset selector initialized - Current: ${current}`);
    }
}

// Change dataset
function changeDataset(datasetKey) {
    console.log(`🔄 Switching to dataset: ${datasetKey}`);
    const info = datasetManager.datasets[datasetKey];
    if (info) {
        console.log(`📊 ${info.name} - ${info.description}`);
        datasetManager.switchDataset(datasetKey);
    }
}

// Update dataset info display
function updateDatasetInfo() {
    const info = datasetManager.getCurrentDatasetInfo();
    const stats = datasetManager.getDatasetStats();
    const infoElement = document.getElementById('datasetInfo');
    
    if (infoElement && stats) {
        infoElement.innerHTML = `✅ <strong>${stats.name}</strong> - ${stats.totalSurahs} Surahs, ${stats.totalVerses} Verses`;
        infoElement.style.display = 'block';
    }
}

console.log('✅ App.js loaded successfully');
