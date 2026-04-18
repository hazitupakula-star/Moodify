// Frontend standard WAV recorder to ensure the Python backend receives raw, uncompressed 16-bit PCM WAV.
// This completely avoids the webm/ffmpeg crash issue in Python wave/librosa libraries.

export async function recordStandardWav(durationMs) {
  return new Promise(async (resolve, reject) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: { 
              echoCancellation: false, 
              autoGainControl: false, 
              noiseSuppression: false 
          } 
      });
      const audioContext = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 22050 });
      const source = audioContext.createMediaStreamSource(stream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);

      const audioBuffer = [];
      
      processor.onaudioprocess = (e) => {
        const inputData = e.inputBuffer.getChannelData(0);
        // Capture the raw waveform for AI analysis
        audioBuffer.push(new Float32Array(inputData));
        // Visual debug to confirm the mic is 'alive'
        if (audioBuffer.length % 50 === 0) console.log(`🎤 Mic Pulse detected: ${audioBuffer.length} chunks captured.`);
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

      setTimeout(() => {
        processor.disconnect();
        source.disconnect();
        stream.getTracks().forEach(track => track.stop());

        // Flatten all chunks
        let totalLength = 0;
        for (let b of audioBuffer) totalLength += b.length;
        const flatBuffer = new Float32Array(totalLength);
        let offset = 0;
        for (let b of audioBuffer) {
          flatBuffer.set(b, offset);
          offset += b.length;
        }

        // Convert to 16-bit PCM
        const pcmBuffer = new Int16Array(totalLength);
        for (let i = 0; i < totalLength; i++) {
          const s = Math.max(-1, Math.min(1, flatBuffer[i]));
          pcmBuffer[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }

        // Write WAV Header
        const wavBuffer = new ArrayBuffer(44 + pcmBuffer.length * 2);
        const view = new DataView(wavBuffer);
        
        // "RIFF" chunk descriptor
        writeString(view, 0, 'RIFF');
        view.setUint32(4, 36 + pcmBuffer.length * 2, true);
        writeString(view, 8, 'WAVE');
        
        // "fmt " sub-chunk
        writeString(view, 12, 'fmt ');
        view.setUint32(16, 16, true); // Subchunk1Size
        view.setUint16(20, 1, true); // AudioFormat (1 = PCM)
        view.setUint16(22, 1, true); // NumChannels
        view.setUint32(24, 22050, true); // SampleRate
        view.setUint32(28, 22050 * 2, true); // ByteRate
        view.setUint16(32, 2, true); // BlockAlign
        view.setUint16(34, 16, true); // BitsPerSample
        
        // "data" sub-chunk
        writeString(view, 36, 'data');
        view.setUint32(40, pcmBuffer.length * 2, true);
        
        // Write PCM data
        let pcmOffset = 44;
        for (let i = 0; i < pcmBuffer.length; i++, pcmOffset += 2) {
          view.setInt16(pcmOffset, pcmBuffer[i], true);
        }

        const blob = new Blob([view], { type: 'audio/wav' });
        resolve(blob);
        audioContext.close();
      }, durationMs);
    } catch (e) {
      reject(e);
    }
  });
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}
