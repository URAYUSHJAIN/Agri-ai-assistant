# 🌱 Plant Disease Detector

An AI-powered web application that helps farmers detect plant diseases and get treatment recommendations using Google's Gemini AI.

## 🚀 Features

- **Upload plant images** via drag-and-drop or file selection
- **AI-powered analysis** using Google Gemini 1.5 Flash
- **Expert recommendations** for treatment and prevention
- **Responsive design** works on desktop and mobile
- **No backend required** - pure frontend application

## 🛠️ Setup

### 1. Get Google Gemini API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy your API key

### 2. Configure the Application
⚠️ **Important**: Never commit your API key to version control!

**For Local Development:**
1. Copy `config.private.js` to `config.js` (or edit `config.js` directly)
2. Replace `'YOUR_GEMINI_API_KEY_HERE'` with your actual API key:
   ```javascript
   const CONFIG = {
       GEMINI_API_KEY: 'your-actual-api-key-here',
       MAX_FILE_SIZE: 4 * 1024 * 1024, // 4MB
       SUPPORTED_FORMATS: ['image/jpeg', 'image/png', 'image/webp']
   };
   ```

**For Production Deployment:**
- Use environment variables or secure config management
- Never commit real API keys to version control

### 3. Test Locally
Simply open `index.html` in your browser or use a local server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server . -p 8000
```

### 4. Deploy
You can deploy this as a static website to:
- **Netlify**: Drag and drop to [Netlify Drop](https://app.netlify.com/drop)
- **Vercel**: Run `vercel` in the project folder
- **GitHub Pages**: Push to GitHub and enable Pages
- **Any web hosting**: Upload all files to your web server

## 📁 Project Structure

```
agri-ai-assistant/
├── index.html          # Main HTML file
├── script.js          # JavaScript application logic
├── style.css          # Styles and responsive design
├── config.js          # Configuration (API key, settings)
└── README.md          # This file
```

## 🔒 Security Best Practices

1. **Never commit `config.js`** with real API key to version control
2. **Use different API keys** for development and production
3. **Set usage limits** in Google Cloud Console
4. **Regenerate keys** if accidentally exposed

## 🐛 Troubleshooting

### "Please add your Gemini API key" error
- Check if you've replaced the placeholder in `config.js`
- Verify your API key is valid at Google AI Studio

### "Failed to analyze image" error
- Check your internet connection
- Ensure image is under 4MB
- Use supported formats: JPEG, PNG, WebP

### CORS errors
- Access via `http://` or `https://` (not `file://`)
- Use a local server for testing

## 🎯 Usage Tips

1. **Good photos**: Use clear, well-lit images
2. **Close-ups**: Include detailed shots of plant symptoms
3. **Multiple angles**: Take photos from different perspectives
4. **File size**: Keep under 4MB for faster processing

---

**Made with ❤️ for farmers worldwide**