/**
 * Quran Data Integration Module
 * Bridges quran-loader.js with the app's data structure
 * Provides backward compatibility with existing app code
 */

class QuranIntegration {
  constructor() {
    this.loader = null;
    this.appData = null;
    this.isInitialized = false;
  }

  /**
   * Initialize the loader and load all data
   */
  async init() {
    try {
      console.log('🔌 Initializing Quran Data Integration...');
      
      // Access the global quranLoader from quran-loader.js
      if (typeof quranLoader === 'undefined') {
        throw new Error('quran-loader.js not loaded');
      }

      this.loader = quranLoader;
      
      // Load data
      console.log('📥 Loading Quran data from local files...');
      await this.loader.loadData();
      
      // Convert to app format
      this.appData = this.convertToAppFormat();
      
      this.isInitialized = true;
      console.log('✅ Quran data loaded successfully!');
      console.log(`   📊 ${this.appData.length} Surahs | ${this.getTotalVerses()} Verses`);
      
      return this.appData;
    } catch (error) {
      console.error('❌ Error initializing Quran data:', error.message);
      return null;
    }
  }

  /**
   * Convert loader format to app format
   * Transforms from: { surah: [{ ayah, arabic, bengali }] }
   * To: [{ number, name, verses: [{ number, arabic, bangla }] }]
   */
  convertToAppFormat() {
    const appData = [];
    const loaderData = this.loader.data;
    const surahNames = this.getSurahNames();

    Object.keys(loaderData).forEach(surahNum => {
      const surah = parseInt(surahNum);
      const verses = loaderData[surah];
      const surahName = surahNames[surah];

      appData.push({
        number: surah,
        name: surahName.englishName || `Surah ${surah}`,
        banglaName: surahName.bangladeshiName || `সূরা ${surah}`,
        meaning: surahName.englishNameTranslation || '',
        banglaMeaning: surahName.banglaTranslation || '',
        verseCount: verses.length,
        verses: verses.map(v => ({
          number: v.ayah,
          arabic: v.arabic,
          bengali: v.bengali || v.translation || '',
          bangla: v.bengali || v.translation || '',
          translation: v.translation || v.bengali || ''
        }))
      });
    });

    return appData;
  }

  /**
   * Get total verse count
   */
  getTotalVerses() {
    return this.appData.reduce((sum, surah) => sum + surah.verseCount, 0);
  }

  /**
   * Get a specific verse
   */
  getVerse(surah, ayah) {
    const surahData = this.appData.find(s => s.number === surah);
    if (!surahData) return null;
    return surahData.verses.find(v => v.number === ayah) || null;
  }

  /**
   * Get entire Surah
   */
  getSurah(surah) {
    return this.appData.find(s => s.number === surah) || null;
  }

  /**
   * Get all Surahs (for app compatibility)
   */
  getAllSurahs() {
    return this.appData;
  }

  /**
   * Search verses
   */
  search(query, language = 'bengali') {
    if (!this.isInitialized) return [];

    const results = [];
    const searchKey = language === 'arabic' ? 'arabic' : 'bangla';
    const lowerQuery = query.toLowerCase();

    this.appData.forEach(surah => {
      surah.verses.forEach(verse => {
        if (verse[searchKey].toLowerCase().includes(lowerQuery)) {
          results.push({
            surah: surah.number,
            surahName: surah.name,
            ...verse
          });
        }
      });
    });

    return results;
  }

  /**
   * Get Surah names with translations
   * Uses the global surahNamesBangla from surah-names-bangla.js
   */
  getSurahNames() {
    // Try to use the global surahNamesBangla from surah-names-bangla.js
    if (typeof surahNamesBangla !== 'undefined') {
      const surahNames = {};
      
      // Convert from surah-names-bangla.js format to our format
      Object.keys(surahNamesBangla).forEach(key => {
        const data = surahNamesBangla[key];
        surahNames[key] = {
          englishName: data.name || `Surah ${key}`,
          bangladeshiName: data.banglaName || `সূরা ${key}`,
          englishNameTranslation: data.meaning || `Chapter ${key}`,
          banglaTranslation: data.banglaMeaning || `অধ্যায় ${key}`
        };
      });
      
      return surahNames;
    }

    // Fallback to defaults if surahNamesBangla is not available
    const surahNames = {};
    for (let i = 1; i <= 114; i++) {
      surahNames[i] = {
        englishName: `Surah ${i}`,
        bangladeshiName: `সূরা ${i}`,
        englishNameTranslation: `Chapter ${i}`,
        banglaTranslation: `অধ্যায় ${i}`
      };
    }

    return surahNames;
  }

  /**
   * Get app data for compatibility
   */
  getAppData() {
    return this.appData;
  }

  /**
   * Check if data is loaded
   */
  isLoaded() {
    return this.isInitialized;
  }
}

// Create global instance
const quranIntegration = new QuranIntegration();

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = quranIntegration;
}
