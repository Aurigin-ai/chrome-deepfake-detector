// DOM Elements
const scanBtn = document.getElementById("scanBtn");
const statusText = document.getElementById("status");
const resultText = document.getElementById("result");
const buttonContent = document.querySelector(".button-content");
const buttonLoading = document.querySelector(".button-loading");

// Global variables for cleanup
let currentStream = null;
let currentAudioContext = null;

// UI State Management
function updateButtonState(isLoading) {
  if (isLoading) {
    scanBtn.disabled = true;
    buttonContent.classList.add("hidden");
    buttonLoading.classList.remove("hidden");
  } else {
    scanBtn.disabled = false;
    buttonContent.classList.remove("hidden");
    buttonLoading.classList.add("hidden");
  }
}

function updateStatus(message, type = "default") {
  if (message) {
    statusText.innerHTML = `
      <div class="status-icon">${getStatusIcon(type)}</div>
      <p>${message}</p>
    `;
    statusText.className = `status-message ${type}`;
    statusText.classList.remove("hidden");
  } else {
    statusText.classList.add("hidden");
  }
}

function getStatusIcon(type) {
  const icons = {
    default: "🎯",
    loading: "⏳",
    error: "⚠️",
    success: "✅"
  };
  return icons[type] || icons.default;
}

function showResult(result) {
  const resultIcon = document.querySelector(".result-icon");
  const resultTitle = document.querySelector(".result-title");
  const confidenceFill = document.querySelector(".confidence-fill");
  const confidenceText = document.querySelector(".confidence-text");
  const resultDetails = document.querySelector(".result-details");

  // Set result type and styling
  resultIcon.className = `result-icon ${result.type}`;
  resultIcon.textContent = result.icon;
  resultTitle.textContent = result.title;
  
  // Update confidence bar
  confidenceFill.className = `confidence-fill ${result.type}`;
  confidenceFill.style.width = `${result.confidence}%`;
  confidenceText.textContent = `Confidence: ${result.confidence}%`;
  
  // Hide result details
  resultDetails.style.display = 'none';
  
  // Show result card
  resultText.classList.remove("hidden");
}

function hideResult() {
  resultText.classList.add("hidden");
}

function cleanupAudioResources() {
  // Stop and cleanup current stream
  if (currentStream) {
    currentStream.getTracks().forEach(track => track.stop());
    currentStream = null;
  }
  
  // Close audio context
  if (currentAudioContext && currentAudioContext.state !== 'closed') {
    currentAudioContext.close();
    currentAudioContext = null;
  }
}

// Main scan function
scanBtn.addEventListener("click", async () => {
  // Cleanup any existing resources first
  cleanupAudioResources();
  
  // Reset UI state
  updateButtonState(true);
  updateStatus("Capturing audio from tab...", "loading");
  hideResult(); 

  try {
    // Capture audio from the active tab
    const stream = await new Promise((resolve, reject) => {
      chrome.tabCapture.capture({
        audio: true,
        video: false,
      }, (stream) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else if (!stream) {
          reject(new Error(
            "Could not capture tab audio. Make sure a tab is playing audio and try again."
          ));
        } else {
          resolve(stream);
        }
      });
    });

    // Store the stream for cleanup
    currentStream = stream;

    // Ensure the user can still hear the audio while we capture it
    const audioContext = new AudioContext();
    currentAudioContext = audioContext;
    const source = audioContext.createMediaStreamSource(stream);
    source.connect(audioContext.destination); // route audio back to output

    updateStatus("Recording 5 seconds of audio...", "loading");

    // Record 5 seconds of audio from the stream using MediaRecorder
    const recorder = new MediaRecorder(stream);
    const chunks = [];
    
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) {
        chunks.push(e.data);
      }
    };
    
    recorder.onstop = async () => {
      try {
        updateStatus("Processing audio...", "loading");
        
        // Combine chunks into a single Blob
        const audioBlob = new Blob(chunks, { type: recorder.mimeType });
        console.log("Recorded audio blob:", audioBlob);

        // Convert the recorded audio to WAV format
        const wavBlob = await convertToWav(audioBlob);
        console.log("WAV audio blob:", wavBlob);

        updateStatus("Analyzing with AI...", "loading");

        // Send the WAV blob to the deepfake detection API
        const result = await sendToDeepfakeAPI(wavBlob);
        
        // Display the result
        showResult(result);
        updateStatus("", "success");
        
      } catch (error) {
        console.error("Processing error:", error);
        showResult({
          type: "error",
          icon: "⚠️",
          title: "Analysis Failed - Please Try Again",
          confidence: 0,
          details: ""
        });
        updateStatus("Analysis failed. Please try again.", "error");
      } finally {
        // Cleanup audio resources
        cleanupAudioResources();
        updateButtonState(false);
      }
    };

    // Start recording and automatically stop after 5 seconds
    recorder.start();
    setTimeout(() => recorder.stop(), 5000);
    
  } catch (err) {
    console.error("Capture error:", err);
    showResult({
      type: "error",
      icon: "⚠️",
      title: "Capture Failed - Please Try Again",
      confidence: 0,
      details: ""
    });
    updateStatus("Failed to capture audio. Please try again.", "error");
    // Cleanup audio resources
    cleanupAudioResources();
    updateButtonState(false);
  }
});

// Converts an audio Blob into a WAV format Blob
async function convertToWav(audioBlob) {
  // Decode audio data to get raw PCM samples
  const arrayBuffer = await audioBlob.arrayBuffer();
  const audioCtx = new AudioContext();
  const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);

  const numChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const numFrames = audioBuffer.length;
  const bitsPerSample = 16;

  // WAV file header specs
  const headerSize = 44;
  const dataSize = numFrames * numChannels * (bitsPerSample / 8);
  const buffer = new ArrayBuffer(headerSize + dataSize);
  const view = new DataView(buffer);

  // Helper to write string into DataView
  function writeString(offset, str) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  // RIFF header
  writeString(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true); // file size - 8
  writeString(8, "WAVE");
  // fmt chunk
  writeString(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // format: 1 = PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * (bitsPerSample / 8), true); // byte rate
  view.setUint16(32, numChannels * (bitsPerSample / 8), true); // block align
  view.setUint16(34, bitsPerSample, true);
  // data chunk
  writeString(36, "data");
  view.setUint32(40, dataSize, true);

  // Write interleaved PCM samples
  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      let sample = audioBuffer.getChannelData(ch)[i];
      // Convert from [-1,1] range to 16-bit integer
      sample = Math.max(-1, Math.min(1, sample));
      view.setInt16(
        offset,
        sample < 0 ? sample * 0x8000 : sample * 0x7fff,
        true
      );
      offset += 2;
    }
  }

  // Create a Blob with WAV MIME type
  return new Blob([buffer], { type: "audio/wav" });
}

async function sendToDeepfakeAPI(wavBlob) {
  // Prepare form data
  const formData = new FormData();
  formData.append("file", wavBlob, "audio.wav");

  try {
    const response = await fetch("https://aurigin.ai/api-ext/predict", {
      method: "POST",
      headers: {
        "x-api-key": "YOUR_API_KEY_HERE",
      },
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error(
        `API request failed: ${response.status} ${response.statusText}`
      );
    }
    
    const result = await response.json();
    console.log("API result:", result);
    
    return handleApiResult(result);
    
  } catch (err) {
    console.error("API request error:", err);
    throw new Error(`Failed to analyze audio: ${err.message}`);
  }
}

function handleApiResult(result) {
  // Check for errors in the response
  if (result.error && result.error.some(e => e !== null)) {
    return {
      type: "error",
      icon: "⚠️",
      title: "Analysis Error - Please Try Again",
      confidence: 0,
      details: ""
    };
  }

  // Check if we have valid predictions
  if (!result.predictions || !result.global_probability) {
    return {
      type: "error",
      icon: "⚠️",
      title: "Invalid Response - Please Try Again",
      confidence: 0,
      details: ""
    };
  }

  const predictions = result.predictions;
  const probabilities = result.global_probability;
  
  // Calculate overall confidence and determine result
  const validProbabilities = probabilities.filter(p => p !== null && !isNaN(p));
  const avgProbability = validProbabilities.length > 0 
    ? validProbabilities.reduce((sum, p) => sum + p, 0) / validProbabilities.length 
    : 0.5;
  
  // Determine if any segment is fake
  const anyFake = predictions.some(p => p === 'fake');
  
  let confidencePercent;
  
  if (anyFake) {
    // For fake: probability between 0.5-1, closer to 1 = higher confidence
    // Convert 0.5-1 range to 0-100% confidence
    confidencePercent = Math.round((avgProbability - 0.5) * 200);
  } else {
    // For real: probability between 0-0.5, closer to 0 = higher confidence
    // Convert 0-0.5 range to 0-100% confidence (inverted)
    confidencePercent = Math.round((0.5 - avgProbability) * 200);
  }
  
  // Ensure confidence is between 0 and 100
  confidencePercent = Math.max(0, Math.min(100, confidencePercent));
  
  if (anyFake) {
    return {
      type: "fake",
      icon: "🚨",
      title: "This voice is likely AI generated",
      confidence: confidencePercent,
      details: ""
    };
  } else {
    return {
      type: "real",
      icon: "✅",
      title: "This voice is likely Human",
      confidence: confidencePercent,
      details: ""
    };
  }
}