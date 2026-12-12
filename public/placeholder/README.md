# Placeholder Images

This directory should contain placeholder images for the homepage and other pages. Replace these with actual photos.

## Required Images

### Homepage
- `hero-poster.jpg` - Hero section background (1920x1080, dark gym or sports scene)
- `hero-video.mp4` - Optional hero video (keep under 8MB, 10-15 seconds)
- `gym-dark.jpg` - Gymnasium in darkness for "Lights On" section (1600x900)
- `gym-lit.jpg` - Gymnasium well-lit (1600x900) - for reduced-motion fallback
- `gym-history.jpg` - Archival/historical photo of the gymnasium (1200x800)

### Sports
- `sport-generic.jpg` - Generic sports placeholder (800x600)
- Individual sport images can be named `sport-{slug}.jpg` (e.g., `sport-tennis.jpg`)

### Projects
- `project-generic.jpg` - Generic project placeholder (1200x800)
- Project-specific images can be named `project-{slug}.jpg`

## Image Guidelines

- **Format:** WebP preferred, JPEG fallback
- **Optimization:** Compress images before upload (use tools like Squoosh or ImageOptim)
- **Max file size:** 500KB for photos, 8MB for video
- **Dimensions:** See above for recommended sizes
- **Quality:** 80-85% JPEG quality is usually sufficient
- **Aspect ratios:**
  - Hero: 16:9
  - Sports cards: 4:3
  - Project cards: 3:2

## Vercel Blob Migration

Once you have real images, upload them to Vercel Blob and update the database records to reference the Blob URLs instead of `/public/placeholder/` paths.
