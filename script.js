class PlantAnalyzer {
    constructor() {
        this.initializeElements();
        this.setupEventListeners();
        this.selectedFile = null;
        // Get API key from config
        this.API_KEY = window.CONFIG?.GEMINI_API_KEY || 'YOUR_GEMINI_API_KEY_HERE';
    }

    initializeElements() {
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');
        this.imagePreview = document.getElementById('imagePreview');
        this.previewImg = document.getElementById('previewImg');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.removeBtn = document.getElementById('removeBtn');
        this.resultsSection = document.getElementById('resultsSection');
        this.chatContent = document.getElementById('chatContent');
        this.loading = document.getElementById('loading');
    }

    setupEventListeners() {
        // File input change
        this.fileInput.addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files[0]);
        });

        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('dragover');
        });

        this.uploadArea.addEventListener('dragleave', () => {
            this.uploadArea.classList.remove('dragover');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                this.handleFileSelect(file);
            }
        });

        // Button clicks
        this.analyzeBtn.addEventListener('click', () => {
            this.analyzeImage();
        });

        this.removeBtn.addEventListener('click', () => {
            this.removeImage();
        });
    }

    handleFileSelect(file) {
        if (!file) {
            this.showAlert('Please select a file.', 'error');
            return;
        }

        if (!file.type.startsWith('image/')) {
            this.showAlert('Please select a valid image file (JPEG, PNG, WebP).', 'error');
            return;
        }

        // Check if file format is supported
        const supportedFormats = window.CONFIG?.SUPPORTED_FORMATS || ['image/jpeg', 'image/png', 'image/webp'];
        if (!supportedFormats.includes(file.type)) {
            this.showAlert(`Unsupported file format. Please use: ${supportedFormats.join(', ').replace(/image\//g, '').toUpperCase()}`, 'error');
            return;
        }

        if (file.size > (window.CONFIG?.MAX_FILE_SIZE || 4 * 1024 * 1024)) {
            this.showAlert('File size must be less than 4MB.', 'error');
            return;
        }

        this.selectedFile = file;
        
        // Show preview
        const reader = new FileReader();
        reader.onload = (e) => {
            this.previewImg.src = e.target.result;
            this.uploadArea.style.display = 'none';
            this.imagePreview.style.display = 'block';
            this.resultsSection.style.display = 'none';
        };
        reader.onerror = () => {
            this.showAlert('Failed to read the image file.', 'error');
        };
        reader.readAsDataURL(file);
    }

    removeImage() {
        this.selectedFile = null;
        this.previewImg.src = '';
        this.uploadArea.style.display = 'block';
        this.imagePreview.style.display = 'none';
        this.resultsSection.style.display = 'none';
        this.fileInput.value = '';
    }

    async convertImageToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const base64String = reader.result.split(',')[1]; // Remove data:image/jpeg;base64, prefix
                resolve(base64String);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    async analyzeImage() {
        if (!this.selectedFile) {
            this.showAlert('Please select an image first.', 'error');
            return;
        }

        if (!this.API_KEY || this.API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
            this.showAlert('Please add your Gemini API key to use this feature.', 'error');
            return;
        }

        // Show loading
        this.loading.style.display = 'block';
        this.resultsSection.style.display = 'none';

        try {
            const base64Image = await this.convertImageToBase64(this.selectedFile);
            
            const prompt = `You are an expert agricultural consultant. Analyze this plant image and provide:

1. **Plant Health Status**: Is the plant healthy or diseased?
2. **Disease/Pest Identification**: If unhealthy, identify the specific disease, pest, or problem
3. **Treatment Solution**: Provide specific, actionable treatment recommendations
4. **Prevention Tips**: Give land care and prevention advice
5. **Urgency Level**: Rate urgency (Low/Medium/High)

Format your response as a clear, farmer-friendly analysis with practical advice.`;

            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.API_KEY}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [
                            { text: prompt },
                            {
                                inline_data: {
                                    mime_type: this.selectedFile.type,
                                    data: base64Image
                                }
                            }
                        ]
                    }]
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || `API request failed with status ${response.status}`);
            }

            const result = await response.json();

            if (result.candidates && result.candidates[0] && result.candidates[0].content) {
                const analysis = result.candidates[0].content.parts[0].text;
                this.displayResults(analysis);
            } else if (result.error) {
                throw new Error(result.error.message || 'API returned an error');
            } else {
                throw new Error('No analysis result received from API');
            }

        } catch (error) {
            console.error('Error:', error);
            let errorMessage = 'Failed to analyze image';
            
            if (error.message.includes('API key')) {
                errorMessage = 'Invalid API key. Please check your Gemini API key configuration.';
            } else if (error.message.includes('quota')) {
                errorMessage = 'API quota exceeded. Please try again later or check your Google Cloud billing.';
            } else if (error.message.includes('network') || error.name === 'NetworkError') {
                errorMessage = 'Network error. Please check your internet connection.';
            } else if (error.message.includes('rate limit')) {
                errorMessage = 'Too many requests. Please wait a moment and try again.';
            }
            
            this.displayError(errorMessage);
        } finally {
            this.loading.style.display = 'none';
        }
    }

    displayResults(analysis) {
        const formattedAnalysis = this.formatAnalysis(analysis);
        
        this.chatContent.innerHTML = `
            <div class="analysis-result">
                ${formattedAnalysis}
            </div>
            <div style="margin-top: 20px; padding-top: 20px; border-top: 2px solid #eee; text-align: center;">
                <p><strong>💡 Need another analysis?</strong> Upload a new image above.</p>
            </div>
        `;
        
        this.resultsSection.style.display = 'block';
    }

    formatAnalysis(text) {
        let formatted = text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>');

        formatted = '<p>' + formatted + '</p>';

        return formatted;
    }

    displayError(message) {
        this.chatContent.innerHTML = `
            <div class="error-message" style="color: #ff4757; text-align: center; padding: 20px;">
                <h4>❌ Analysis Failed</h4>
                <p>${message}</p>
                <p style="margin-top: 15px; color: #666;">
                    Please check your API key and internet connection, then try again.
                </p>
            </div>
        `;
        
        this.resultsSection.style.display = 'block';
    }

    showAlert(message, type = 'info') {
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type}`;
        alertDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'error' ? '#ff4757' : '#2ed573'};
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            z-index: 1000;
            max-width: 300px;
        `;
        alertDiv.textContent = message;
        
        document.body.appendChild(alertDiv);
        
        setTimeout(() => {
            alertDiv.remove();
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PlantAnalyzer();
});