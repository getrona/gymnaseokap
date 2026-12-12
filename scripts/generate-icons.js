/**
 * Generate placeholder favicon and app icons with proper dimensions
 * Run with: node scripts/generate-icons.js
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// Create a simple SVG icon with gym initials "GCM"
const svgIcon = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <!-- Background -->
  <rect width="512" height="512" fill="#0A0F1C"/>
  
  <!-- Gold border -->
  <rect x="20" y="20" width="472" height="472" fill="none" stroke="#F5B700" stroke-width="8" rx="40"/>
  
  <!-- Text GCM -->
  <text x="256" y="320" font-family="Arial, sans-serif" font-size="160" font-weight="bold" fill="#F5B700" text-anchor="middle">GCM</text>
  
  <!-- Small text below -->
  <text x="256" y="380" font-family="Arial, sans-serif" font-size="32" fill="#F4F1EA" text-anchor="middle">CHAMP DE MARS</text>
</svg>`;

// Create public directory if it doesn't exist
const publicDir = path.join(process.cwd(), 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

// Write SVG
const svgPath = path.join(publicDir, 'icon.svg');
fs.writeFileSync(svgPath, svgIcon);
console.log('✓ Created icon.svg');

/**
 * Create a simple PNG with the correct dimensions
 * Gold border with night background
 */
function createPNG(width, height) {
  // Helper functions for PNG format
  const writeUInt32BE = (val) => {
    return Buffer.from([
      (val >>> 24) & 0xFF,
      (val >>> 16) & 0xFF,
      (val >>> 8) & 0xFF,
      val & 0xFF
    ]);
  };

  const crc32 = (data) => {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < data.length; i++) {
      crc ^= data[i];
      for (let j = 0; j < 8; j++) {
        crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
      }
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };

  // Create pixel data - gold border with night center
  const pixelData = [];
  const borderWidth = Math.floor(width * 0.15);
  
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const isBorder = x < borderWidth || x >= width - borderWidth || 
                       y < borderWidth || y >= height - borderWidth;
      
      if (isBorder) {
        // Gold #F5B700
        pixelData.push(0xF5, 0xB7, 0x00, 0xFF);
      } else {
        // Night #0A0F1C
        pixelData.push(0x0A, 0x0F, 0x1C, 0xFF);
      }
    }
  }

  // PNG signature
  const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);

  // IHDR chunk
  const ihdrData = Buffer.concat([
    Buffer.from('IHDR'),
    writeUInt32BE(width),
    writeUInt32BE(height),
    Buffer.from([8, 6, 0, 0, 0]) // bit depth, color type (RGBA), compression, filter, interlace
  ]);
  const ihdrCRC = writeUInt32BE(crc32(ihdrData));
  const ihdr = Buffer.concat([
    writeUInt32BE(13), // IHDR data length
    ihdrData,
    ihdrCRC
  ]);

  // IDAT chunk - pixel data with filter byte per row
  const rows = [];
  for (let y = 0; y < height; y++) {
    rows.push(Buffer.from([0])); // filter type: none
    rows.push(Buffer.from(pixelData.slice(y * width * 4, (y + 1) * width * 4)));
  }
  const rawData = Buffer.concat(rows);
  const compressed = zlib.deflateSync(rawData, { level: 9 });
  
  const idatData = Buffer.concat([Buffer.from('IDAT'), compressed]);
  const idatCRC = writeUInt32BE(crc32(idatData));
  const idat = Buffer.concat([
    writeUInt32BE(compressed.length),
    idatData,
    idatCRC
  ]);

  // IEND chunk
  const iendData = Buffer.from('IEND');
  const iendCRC = writeUInt32BE(crc32(iendData));
  const iend = Buffer.concat([
    writeUInt32BE(0),
    iendData,
    iendCRC
  ]);

  return Buffer.concat([signature, ihdr, idat, iend]);
}

// Generate all required icon sizes
const sizes = [
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 }
];

sizes.forEach(({ name, size }) => {
  const png = createPNG(size, size);
  const filePath = path.join(publicDir, name);
  fs.writeFileSync(filePath, png);
  const stats = fs.statSync(filePath);
  console.log(`✓ Created ${name} (${size}x${size}, ${(stats.size / 1024).toFixed(1)} KB)`);
});

// Create favicon.ico using the 32x32 PNG
const ico32 = createPNG(32, 32);
const icoPath = path.join(publicDir, 'favicon.ico');
fs.writeFileSync(icoPath, ico32);
const icoStats = fs.statSync(icoPath);
console.log(`✓ Created favicon.ico (32x32, ${(icoStats.size / 1024).toFixed(1)} KB)`);

console.log('\n✨ Icon generation complete!');
console.log('\n⚠️  IMPORTANT: These are basic placeholder icons!');
console.log('For production, replace them with professional images:');
console.log('- Use https://realfavicongenerator.net/ with a high-quality logo');
console.log('- Or convert icon.svg with ImageMagick or similar tools\n');
