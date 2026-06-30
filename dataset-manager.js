// Dataset Manager - Switch between different Quran datasets

class DatasetManager {
  constructor() {
    this.datasets = {
      'indopak': {
        name: 'IndoPak Dataset',
        dataVariable: 'quranIndoPakData',
        description: 'Complete Quran with Bangla translation'
      },
      'complete': {
        name: 'Complete Dataset',
        dataVariable: 'quranBanglaData',
        description: 'Original complete Quran dataset'
      }
    };
    
    this.currentDataset = this.getStoredDataset() || 'indopak';
    console.log(`📊 Dataset Manager initialized - Current: ${this.currentDataset}`);
  }

  // Get stored dataset preference from localStorage
  getStoredDataset() {
    return localStorage.getItem('quranDataset');
  }

  // Switch to different dataset
  switchDataset(datasetKey) {
    if (!this.datasets[datasetKey]) {
      console.error(`❌ Dataset not found: ${datasetKey}`);
      return false;
    }

    this.currentDataset = datasetKey;
    localStorage.setItem('quranDataset', datasetKey);
    
    const dataset = this.datasets[datasetKey];
    console.log(`✅ Switched to dataset: ${dataset.name}`);
    
    // Dispatch event for app to reload
    window.dispatchEvent(new CustomEvent('datasetChanged', { 
      detail: { dataset: datasetKey, info: dataset } 
    }));
    
    return true;
  }

  // Get current dataset data
  getCurrentData() {
    const dataset = this.datasets[this.currentDataset];
    if (typeof window[dataset.dataVariable] !== 'undefined') {
      return window[dataset.dataVariable];
    } else {
      console.warn(`⚠️ Dataset variable not found: ${dataset.dataVariable}`);
      return null;
    }
  }

  // Get all available datasets
  getAvailableDatasets() {
    return Object.entries(this.datasets).map(([key, value]) => ({
      key,
      ...value
    }));
  }

  // Get current dataset info
  getCurrentDatasetInfo() {
    return {
      key: this.currentDataset,
      ...this.datasets[this.currentDataset]
    };
  }



  // Get dataset statistics
  getDatasetStats() {
    const data = this.getCurrentData();
    if (!data) return null;

    return {
      name: this.datasets[this.currentDataset].name,
      totalSurahs: data.length,
      totalVerses: data.reduce((sum, surah) => sum + (surah.verseCount || 0), 0),
      dataset: this.currentDataset
    };
  }
}

// Initialize global dataset manager
const datasetManager = new DatasetManager();

console.log('✅ Dataset Manager loaded');
