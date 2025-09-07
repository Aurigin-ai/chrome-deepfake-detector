# AI Audio Deepfake Detector Chrome Extension

🤖 A Chrome extension that detects AI-generated (deepfake) audio in real-time using advanced AI detection technology.

![AI Audio Deepfake Detector](thumbnail.png)

## Overview

In an era where generative AI has become incredibly sophisticated and widespread, distinguishing between real and AI-generated content has become increasingly challenging. This Chrome extension helps you identify whether audio content playing in your browser tab is likely human-generated or AI-generated (deepfake).

When you click the "Analyze Audio" button, the extension captures 5 seconds of audio from the active browser tab, sends it to Aurigin.ai's free AI deepfake detection API, and displays the results with confidence scores.

## Features

- 🎯 **Real-time Analysis**: Captures and analyzes audio directly from any browser tab
- 🔍 **AI-Powered Detection**: Uses advanced machine learning models to detect deepfake audio
- 📊 **Confidence Scoring**: Shows detailed confidence percentages for analysis results
- 🎨 **Modern UI**: Clean, intuitive interface with smooth animations
- ⚡ **Fast Processing**: Quick 5-second audio capture and analysis
- 🔒 **Privacy-Focused**: Audio is processed securely through Aurigin's API without storing any data. 

## How It Works

1. **Audio Capture**: Uses Chrome's tab capture API to record audio from the active tab
2. **Format Conversion**: Converts the captured audio to WAV format for optimal analysis
3. **AI Analysis**: Sends the audio to Aurigin.ai's deepfake detection API
4. **Result Display**: Shows whether the audio is likely human or AI-generated with confidence scores

## Installation

### Option 1: Load as Unpacked Extension (Development)

1. **Clone or download this repository**
   ```bash
   git clone https://github.com/your-username/chrome-deepfake-detector.git
   cd chrome-deepfake-detector
   ```

2. **Open Chrome Extensions page**
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top-right corner)

3. **Load the extension**
   - Click "Load unpacked"
   - Select the `chrome-deepfake-detector` folder
   - The extension should now appear in your extensions list

4. **Pin the extension** (optional)
   - Click the puzzle piece icon in Chrome toolbar
   - Pin the "AI Audio Deepfake Detector" extension for easy access

### Option 2: Install from Chrome Web Store (Coming Soon)

*This extension will be available on the Chrome Web Store soon.*

## Usage

1. **Navigate to a webpage** with audio content (YouTube, podcasts, video calls, etc.)
2. **Start playing the audio** you want to analyze
3. **Click the extension icon** in your Chrome toolbar
4. **Click "Analyze Audio"** button
5. **Wait for analysis** (takes about 5-10 seconds)
6. **View results** showing whether the audio is likely human or AI-generated

### What the Results Mean

- **✅ "This voice is likely Human"**: The AI detected characteristics consistent with human speech
- **🚨 "This voice is likely AI generated"**: The AI detected characteristics consistent with synthetic/AI-generated speech
- **⚠️ "Analysis Failed"**: There was an error during analysis (try again)

The confidence percentage indicates how certain the AI is about its prediction.

## Technical Details

### Architecture

- **Manifest Version**: 3 (latest Chrome extension standard)
- **Permissions**: `tabCapture` for audio recording, `https://aurigin.ai/*` for API access
- **Audio Processing**: Converts captured audio to WAV format for optimal API compatibility
- **API Integration**: Uses Aurigin.ai's `/api-ext/predict` endpoint

### File Structure

```
chrome-deepfake-detector/
├── manifest.json          # Extension configuration
├── popup.html            # Main UI structure
├── popup.css             # Styling and animations
├── popup.js              # Core functionality and API integration
├── icon.png              # Extension icon
├── aurigin_logo_black.png # Aurigin branding
└── README.md             # This file
```

### Key Components

- **Audio Capture**: Uses `chrome.tabCapture.capture()` API
- **Audio Recording**: MediaRecorder API for 5-second audio clips
- **Format Conversion**: Custom WAV encoder for API compatibility
- **API Communication**: Fetch API for sending audio to Aurigin.ai
- **Result Processing**: Intelligent parsing of API responses with confidence calculation

## API Integration

This extension uses [Aurigin.ai's](https://aurigin.ai) free deepfake detection API. Create an account and an API Key for Free on the [Aurigin.ai platform](https://aurigin.ai/app).

Documentation available [here](https://docs.aurigin.ai).

### For Production Use

If you plan to use this extension in production or distribute it widely, you should:

1. **Get your own API key** from Aurigin.ai
2. **Replace the demo key** in `popup.js` (line 269)
3. **Consider implementing** user-specific API key management

## Browser Compatibility

- ✅ **Chrome**: Full support (Manifest V3)
- ✅ **Chromium-based browsers**: Edge, Brave, Opera (should work)
- ❌ **Firefox**: Not compatible (uses different extension format)
- ❌ **Safari**: Not compatible (uses different extension format)

## Privacy & Security

- **Audio Processing**: Audio is only captured when you click "Analyze Audio"
- **Data Transmission**: Audio is sent to Aurigin.ai's secure API for analysis
- **No Storage**: No audio data is stored locally or on our servers
- **API Key**: Free 1000 credits

## Troubleshooting

### Common Issues

**"Could not capture tab audio"**
- Make sure audio is actually playing in the tab
- Try refreshing the page and playing audio again
- Check that the tab has audio permissions

**"Analysis Failed"**
- Check your internet connection
- The API might be temporarily unavailable
- Try again in a few moments

**Extension not working**
- Make sure you're using Chrome or a Chromium-based browser
- Check that the extension is enabled in `chrome://extensions/`
- Try reloading the extension

### Getting Help

If you encounter issues:

1. Check the browser console for error messages
2. Ensure you have a stable internet connection
3. Verify that audio is playing in the active tab
4. Try the extension on different websites

## Development

### Prerequisites

- Chrome browser (latest version recommended)
- Basic understanding of Chrome extensions
- Text editor or IDE

### Local Development

1. **Clone the repository**
2. **Make your changes** to the source files
3. **Reload the extension** in `chrome://extensions/`
4. **Test your changes** by using the extension

### Building for Distribution

1. **Update version** in `manifest.json`
2. **Test thoroughly** on different websites
3. **Create a ZIP file** of the extension folder
4. **Submit to Chrome Web Store** (if publishing publicly)

## Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Areas for Contribution

- 🐛 **Bug fixes**
- ✨ **New features** (video analysis, batch processing, etc.)
- 🎨 **UI/UX improvements**
- 📚 **Documentation updates**
- 🧪 **Testing and quality assurance**

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- **Aurigin.ai** for providing the deepfake detection API
- **Chrome Extensions team** for the excellent developer tools
- **Open source community** for inspiration and best practices

## Disclaimer

This tool is designed to help identify potential deepfake audio, but it should not be the sole method for determining authenticity. AI detection technology is constantly evolving, and both false positives and false negatives are possible. Always use multiple verification methods for critical decisions.

## Support

- 📧 **Email**: support@aurigin.ai
- 🐛 **Issues**: [GitHub Issues](https://github.com/Aurigin-ai/chrome-deepfake-detector/issues)
- 📖 **Documentation**: [Aurigin.ai API Docs](https://aurigin.ai/docs)

---

**Made with ❤️ by Aurigin.ai**

*Empowering users to navigate the AI-generated content landscape with confidence.*
