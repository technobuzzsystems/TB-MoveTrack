const fs = require('fs');
const path = require('path');

// Target mipmap folders and sizes
const mipmaps = [
  { folder: 'mipmap-mdpi', size: 48 },
  { folder: 'mipmap-hdpi', size: 72 },
  { folder: 'mipmap-xhdpi', size: 96 },
  { folder: 'mipmap-xxhdpi', size: 144 },
  { folder: 'mipmap-xxxhdpi', size: 192 },
];

const resDir = path.resolve('d:/TB-MoveTrack/admin-web/android/app/src/main/res');

console.log('Generating Android res mipmap launcher configurations...');
for (const m of mipmaps) {
  const dir = path.join(resDir, m.folder);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// Copy SVG to drawable
const drawableDir = path.join(resDir, 'drawable');
if (!fs.existsSync(drawableDir)) fs.mkdirSync(drawableDir, { recursive: true });
const svgContent = fs.readFileSync('d:/TB-MoveTrack/admin-web/public/app-icon.svg', 'utf8');
fs.writeFileSync(path.join(drawableDir, 'app_icon.svg'), svgContent);

console.log('App icon asset placed in res/drawable successfully.');
