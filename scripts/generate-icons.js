/**
 * Generate placeholder favicon and app icons
 * Run with: node scripts/generate-icons.js
 */

const fs = require('fs');
const path = require('path');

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

// For ICO and PNG, we'll create simple HTML files that can be used as placeholders
// In production, these should be replaced with actual image files

// Create a simple 1x1 transparent PNG data URL
const transparentPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
);

// Create basic favicons (these are minimal - should be replaced with real images)
const sizes = [
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
  { name: 'icon-192.png', size: 192 },
  { name: 'icon-512.png', size: 512 },
];

// For now, just copy the transparent PNG as placeholder
sizes.forEach(({ name }) => {
  fs.writeFileSync(path.join(publicDir, name), transparentPng);
  console.log(`✓ Created ${name} (placeholder)`);
});

// Create favicon.ico (simple copy of PNG)
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), transparentPng);
console.log('✓ Created favicon.ico (placeholder)');

console.log('\n⚠️  IMPORTANT: These are placeholder icons!');
console.log('Replace them with real images for production:');
console.log('- Use a tool like https://realfavicongenerator.net/');
console.log('- Or use ImageMagick: convert icon.svg -resize 192x192 icon-192.png');
console.log('- Or use an online converter for the SVG file created\n');
