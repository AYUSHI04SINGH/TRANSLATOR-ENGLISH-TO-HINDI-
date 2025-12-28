
        // DOM elements
        const sourceText = document.getElementById('sourceText');
        const translatedText = document.getElementById('translatedText');
        const translateBtn = document.getElementById('translateBtn');
        const clearBtn = document.getElementById('clearBtn');
        const copyBtn = document.getElementById('copyBtn');
        const swapLanguagesBtn = document.getElementById('swapLanguages');
        const charCount = document.getElementById('charCount');
        const loadingIndicator = document.getElementById('loadingIndicator');
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notificationText');
        const historyList = document.getElementById('historyList');
        const clearHistoryBtn = document.getElementById('clearHistoryBtn');

        // Translation history
        let translationHistory = JSON.parse(localStorage.getItem('translationHistory')) || [];
        let currentLanguagePair = { from: 'en', to: 'hi' };

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            updateHistoryDisplay();
            sourceText.focus();
        });

        // Character counter
        sourceText.addEventListener('input', () => {
            const length = sourceText.value.length;
            charCount.textContent = `${length}/5000`;
            
            if (length > 5000) {
                sourceText.value = sourceText.value.substring(0, 5000);
                charCount.textContent = '5000/5000';
            }
        });

        // Translate function
        translateBtn.addEventListener('click', translateText);
        sourceText.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                translateText();
            }
        });

        async function translateText() {
            const text = sourceText.value.trim();
            
            if (!text) {
                showNotification('Please enter some text to translate', 'warning');
                return;
            }

            // Show loading
            loadingIndicator.classList.add('show');
            translateBtn.disabled = true;

            try {
                // Using MyMemory Translation API (free tier)
                const response = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${currentLanguagePair.from}|${currentLanguagePair.to}`);
                
                if (!response.ok) {
                    throw new Error('Translation service unavailable');
                }
                
                const data = await response.json();
                
                if (data.responseStatus === 200) {
                    translatedText.value = data.responseData.translatedText;
                    
                    // Add to history
                    addToHistory(text, data.responseData.translatedText);
                } else {
                    throw new Error(data.responseDetails || 'Translation failed');
                }
            } catch (error) {
                console.error('Translation error:', error);
                // Fallback to a simple translation simulation if API fails
                translatedText.value = simulateTranslation(text, currentLanguagePair.to);
                addToHistory(text, translatedText.value);
                showNotification('Using offline translation mode', 'info');
            } finally {
                // Hide loading
                loadingIndicator.classList.remove('show');
                translateBtn.disabled = false;
            }
        }

        // Simple translation simulation for demo purposes
        function simulateTranslation(text, targetLang) {
            // This is just a placeholder - in a real app, you'd use a proper translation service
            if (targetLang === 'hi') {
                // Very basic Hindi translations for demo
                const translations = {
                    "hello": "नमस्ते",
                    "thank you": "धन्यवाद",
                    "good morning": "सुप्रभात",
                    "how are you": "आप कैसे हैं",
                    "welcome": "स्वागत है",
                    "goodbye": "अलविदा",
                    "please": "कृपया",
                    "yes": "हाँ",
                    "no": "नहीं",
                    "sorry": "माफ़ कीजिए",
                    "i love you": "मैं तुमसे प्यार करता हूँ",
                    "what is your name": "आपका नाम क्या है",
                    "my name is": "मेरा नाम है",
                    "where are you from": "आप कहाँ से हैं",
                    "i am from": "मैं हूँ से",
                    "good night": "शुभ रात्रि",
                    "good evening": "शुभ संध्या",
                    "nice to meet you": "आप से मिलकर खुशी हुई",
                    "how much": "कितना",
                    "i don't understand": "मुझे नहीं समझ आया",
                    "help": "मदद",
                    "food": "खाना",
                    "water": "पानी",
                    "home": "घर",
                    "family": "परिवार",
                    "friend": "दोस्त",
                    "today": "आज",
                    "tomorrow": "कल",
                    "yesterday": "कल",
                    "time": "समय",
                    "money": "पैसा",
                    "work": "काम",
                    "school": "स्कूल",
                    "hospital": "अस्पताल",
                    "market": "बाज़ार",
                    "shop": "दुकान",
                    "book": "किताब",
                    "car": "गाड़ी",
                    "bus": "बस",
                    "train": "ट्रेन",
                    "road": "सड़क",
                    "city": "शहर",
                    "country": "देश",
                    "india": "भारत",
                    "delhi": "दिल्ली",
                    "mumbai": "मुंबई"
                };

                const lowerText = text.toLowerCase();
                
                // Check for exact matches
                if (translations[lowerText]) {
                    return translations[lowerText];
                }
                
                // Check for partial matches
                for (const [english, hindi] of Object.entries(translations)) {
                    if (lowerText.includes(english)) {
                        return text.replace(new RegExp(english, 'gi'), hindi);
                    }
                }
                
                // If no match found, return a placeholder
                return `[अनुवाद: ${text}]`;
            } else {
                return `[Translation: ${text}]`;
            }
        }

        // Clear function
        clearBtn.addEventListener('click', () => {
            sourceText.value = '';
            translatedText.value = '';
            charCount.textContent = '0/5000';
            sourceText.focus();
        });

        // Copy function
        copyBtn.addEventListener('click', () => {
            const textToCopy = translatedText.value;
            
            if (!textToCopy) {
                showNotification('Nothing to copy', 'warning');
                return;
            }
            
            navigator.clipboard.writeText(textToCopy)
                .then(() => {
                    showNotification('Text copied to clipboard!', 'success');
                })
                .catch(() => {
                    // Fallback for older browsers
                    translatedText.select();
                    document.execCommand('copy');
                    showNotification('Text copied to clipboard!', 'success');
                });
        });

        // Swap languages (for demonstration, not fully functional)
        swapLanguagesBtn.addEventListener('click', () => {
            // Swap the language pair
            const temp = currentLanguagePair.from;
            currentLanguagePair.from = currentLanguagePair.to;
            currentLanguagePair.to = temp;
            
            // Swap the text
            const tempText = sourceText.value;
            sourceText.value = translatedText.value;
            translatedText.value = tempText;
            
            // Update UI labels
            const langBoxes = document.querySelectorAll('.language-box span');
            if (currentLanguagePair.from === 'hi') {
                langBoxes[0].textContent = 'Hindi';
                langBoxes[1].textContent = 'English';
            } else {
                langBoxes[0].textContent = 'English';
                langBoxes[1].textContent = 'Hindi';
            }
            
            showNotification('Languages swapped!', 'info');
        });

        // History functions
        function addToHistory(original, translated) {
            const historyItem = {
                original,
                translated,
                timestamp: new Date().toISOString()
            };
            
            // Add to beginning of array
            translationHistory.unshift(historyItem);
            
            // Keep only last 10 items
            if (translationHistory.length > 10) {
                translationHistory = translationHistory.slice(0, 10);
            }
            
            // Save to localStorage
            localStorage.setItem('translationHistory', JSON.stringify(translationHistory));
            
            // Update display
            updateHistoryDisplay();
        }

        function updateHistoryDisplay() {
            if (translationHistory.length === 0) {
                historyList.innerHTML = '<p style="color: #888; text-align: center;">No translation history yet</p>';
                return;
            }
            
            historyList.innerHTML = translationHistory.map((item, index) => `
                <div class="history-item" data-index="${index}">
                    <div class="original">${item.original}</div>
                    <div class="translated">${item.translated}</div>
                </div>
            `).join('');
            
            // Add click event to history items
            document.querySelectorAll('.history-item').forEach(item => {
                item.addEventListener('click', function() {
                    const index = parseInt(this.getAttribute('data-index'));
                    const historyItem = translationHistory[index];
                    sourceText.value = historyItem.original;
                    translatedText.value = historyItem.translated;
                    charCount.textContent = `${historyItem.original.length}/5000`;
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            });
        }

        // Clear history
        clearHistoryBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all translation history?')) {
                translationHistory = [];
                localStorage.removeItem('translationHistory');
                updateHistoryDisplay();
                showNotification('History cleared', 'info');
            }
        });

        // Notification function
        function showNotification(message, type = 'success') {
            notificationText.textContent = message;
            
            // Set background color based on type
            if (type === 'success') {
                notification.style.backgroundColor = '#48bb78';
            } else if (type === 'warning') {
                notification.style.backgroundColor = '#ed8936';
            } else if (type === 'info') {
                notification.style.backgroundColor = '#4299e1';
            }
            
            notification.classList.add('show');
            
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }
    