# Quran Data Setup & Usage Guide

## Overview
Your Quran data has been organized from raw text files into multiple structured formats:

### Generated Files in `/Data`
- **quran-data.json** - Main data file, organized by Surah
- **quran-data.csv** - Spreadsheet-compatible format
- **quran-data.jsonl** - Line-delimited JSON (one verse per line)
- **quran-index.json** - Searchable index with tokenized words

## Data Structure

### JSON Format (quran-data.json)
```json
{
  "1": [
    {
      "surah": 1,
      "ayah": 1,
      "arabic": "بِسْمِ اللَّهِ الرَّحْمَـٰنِ الرَّحِيمِ",
      "bengali": "শুরু করছি আল্লাহর নামে যিনি পরম করুণাময়, অতি দয়ালু।",
      "translation": "শুরু করছি আল্লাহর নামে যিনি পরম করুণাময়, অতি দয়ালু।"
    }
  ],
  "2": [...]
}
```

### Statistics
- **114 Surahs** (Chapters)
- **6,236 Verses** (Ayahs)
- **2 Languages**: Arabic (original) + Bengali (translation)

## Using the Data Loader

### 1. Import and Initialize
```javascript
// In HTML
<script src="quran-loader.js"></script>

// In Node.js
const quranLoader = require('./quran-loader.js');
```

### 2. Load Data
```javascript
// Load all data
await quranLoader.loadData();

// Check if loaded
console.log(quranLoader.getStats());
// Output: { totalSurahs: 114, totalVerses: 6236, dataLoaded: true }
```

### 3. Get Verses

#### Get Single Verse
```javascript
// Get verse 1:1
const verse = quranLoader.getVerse(1, 1);
console.log(verse.arabic);   // Arabic text
console.log(verse.bengali);  // Bengali translation
```

#### Get Entire Surah
```javascript
// Get Surah 2 (Al-Baqarah)
const surah = quranLoader.getSurah(2);
console.log(`Surah 2 has ${surah.length} verses`);
```

#### Get Verse Range
```javascript
// Get verses 2:1 to 2:10
const verses = quranLoader.getVerseRange(2, 1, 10);
verses.forEach(v => {
  console.log(`${v.surah}:${v.ayah}`);
});
```

### 4. Search

#### Search Bengali Text
```javascript
// Search for a word in Bengali
const results = quranLoader.search('আল্লাহ', 'bengali');
console.log(`Found ${results.length} verses containing "আল্লাহ"`);

results.forEach(verse => {
  console.log(`${verse.surah}:${verse.ayah} - ${verse.bengali}`);
});
```

#### Search Arabic Text
```javascript
// Search for Arabic text
const results = quranLoader.search('الله', 'arabic');
```

### 5. Navigation

#### Get Next/Previous Verse
```javascript
const current = quranLoader.getVerse(1, 7);
const next = quranLoader.getNextVerse(1, 7);
const prev = quranLoader.getPreviousVerse(1, 7);
```

#### Random Verse
```javascript
const random = quranLoader.getRandomVerse();
console.log(`${random.surah}:${random.ayah}`);
```

### 6. Formatting

#### Formatted Verse
```javascript
const formatted = quranLoader.formatVerse(1, 1);
console.log(formatted.reference);  // "1:1"
console.log(formatted.html);       // HTML-formatted verse
```

#### Full Verse Object
```javascript
const full = quranLoader.getFullVerse(1, 1);
// {
//   id: "1:1",
//   surah: 1,
//   ayah: 1,
//   arabic: "...",
//   bengali: "...",
//   english: null
// }
```

## Integration Examples

### Example 1: Display Verse in HTML
```html
<div id="verse-container"></div>

<script>
async function displayVerse(surah, ayah) {
  await quranLoader.loadData();
  const verse = quranLoader.getFullVerse(surah, ayah);
  
  if (verse) {
    document.getElementById('verse-container').innerHTML = `
      <div class="verse">
        <h3>${verse.surah}:${verse.ayah}</h3>
        <p class="arabic">${verse.arabic}</p>
        <p class="bengali">${verse.bengali}</p>
      </div>
    `;
  }
}

displayVerse(1, 1);
</script>
```

### Example 2: Search Implementation
```javascript
async function searchVerses(query) {
  await quranLoader.loadData();
  const results = quranLoader.search(query, 'bengali');
  
  return results.map(v => ({
    id: `${v.surah}:${v.ayah}`,
    text: v.bengali,
    arabic: v.arabic
  }));
}
```

### Example 3: Surah Selection
```javascript
async function getSurahList() {
  await quranLoader.loadData();
  const surahs = quranLoader.getAllSurahs();
  
  return Object.keys(surahs).map(surah => ({
    number: parseInt(surah),
    verseCount: surahs[surah].length
  }));
}
```

## Available Methods

| Method | Parameters | Returns | Description |
|--------|-----------|---------|-------------|
| `loadData()` | - | Promise | Load all data from JSON |
| `getVerse(surah, ayah)` | surah, ayah | Object | Get single verse |
| `getSurah(surah)` | surah | Array | Get all verses in Surah |
| `getVerseRange(surah, start, end)` | surah, startAyah, endAyah | Array | Get verse range |
| `search(query, language)` | query, 'arabic'/'bengali' | Array | Search verses |
| `getNextVerse(surah, ayah)` | surah, ayah | Object | Get next verse |
| `getPreviousVerse(surah, ayah)` | surah, ayah | Object | Get previous verse |
| `getRandomVerse()` | - | Object | Get random verse |
| `formatVerse(surah, ayah)` | surah, ayah | Object | Get formatted verse |
| `getFullVerse(surah, ayah)` | surah, ayah | Object | Get full verse data |
| `getStats()` | - | Object | Get data statistics |
| `getAllSurahs()` | - | Object | Get all data |

## Parsing Script

To regenerate data files from raw text files, use:
```bash
node data-parser.js
```

This will create/update all data files in the `/Data` directory.

## Tips & Best Practices

1. **Always load data before accessing**: Use `await quranLoader.loadData()` first
2. **Cache results**: Store frequently accessed data in variables
3. **Use getSurah() for bulk operations**: More efficient than multiple getVerse() calls
4. **Batch searches**: Group search operations together
5. **Handle null values**: Check for null returns before using results

## File Sizes
- **quran-data.json**: ~800 KB (structured data)
- **quran-data.csv**: ~700 KB (spreadsheet format)
- **quran-data.jsonl**: ~700 KB (line-delimited)
- **quran-index.json**: ~900 KB (with tokenization)

## Notes
- All data is properly encoded in UTF-8
- Arabic text is in Unicode (U+0600 to U+06FF)
- Bengali text is in Unicode (U+0980 to U+09FF)
- Ayah numbering follows standard Islamic convention (1-based)
- Surah numbers are 1-114 (as in standard Quran ordering)
