/**
 * Quran Data Loader Module
 * Provides easy access to parsed Quran data (Arabic + Bengali)
 */

class QuranDataLoader {
  constructor() {
    this.data = null;
    this.index = null;
    this.loaded = false;
  }

  /**
   * Load all data from JSON file
   */
  async loadData() {
    if (this.loaded) return this.data;

    try {
      const response = await fetch('./Data/quran-data.json');
      this.data = await response.json();
      this.loaded = true;
      console.log('✓ Quran data loaded');
      return this.data;
    } catch (error) {
      console.error('Error loading Quran data:', error);
      return null;
    }
  }

  /**
   * Load searchable index
   */
  async loadIndex() {
    if (this.index) return this.index;

    try {
      const response = await fetch('./Data/quran-index.json');
      this.index = await response.json();
      console.log('✓ Quran index loaded');
      return this.index;
    } catch (error) {
      console.error('Error loading Quran index:', error);
      return null;
    }
  }

  /**
   * Get a specific verse by Surah and Ayah
   * @param {number} surah - Surah number (1-114)
   * @param {number} ayah - Ayah number
   * @returns {Object} Verse object with arabic, bengali, surah, ayah
   */
  getVerse(surah, ayah) {
    if (!this.data) return null;

    const surahData = this.data[surah];
    if (!surahData) return null;

    return surahData.find(verse => verse.ayah === ayah) || null;
  }

  /**
   * Get all verses of a specific Surah
   * @param {number} surah - Surah number
   * @returns {Array} Array of verse objects
   */
  getSurah(surah) {
    if (!this.data) return [];
    return this.data[surah] || [];
  }

  /**
   * Get verse range
   * @param {number} surah - Surah number
   * @param {number} startAyah - Starting ayah
   * @param {number} endAyah - Ending ayah
   * @returns {Array} Array of verses in range
   */
  getVerseRange(surah, startAyah, endAyah) {
    const surahData = this.getSurah(surah);
    return surahData.filter(v => v.ayah >= startAyah && v.ayah <= endAyah);
  }

  /**
   * Search verses by text
   * @param {string} query - Search query
   * @param {string} language - 'arabic' or 'bengali'
   * @returns {Array} Matching verses
   */
  search(query, language = 'bengali') {
    if (!this.data) return [];

    const results = [];
    const lowerQuery = query.toLowerCase();
    const searchKey = language === 'arabic' ? 'arabic' : 'bengali';

    Object.values(this.data).forEach(surahs => {
      surahs.forEach(verse => {
        const text = verse[searchKey] || '';
        if (text.toLowerCase().includes(lowerQuery)) {
          results.push({
            ...verse,
            matchKey: searchKey
          });
        }
      });
    });

    return results;
  }

  /**
   * Get all Surahs with metadata
   * @returns {Object} Object with surah numbers as keys, arrays of verses as values
   */
  getAllSurahs() {
    return this.data;
  }

  /**
   * Get statistics about the data
   * @returns {Object} Statistics object
   */
  getStats() {
    if (!this.data) return null;

    let totalVerses = 0;
    const surahs = Object.keys(this.data).length;

    Object.values(this.data).forEach(surahVerses => {
      totalVerses += surahVerses.length;
    });

    return {
      totalSurahs: surahs,
      totalVerses: totalVerses,
      dataLoaded: this.loaded
    };
  }

  /**
   * Get verses with both translations
   * @param {number} surah - Surah number
   * @param {number} ayah - Ayah number
   * @returns {Object} Verse with arabic and bengali
   */
  getFullVerse(surah, ayah) {
    const verse = this.getVerse(surah, ayah);
    if (!verse) return null;

    return {
      id: `${surah}:${ayah}`,
      surah: verse.surah,
      ayah: verse.ayah,
      arabic: verse.arabic,
      bengali: verse.bengali || verse.translation,
      english: verse.english || null
    };
  }

  /**
   * Format verse for display
   * @param {number} surah - Surah number
   * @param {number} ayah - Ayah number
   * @returns {string} Formatted verse display
   */
  formatVerse(surah, ayah) {
    const verse = this.getVerse(surah, ayah);
    if (!verse) return null;

    return {
      reference: `${surah}:${ayah}`,
      arabic: verse.arabic,
      bengali: verse.bengali || verse.translation,
      html: `<div class="verse">
        <p class="verse-ref">${surah}:${ayah}</p>
        <p class="verse-arabic">${verse.arabic}</p>
        <p class="verse-bengali">${verse.bengali || verse.translation}</p>
      </div>`
    };
  }

  /**
   * Get next verse
   */
  getNextVerse(surah, ayah) {
    const surahData = this.getSurah(surah);
    const currentIndex = surahData.findIndex(v => v.ayah === ayah);

    if (currentIndex === -1 || currentIndex === surahData.length - 1) {
      // Move to next Surah
      if (surah < 114) {
        const nextSurah = this.getSurah(surah + 1);
        return nextSurah.length > 0 ? nextSurah[0] : null;
      }
      return null;
    }

    return surahData[currentIndex + 1];
  }

  /**
   * Get previous verse
   */
  getPreviousVerse(surah, ayah) {
    const surahData = this.getSurah(surah);
    const currentIndex = surahData.findIndex(v => v.ayah === ayah);

    if (currentIndex === -1 || currentIndex === 0) {
      // Move to previous Surah
      if (surah > 1) {
        const prevSurah = this.getSurah(surah - 1);
        return prevSurah.length > 0 ? prevSurah[prevSurah.length - 1] : null;
      }
      return null;
    }

    return surahData[currentIndex - 1];
  }

  /**
   * Random verse
   */
  getRandomVerse() {
    if (!this.data) return null;

    const surahKeys = Object.keys(this.data);
    const randomSurah = parseInt(surahKeys[Math.floor(Math.random() * surahKeys.length)]);
    const surahData = this.getSurah(randomSurah);
    
    if (surahData.length === 0) return null;
    
    const randomVerse = surahData[Math.floor(Math.random() * surahData.length)];
    return randomVerse;
  }
}

// Create singleton instance
const quranLoader = new QuranDataLoader();

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = quranLoader;
}
