# Custom Cover Image Upload Feature

## Overview

The Novel Reader now includes a feature that allows you to upload custom cover images for each of the three novels in your library. This feature integrates seamlessly with the existing design and automatically persists your changes using browser localStorage.

## How to Use

### Method 1: From the Library View

1. Navigate to the main **Library** page
2. Hover your mouse over any novel card
3. A small **image icon** button will appear in the top-right corner of the cover
4. Click the image icon to open the upload dialog
5. Select a PNG or JPG image from your computer (max 5MB)
6. The cover will update immediately and be saved

### Method 2: From the Novel Detail View

1. Click on a novel to open its detail/chapter list page
2. Look at the cover image in the top-left section
3. Hover over the cover image
4. An **image icon** button will appear
5. Click to open the upload dialog and select your image
6. You'll also see a small **trash icon** in the top-right corner of the cover if you've set a custom image
7. Click the trash icon to remove your custom cover and revert to the default

## Technical Details

### Image Requirements
- **Format**: PNG (.png) or JPG (.jpg, .jpeg)
- **Maximum Size**: 5MB per image
- **Recommended Size**: At least 120x160 pixels (aspect ratio ~3:4 for book covers)

### Storage & Persistence

Custom cover images are stored using **browser localStorage**:
- Data persists across browser sessions and app restarts
- Each custom cover is stored as a **base64-encoded data URL**
- Storage location depends on your browser:
  - **Web browsers**: Stored in your browser's local storage
  - **Desktop app**: Stored in `~/.local/share/com.novelreader.app/` (Linux/macOS) or `%APPDATA%/com.novelreader.app` (Windows)

### How It Works

1. When you select an image, the app converts it to a base64 data URL
2. This data URL is saved to localStorage under your `customCovers` object
3. On next app load, the custom covers are automatically restored
4. The novel data structure maintains references to both default and custom cover URLs

### Storage Size

- Each cover image adds ~200-500KB to localStorage (depending on image complexity)
- Your browser/app typically allows 5-10MB of localStorage per domain
- This is sufficient for custom covers for multiple novels

## Features

### Visual Feedback
- Hover effects clearly indicate where to click
- Image icon shows on hover in both library and detail views
- Smooth transitions when images are uploaded
- Trash icon appears only when a custom cover is set

### Error Handling
- Invalid file types are rejected with a message
- Files larger than 5MB are rejected with a message
- Failed reads display an error dialog

### Reverting Changes
- On the detail page, click the trash icon to remove your custom cover
- The original default cover will be restored
- You can upload a new custom cover anytime

## Tips & Best Practices

1. **Image Quality**: Use high-quality images (at least 300x400px) for best appearance
2. **Format**: PNG images work best with transparent backgrounds; JPG for photos
3. **File Size**: Compress images before uploading to keep localStorage usage reasonable
4. **Aspect Ratio**: Book covers typically have a 3:4 aspect ratio (e.g., 240x320px)
5. **Testing**: Try with one novel first to ensure you like the feature

## Troubleshooting

### Image Doesn't Appear
- **Solution**: Try a different image file
- **Check**: Ensure the file is actually PNG or JPG (not just renamed)
- **Clear**: Try clearing browser cache and reloading the app

### Upload Button Doesn't Show
- **Solution**: Make sure you're hovering directly over the cover image
- **Check**: The button appears on hover in dark and light modes
- **Try**: Refresh the page and hover again

### Storage Full Error
- **Solution**: Remove custom covers from novels you don't need customized
- **Alternative**: Use smaller/compressed image files
- **Check**: Most modern browsers allow 5-10MB per site

### Changes Not Persisting
- **Solution**: Check if localStorage is enabled in your browser settings
- **Try**: Exit private/incognito mode (localStorage doesn't persist in private mode)
- **Check**: Ensure cookies/storage isn't being cleared on exit

## Storage Limits by Browser

| Browser | Storage Limit |
|---------|---------------|
| Chrome | 10MB |
| Firefox | 10MB |
| Safari | 5MB |
| Edge | 10MB |
| Brave | 10MB |

## API Reference

For developers, the custom cover functionality is managed through:

```typescript
// From useStore hook
const { customCovers, setCustomCover, removeCustomCover } = useStore();

// Set a custom cover
setCustomCover(novelId, dataUrl);

// Remove a custom cover
removeCustomCover(novelId);

// Access current custom covers
const coverUrl = customCovers[novelId] || novel.defaultCoverUrl;
```

## Data Privacy

- All custom cover images are stored **locally** on your device
- No images are uploaded to any server
- Your localStorage data is never sent anywhere
- When you use the Desktop app (Tauri), data stays completely on your machine

## Future Enhancements

Potential features that could be added:
- Crop/resize images before saving
- Add text overlays to covers
- Batch upload multiple covers
- Export/import custom covers
