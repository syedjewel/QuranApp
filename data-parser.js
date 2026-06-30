const fs = require('fs');
const path = require('path');

/**
 * Parse and organize Quran data from text files
 * Combines Arabic verses with Bengali translations
 */

class QuranDataParser {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.quranData = new Map(); // Key: "surah|ayah", Value: {surah, ayah, arabic, bengali}
  }

  /**
   * Read and parse a data file
   */
  parseFile(filePath) {
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const lines = content.trim().split('\n');
      const data = {};

      lines.forEach(line => {
        const [surah, ayah, text] = line.split('|');
        if (surah && ayah && text) {
          const key = `${surah}|${ayah}`;
          data[key] = { surah: parseInt(surah), ayah: parseInt(ayah), text };
        }
      });

      return data;
    } catch (error) {
      console.error(`Error parsing file ${filePath}:`, error.message);
      return {};
    }
  }

  /**
   * Combine Arabic and Bengali data
   */
  combineData() {
    const quranPath = path.join(this.dataDir, 'quran.txt');
    const bengaliPath = path.join(this.dataDir, 'bengali.txt');

    console.log('Parsing Arabic verses...');
    const arabicData = this.parseFile(quranPath);
    console.log(`✓ Loaded ${Object.keys(arabicData).length} Arabic verses`);

    console.log('Parsing Bengali translations...');
    const bengaliData = this.parseFile(bengaliPath);
    console.log(`✓ Loaded ${Object.keys(bengaliData).length} Bengali translations`);

    // Combine data
    const combined = {};
    
    Object.entries(arabicData).forEach(([key, arabicVerse]) => {
      const bengaliVerse = bengaliData[key];
      
      if (!combined[arabicVerse.surah]) {
        combined[arabicVerse.surah] = [];
      }

      combined[arabicVerse.surah].push({
        surah: arabicVerse.surah,
        ayah: arabicVerse.ayah,
        arabic: arabicVerse.text,
        bengali: bengaliVerse ? bengaliVerse.text : null,
        translation: bengaliVerse ? bengaliVerse.text : null
      });
    });

    // Sort by ayah number
    Object.keys(combined).forEach(surah => {
      combined[surah].sort((a, b) => a.ayah - b.ayah);
    });

    return combined;
  }

  /**
   * Export as JSON
   */
  exportJSON(outputPath) {
    try {
      const data = this.combineData();
      const totalVerses = Object.values(data).reduce((sum, surahs) => sum + surahs.length, 0);
      
      fs.writeFileSync(outputPath, JSON.stringify(data, null, 2), 'utf8');
      console.log(`✓ JSON exported: ${outputPath}`);
      console.log(`  Total Surahs: ${Object.keys(data).length}`);
      console.log(`  Total Verses: ${totalVerses}`);
      
      return data;
    } catch (error) {
      console.error(`Error exporting JSON: ${error.message}`);
      return null;
    }
  }

  /**
   * Export as JSONL (JSON Lines) format - one verse per line
   */
  exportJSONL(outputPath) {
    try {
      const data = this.combineData();
      let lineCount = 0;

      const stream = fs.createWriteStream(outputPath, 'utf8');
      
      Object.values(data).forEach(surahs => {
        surahs.forEach(verse => {
          stream.write(JSON.stringify(verse) + '\n');
          lineCount++;
        });
      });

      stream.end();

      return new Promise((resolve, reject) => {
        stream.on('finish', () => {
          console.log(`✓ JSONL exported: ${outputPath}`);
          console.log(`  Total verses: ${lineCount}`);
          resolve(lineCount);
        });
        stream.on('error', reject);
      });
    } catch (error) {
      console.error(`Error exporting JSONL: ${error.message}`);
      return Promise.reject(error);
    }
  }

  /**
   * Export as CSV
   */
  exportCSV(outputPath) {
    try {
      const data = this.combineData();
      let csv = 'Surah,Ayah,Arabic,Bengali\n';
      let lineCount = 0;

      Object.values(data).forEach(surahs => {
        surahs.forEach(verse => {
          // Escape quotes and wrap fields with commas
          const arabic = `"${verse.arabic.replace(/"/g, '""')}"`;
          const bengali = `"${(verse.bengali || '').replace(/"/g, '""')}"`;
          csv += `${verse.surah},${verse.ayah},${arabic},${bengali}\n`;
          lineCount++;
        });
      });

      fs.writeFileSync(outputPath, csv, 'utf8');
      console.log(`✓ CSV exported: ${outputPath}`);
      console.log(`  Total verses: ${lineCount}`);
      
      return lineCount;
    } catch (error) {
      console.error(`Error exporting CSV: ${error.message}`);
      return null;
    }
  }

  /**
   * Create a searchable index
   */
  createIndex(outputPath) {
    try {
      const data = this.combineData();
      const index = {
        metadata: {
          timestamp: new Date().toISOString(),
          totalSurahs: Object.keys(data).length,
          totalVerses: Object.values(data).reduce((sum, surahs) => sum + surahs.length, 0)
        },
        verses: []
      };

      Object.values(data).forEach(surahs => {
        surahs.forEach(verse => {
          index.verses.push({
            id: `${verse.surah}:${verse.ayah}`,
            surah: verse.surah,
            ayah: verse.ayah,
            arabic: verse.arabic,
            bengali: verse.bengali,
            arabicTokens: verse.arabic.split(/\s+/),
            bengaliTokens: (verse.bengali || '').split(/\s+/)
          });
        });
      });

      fs.writeFileSync(outputPath, JSON.stringify(index, null, 2), 'utf8');
      console.log(`✓ Index created: ${outputPath}`);
      console.log(`  Indexed verses: ${index.verses.length}`);
      
      return index;
    } catch (error) {
      console.error(`Error creating index: ${error.message}`);
      return null;
    }
  }
}

// Main execution
if (require.main === module) {
  const dataDir = path.join(__dirname, 'Data');
  const parser = new QuranDataParser(dataDir);

  console.log('\n=== Quran Data Parser ===\n');
  console.log(`Data directory: ${dataDir}\n`);

  // Export in multiple formats
  parser.exportJSON(path.join(dataDir, 'quran-data.json'));
  parser.exportCSV(path.join(dataDir, 'quran-data.csv'));
  parser.createIndex(path.join(dataDir, 'quran-index.json'));
  
  parser.exportJSONL(path.join(dataDir, 'quran-data.jsonl')).then(() => {
    console.log('\n✓ All exports completed successfully!\n');
  }).catch(err => {
    console.error('Export error:', err);
  });
}

module.exports = QuranDataParser;
