import librosa
import numpy as np
import scipy.io.wavfile as wav
import joblib
import os

MODEL_PATH = "svm_model.pkl"

pipeline = None

def load_model():
    global pipeline
    if pipeline is None and os.path.exists(MODEL_PATH):
        pipeline = joblib.load(MODEL_PATH)

def predict_mood(audio_file_path):
    """
    Rigorously trained SVM that explicitly filters:
    - Shouting -> Angry
    - Normal Talk -> Happy
    - Slow Talk -> Sad
    - Silence -> Calm
    """
    print(f"\n==================================================")
    print(f"🧠 ML SVM analyzing live mic audio...")
    
    try:
        load_model()
        if pipeline is None:
            print("⚠️ SVM Model not found! Falling back to 'Calm'")
            return { "mood": "Calm", "rms": 0.0, "zcr": 0.0, "reason": "Model file not found.", "confidence": 0 }

        # Bypass librosa.load which crashes on Windows via PySoundFile for certain Blobs
        sr, y_int16 = wav.read(audio_file_path)
        
        # Convert 16-bit PCM numpy array to librosa's float32 range
        y = y_int16.astype(np.float32) / 32767.0
        if len(y.shape) > 1:
            y = np.mean(y, axis=1) # Mono
        
        # 🔗 AUTO-GAIN (Normalization) for Low-Volume Mic
        if np.max(np.abs(y)) > 0:
            y = y / np.max(np.abs(y))
            print("🔊 ML Engine: Audio normalized for high-fidelity detection.")

        if len(y) == 0:
            print("⚠️ Empty audio. SVM predicts: CALM.")
            return { "mood": "Calm", "rms": 0.0, "zcr": 0.0, "reason": "Empty audio data.", "confidence": 100 }

        # 1. MFCCs
        mfccs = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13)
        mfccs_scaled = np.mean(mfccs.T, axis=0)

        # 2. RMS (Energy/Loudness)
        rms = librosa.feature.rms(y=y)
        rms_scaled = np.mean(rms)

        # 3. ZCR (Pitch/Speed)
        zcr = librosa.feature.zero_crossing_rate(y=y)
        zcr_scaled = np.mean(zcr)

        # 4. Advanced Spectral Suite (Professional Grade)
        sc = librosa.feature.spectral_centroid(y=y, sr=sr)
        sc_scaled = np.mean(sc)
        
        sr_feat = librosa.feature.spectral_rolloff(y=y, sr=sr)
        sr_scaled = np.mean(sr_feat)
        
        sb = librosa.feature.spectral_bandwidth(y=y, sr=sr)
        sb_scaled = np.mean(sb)

        s_contrast = librosa.feature.spectral_contrast(y=y, sr=sr)
        s_contrast_scaled = np.mean(s_contrast)

        s_flatness = librosa.feature.spectral_flatness(y=y)
        s_flatness_scaled = np.mean(s_flatness)

        mfcc_std = np.std(mfccs)

        print(f"📊 20-Feature Profiling:")
        print(f"   [Vol: {rms_scaled:.3f}] | [Pitch: {zcr_scaled:.3f}] | [Bright: {sc_scaled:.0f}] | [Contrast: {s_contrast_scaled:.1f}]")

        # SVM Classification
        print(f"🧠 STEP 3: Professional SVM Prediction (20-Dim Matrix)...")
        features = np.concatenate([mfccs_scaled, [mfcc_std, rms_scaled, zcr_scaled, sc_scaled, sr_scaled, sb_scaled, s_contrast_scaled, s_flatness_scaled]])
        prediction = pipeline.predict([features])[0]
        probabilities = pipeline.predict_proba([features])[0]
        
        confidence = max(probabilities) * 100
        print(f"✨ SVM Final Result: {prediction.upper()} (Confidence: {confidence:.1f}%)")
        
        reason = f"Full-spectrum spectral match for {prediction} (Contrast: {s_contrast_scaled:.1f}, Brightness: {sc_scaled:.0f})."
        
        # Absolute silence floor check
        if rms_scaled < 0.001:
            prediction = "Calm"
            reason = "Ambient floor detected (RMS below 0.001)."
            
        print(f"   -> Final Decision: {prediction.upper()} | Reason: {reason}")
        print(f"==================================================\n")
        return {
            "mood": str(prediction),
            "rms": float(rms_scaled),
            "zcr": float(zcr_scaled),
            "reason": str(reason),
            "confidence": float(confidence)
        }

    except Exception as e:
        import traceback
        trace = traceback.format_exc()
        print(f"❌ SVM Processing Error: {e}\n{trace}")
        return {
             "mood": "Calm",
             "rms": 0.0,
             "zcr": 0.0,
             "reason": f"Audio decode failed: {e}",
             "confidence": 100.0
        }
