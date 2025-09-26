// Configuration file for Plant Disease Detector
// Replace 'YOUR_GEMINI_API_KEY_HERE' with your actual Google Gemini API key
// Get your API key from: https://makersuite.google.com/app/apikey

const CONFIG = {
    GEMINI_API_KEY: 'YOUR_GEMINI_API_KEY_HERE',
    MAX_FILE_SIZE: 4 * 1024 * 1024, // 4MB
    SUPPORTED_FORMATS: ['image/jpeg', 'image/png', 'image/webp']
};

// Make config available globally
window.CONFIG = CONFIG;