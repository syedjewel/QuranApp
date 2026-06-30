const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const buildDir = path.join(rootDir, 'build');
const wwwDir = buildDir;

const webFiles = [
  'index.html',
  'styles-enhanced.css',
  'app-enhanced.js',
  'auto-slide.js',
  'kids-reader.js',
  'quiz-manager.js',
  'quran-loader.js',
  'quran-integration.js',
  'direct-data-loader.js',
  'dataset-manager.js',
  'storage-manager.js',
  'surah-names-bangla.js',
  'avatar-girl.svg'
];

const webDirs = [
  'Data'
];

function copyFile(srcPath, destPath) {
  const destDir = path.dirname(destPath);
  if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
  }
  fs.copyFileSync(srcPath, destPath);
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  for (const item of fs.readdirSync(src, { withFileTypes: true })) {
    if (item.name.startsWith('.')) continue;
    const srcPath = path.join(src, item.name);
    const destPath = path.join(dest, item.name);

    if (item.isDirectory()) {
      copyDir(srcPath, destPath);
    } else if (item.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function cleanDir(dir) {
  if (!fs.existsSync(dir)) return;
  fs.rmSync(dir, { recursive: true, force: true });
}

(function main() {
  console.log('Preparing build folder...');
  if (fs.existsSync(wwwDir)) {
    cleanDir(wwwDir);
  }

  fs.mkdirSync(wwwDir, { recursive: true });

  for (const fileName of webFiles) {
    const srcPath = path.join(rootDir, fileName);
    const destPath = path.join(wwwDir, fileName);
    if (fs.existsSync(srcPath)) {
      copyFile(srcPath, destPath);
    } else {
      console.warn(`Skipping missing file: ${fileName}`);
    }
  }

  for (const dirName of webDirs) {
    const srcDir = path.join(rootDir, dirName);
    const destDir = path.join(wwwDir, dirName);
    if (fs.existsSync(srcDir)) {
      copyDir(srcDir, destDir);
    } else {
      console.warn(`Skipping missing directory: ${dirName}`);
    }
  }

  console.log('Web files copied to www folder.');
})();
