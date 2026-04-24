// App.js - Interactive Quran App for Kids
let currentSurah = null;
let currentVerseIndex = 0;
let showTranslations = true;
let textSizeLevel = 0; // 0 = normal, 1 = large, 2 = extra large
let memorizedVerses = []; // Track memorized verses
let isPlayingAudio = false;
let currentAudioVerseIndex = null;
let audioContext = null;

// Initialize app
function initApp() {
    loadMemorizedVerses();
    displaySurahs();
}

// Load memorized verses from localStorage
function loadMemorizedVerses() {
    const saved = localStorage.getItem('memorizedVerses');
    memorizedVerses = saved ? JSON.parse(saved) : [];
}

// Save memorized verses
function saveMemorizedVerses() {
    localStorage.setItem('memorizedVerses', JSON.stringify(memorizedVerses));
}

// Display all Surahs
function displaySurahs() {
    const surahGrid = document.getElementById('surahGrid');
    surahGrid.innerHTML = '';

    quranData.forEach(surah => {
        const card = document.createElement('div');
        card.className = 'surah-card';
        card.onclick = () => selectSurah(surah);
        
        const isMemoized = memorizedVerses.includes(surah.number);
        const memorizedClass = isMemoized ? 'memorized' : '';
        
        card.innerHTML = `
            <div class="surah-card-number">${surah.number}</div>
            <div class="surah-card-name">${surah.banglaName}</div>
            <div class="surah-card-name-en">${surah.name}</div>
            <div class="surah-card-verses">${surah.verses.length} verses</div>
            ${isMemoized ? '<div class="memorized-badge">✅ Memorized!</div>' : ''}
        `;
        
        if (isMemoized) {
            card.classList.add('memorized');
        }
        
        surahGrid.appendChild(card);
    });
}

// Select a Surah
function selectSurah(surah) {
    currentSurah = surah;
    currentVerseIndex = 0;
    displayVerses();
    
    // Hide Surah selector and show verse section
    document.getElementById('surahGrid').parentElement.style.display = 'none';
    document.getElementById('verseSection').style.display = 'block';
    
    // Scroll to top
    window.scrollTo(0, 0);
    
    // Add celebration animation
    celebrateSelection();
}

// Display verses
function displayVerses() {
    const container = document.getElementById('versesContainer');
    container.innerHTML = '';

    document.getElementById('surahName').textContent = 
        `${currentSurah.banglaName} (${currentSurah.name})`;
    document.getElementById('surahMeaning').textContent = 
        `${currentSurah.banglaeMeaning} - ${currentSurah.meaning}`;

    currentSurah.verses.forEach((verse, index) => {
        const verseDiv = document.createElement('div');
        verseDiv.className = 'verse';
        
        const isMemoized = memorizedVerses.some(v => 
            v.surahNumber === currentSurah.number && v.verseNumber === verse.number
        );
        
        if (isMemoized) {
            verseDiv.classList.add('memorized-verse');
        }

        verseDiv.innerHTML = `
            <div class="verse-number">Verse ${verse.number}</div>
            <div class="verse-audio-controls">
                <button class="audio-btn" onclick="playVerseAudio(${currentSurah.number}, ${verse.number}, this)">
                    🔊 Play Word by Word
                </button>
                <button class="audio-btn pause-btn hidden" onclick="pauseVerseAudio(this)">
                    ⏸ Pause
                </button>
            </div>
            <div class="verse-arabic" id="verse-${verse.number}">${verse.arabic}</div>
            <div class="word-highlight-info hidden" id="word-info-${verse.number}">
                <span>Word: <strong id="word-text-${verse.number}"></strong></span>
            </div>
            <div class="verse-bangla ${!showTranslations ? 'hidden' : ''}">
                📝 Translation: ${verse.bangla}
            </div>
            <div class="verse-actions">
                <button class="memorize-btn ${isMemoized ? 'memorized' : ''}" 
                        onclick="toggleMemorization(${currentSurah.number}, ${verse.number}, this)">
                    ${isMemoized ? '⭐ Memorized' : '📖 Mark as Memorized'}
                </button>
            </div>
        `;

        container.appendChild(verseDiv);
    });

    updateVerseCounter();
    updateNavigationButtons();
}

// Toggle memorization status
function toggleMemorization(surahNumber, verseNumber, button) {
    const index = memorizedVerses.findIndex(v => 
        v.surahNumber === surahNumber && v.verseNumber === verseNumber
    );

    if (index === -1) {
        // Add to memorized
        memorizedVerses.push({ surahNumber, verseNumber });
        button.classList.add('memorized');
        button.textContent = '⭐ Memorized';
        celebrateMemorization();
    } else {
        // Remove from memorized
        memorizedVerses.splice(index, 1);
        button.classList.remove('memorized');
        button.textContent = '📖 Mark as Memorized';
    }

    saveMemorizedVerses();
}

// Toggle translation visibility
function toggleTranslation() {
    showTranslations = !showTranslations;
    const translations = document.querySelectorAll('.verse-bangla');
    translations.forEach(t => {
        t.classList.toggle('hidden');
    });
}

// Increase text size
function increaseTextSize() {
    if (textSizeLevel < 2) {
        textSizeLevel++;
        updateTextSize();
    }
}

// Decrease text size
function decreaseTextSize() {
    if (textSizeLevel > 0) {
        textSizeLevel--;
        updateTextSize();
    }
}

// Update text size
function updateTextSize() {
    const container = document.getElementById('versesContainer');
    container.classList.remove('text-large', 'text-extra-large');
    
    if (textSizeLevel === 1) {
        container.classList.add('text-large');
    } else if (textSizeLevel === 2) {
        container.classList.add('text-extra-large');
    }
}

// Next verse
function nextVerse() {
    if (currentVerseIndex < currentSurah.verses.length - 1) {
        currentVerseIndex++;
        scrollToVerse(currentVerseIndex);
        updateVerseCounter();
        updateNavigationButtons();
    }
}

// Previous verse
function previousVerse() {
    if (currentVerseIndex > 0) {
        currentVerseIndex--;
        scrollToVerse(currentVerseIndex);
        updateVerseCounter();
        updateNavigationButtons();
    }
}

// Scroll to verse
function scrollToVerse(index) {
    const verses = document.querySelectorAll('.verse');
    if (verses[index]) {
        verses[index].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
}

// Update verse counter
function updateVerseCounter() {
    const total = currentSurah.verses.length;
    const memorized = memorizedVerses.filter(v => 
        v.surahNumber === currentSurah.number
    ).length;
    
    document.getElementById('verseCounter').textContent = 
        `Verse ${currentVerseIndex + 1} of ${total} | Memorized: ${memorized}/${total}`;
}

// Update navigation buttons
function updateNavigationButtons() {
    document.getElementById('prevBtn').disabled = currentVerseIndex === 0;
    document.getElementById('nextBtn').disabled = 
        currentVerseIndex === currentSurah.verses.length - 1;
}

// Back to Surahs
function backToSurahs() {
    document.getElementById('surahGrid').parentElement.style.display = 'block';
    document.getElementById('verseSection').style.display = 'none';
    window.scrollTo(0, 0);
}

// Celebrate memorization
function celebrateMemorization() {
    createConfetti();
    playSound('celebration');
}

// Celebrate selection
function celebrateSelection() {
    createParticles();
}

// Create confetti effect
function createConfetti() {
    const colors = ['#667eea', '#764ba2', '#f093fb', '#f5576c'];
    
    for (let i = 0; i < 30; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.left = Math.random() * window.innerWidth + 'px';
        confetti.style.top = '-10px';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = '50%';
        confetti.style.pointerEvents = 'none';
        confetti.style.zIndex = '9999';
        
        document.body.appendChild(confetti);
        
        const duration = Math.random() * 2 + 2;
        const xMovement = (Math.random() - 0.5) * 200;
        
        let y = -10;
        let x = parseInt(confetti.style.left);
        let velocityY = Math.random() * 3 + 2;
        let velocityX = (Math.random() - 0.5) * 2;
        
        const animate = () => {
            y += velocityY;
            x += velocityX;
            velocityY += 0.1; // gravity
            
            confetti.style.left = x + 'px';
            confetti.style.top = y + 'px';
            confetti.style.opacity = Math.max(0, 1 - (y / window.innerHeight));
            
            if (y < window.innerHeight) {
                requestAnimationFrame(animate);
            } else {
                confetti.remove();
            }
        };
        
        animate();
    }
}

// Create particles
function createParticles() {
    const emojis = ['🌟', '⭐', '✨', '🎉', '💫'];
    
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        particle.style.position = 'fixed';
        particle.style.left = Math.random() * window.innerWidth + 'px';
        particle.style.top = Math.random() * window.innerHeight + 'px';
        particle.style.fontSize = (Math.random() * 20 + 20) + 'px';
        particle.style.pointerEvents = 'none';
        particle.style.zIndex = '9999';
        
        document.body.appendChild(particle);
        
        let opacity = 1;
        let scale = 1;
        
        const animate = () => {
            opacity -= 0.02;
            scale += 0.05;
            
            particle.style.opacity = opacity;
            particle.style.transform = `scale(${scale})`;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                particle.remove();
            }
        };
        
        animate();
    }
}

// Play sound
function playSound(type) {
    // Create a simple beep using Web Audio API
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    if (type === 'celebration') {
        oscillator.frequency.value = 800;
        gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 0.2);
    }
}

// Play verse audio word by word
async function playVerseAudio(surahNumber, verseNumber, button) {
    if (isPlayingAudio && currentAudioVerseIndex === verseNumber) {
        pauseVerseAudio(button);
        return;
    }

    isPlayingAudio = true;
    currentAudioVerseIndex = verseNumber;
    
    const verse = currentSurah.verses.find(v => v.number === verseNumber);
    if (!verse) return;

    // Update button states
    button.classList.add('hidden');
    button.parentElement.querySelector('.pause-btn').classList.remove('hidden');
    
    // Show word info
    const wordInfoDiv = document.getElementById(`word-info-${verseNumber}`);
    const wordTextSpan = document.getElementById(`word-text-${verseNumber}`);
    if (wordInfoDiv) {
        wordInfoDiv.classList.remove('hidden');
    }

    // Split verse into words
    const words = verse.arabic.split(/\s+/);
    const verseDiv = document.getElementById(`verse-${verseNumber}`);

    try {
        for (let i = 0; i < words.length; i++) {
            if (!isPlayingAudio) break;

            // Highlight current word
            highlightWord(verseDiv, words, i);
            
            if (wordTextSpan) {
                wordTextSpan.textContent = words[i];
            }

            // Play audio for this word using Web Speech API
            await playWordAudio(words[i]);

            // Small delay between words
            await new Promise(resolve => setTimeout(resolve, 300));
        }

        // Reset after playing all words
        completeVersePlayback(button, wordInfoDiv);
    } catch (error) {
        console.error('Audio playback error:', error);
        completeVersePlayback(button, wordInfoDiv);
    }
}

// Highlight word in verse
function highlightWord(verseDiv, words, wordIndex) {
    // Clear previous highlights
    verseDiv.querySelectorAll('.word-highlight').forEach(el => {
        el.classList.remove('word-highlight');
    });

    // Create highlighted text
    let html = '';
    words.forEach((word, index) => {
        if (index === wordIndex) {
            html += `<span class="word-highlight">${word}</span> `;
        } else {
            html += `<span>${word}</span> `;
        }
    });
    
    verseDiv.innerHTML = html;
}

// Play word audio using Web Speech API
function playWordAudio(word) {
    return new Promise((resolve) => {
        if (!('speechSynthesis' in window)) {
            // Fallback: just play a beep
            playSound('word');
            setTimeout(resolve, 200);
            return;
        }

        const utterance = new SpeechSynthesisUtterance(word);
        utterance.lang = 'ar-SA';
        utterance.rate = 0.8;
        utterance.pitch = 1;
        utterance.volume = 1;

        utterance.onend = () => {
            resolve();
        };

        utterance.onerror = () => {
            resolve();
        };

        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
    });
}

// Pause verse audio
function pauseVerseAudio(button) {
    isPlayingAudio = false;
    window.speechSynthesis.cancel();
    
    const pauseBtn = button.classList.contains('pause-btn') ? button : 
                     button.parentElement.querySelector('.pause-btn');
    const playBtn = button.classList.contains('pause-btn') ? 
                    button.parentElement.querySelector('.audio-btn:not(.pause-btn)') : button;
    
    if (pauseBtn) pauseBtn.classList.add('hidden');
    if (playBtn) playBtn.classList.remove('hidden');
}

// Complete verse playback
function completeVersePlayback(button, wordInfoDiv) {
    isPlayingAudio = false;
    
    if (button.classList.contains('pause-btn')) {
        button.classList.add('hidden');
        button.parentElement.querySelector('.audio-btn:not(.pause-btn)').classList.remove('hidden');
    } else {
        const pauseBtn = button.parentElement.querySelector('.pause-btn');
        if (pauseBtn) pauseBtn.classList.add('hidden');
        button.classList.remove('hidden');
    }
    
    if (wordInfoDiv) {
        wordInfoDiv.classList.add('hidden');
    }
    
    // Remove highlights
    document.querySelectorAll('.word-highlight').forEach(el => {
        el.classList.remove('word-highlight');
    });
}

// Initialize app when page loads
window.addEventListener('load', initApp);
