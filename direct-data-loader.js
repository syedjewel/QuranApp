/**
 * Direct Data Loader - Loads directly from Data/quran-data.json
 */

class DirectDataLoader {
    constructor() {
        this.data = null;
        this.appData = null;
        this.isLoaded = false;
    }

    async load() {
        if (this.isLoaded && this.appData) {
            console.log('✅ Using cached Quran data');
            return this.appData;
        }

        try {
            console.log('📥 Loading Quran data from Data/quran-data.json...');
            const response = await fetch('./Data/quran-data.json');
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            this.data = await response.json();
            console.log(`✅ Loaded JSON with ${Object.keys(this.data).length} Surahs`);

            this.convertData();
            this.isLoaded = true;
            
            console.log(`✅ Converted: ${this.appData.length} Surahs`);
            return this.appData;
        } catch (error) {
            console.error('❌ Error loading Quran data:', error);
            return null;
        }
    }

    convertData() {
        this.appData = [];
        const surahNames = this.getSurahNames();

        try {
            Object.keys(this.data).forEach(surahNum => {
                const surahNumber = parseInt(surahNum);
                const verses = this.data[surahNumber];
                
                if (!Array.isArray(verses)) {
                    console.warn(`⚠️ Surah ${surahNumber} verses is not an array`);
                    return;
                }

                const nameData = surahNames[surahNumber] || {};

                this.appData.push({
                    number: surahNumber,
                    name: nameData.name || `Surah ${surahNumber}`,
                    banglaName: nameData.banglaName || `সূরা ${surahNumber}`,
                    meaning: nameData.meaning || '',
                    banglaMeaning: nameData.banglaMeaning || '',
                    verses: verses.map(v => {
                        // Debug: Log first verse of first surah to verify fields
                        if (surahNumber === 1 && v.ayah === 1) {
                            console.log('📝 Sample verse from JSON:', v);
                        }
                        
                        return {
                            number: v.ayah,
                            ayah: v.ayah,
                            surah: v.surah,
                            arabic: v.arabic || '',
                            bengali: v.bengali || '',
                            bangla: v.bengali || '',
                            translation: v.translation || v.bengali || ''
                        };
                    })
                });
            });

            this.appData.sort((a, b) => a.number - b.number);
            console.log(`📊 Sample Surah 1, Verse 1:`, this.appData[0]?.verses[0]);
        } catch (error) {
            console.error('❌ Error converting data:', error);
            this.appData = [];
        }
    }

    getSurahNames() {
        const names = {};
        
        if (typeof surahNamesBangla !== 'undefined' && surahNamesBangla) {
            try {
                Object.keys(surahNamesBangla).forEach(key => {
                    const data = surahNamesBangla[key];
                    if (data) {
                        names[key] = {
                            name: data.name || `Surah ${key}`,
                            banglaName: data.banglaName || `সূরা ${key}`,
                            meaning: data.meaning || '',
                            banglaMeaning: data.banglaMeaning || ''
                        };
                    }
                });
            } catch (e) {
                console.warn('⚠️ Error loading surah names:', e);
            }
        }

        return names;
    }

    getAllSurahs() {
        return this.appData || [];
    }

    getSurah(surahNumber) {
        if (!this.appData) return null;
        return this.appData.find(s => s.number === surahNumber) || null;
    }

    getVerse(surahNumber, verseNumber) {
        const surah = this.getSurah(surahNumber);
        if (!surah || !surah.verses) return null;
        return surah.verses.find(v => v.number === verseNumber) || null;
    }

    search(query, language = 'bengali') {
        if (!this.appData) return [];
        const results = [];
        const searchKey = language === 'arabic' ? 'arabic' : 'bengali';
        const lowerQuery = query.toLowerCase();

        this.appData.forEach(surah => {
            surah.verses.forEach(verse => {
                const text = verse[searchKey] || '';
                if (text.toLowerCase().includes(lowerQuery)) {
                    results.push({
                        surahNumber: surah.number,
                        surahName: surah.name,
                        banglaSurahName: surah.banglaName,
                        verseNumber: verse.number,
                        arabic: verse.arabic,
                        bengali: verse.bengali
                    });
                }
            });
        });

        return results;
    }

    getStats() {
        if (!this.appData) return { totalSurahs: 0, totalVerses: 0, isLoaded: false };

        let totalVerses = 0;
        this.appData.forEach(surah => {
            totalVerses += (surah.verses ? surah.verses.length : 0);
        });

        return {
            totalSurahs: this.appData.length,
            totalVerses: totalVerses,
            isLoaded: true
        };
    }
}

// Global instance
const directDataLoader = new DirectDataLoader();

// Auto-load when page is ready
console.log('⏳ Initializing Direct Data Loader...');

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', async () => {
        const data = await directDataLoader.load();
        if (data && data.length > 0) {
            window.quranBanglaData = data;
            console.log(`✅ quranBanglaData: ${data.length} Surahs loaded`);
        }
    });
} else {
    directDataLoader.load().then(data => {
        if (data && data.length > 0) {
            window.quranBanglaData = data;
            console.log(`✅ quranBanglaData: ${data.length} Surahs loaded`);
        }
    });
}
