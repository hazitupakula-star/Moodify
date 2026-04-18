import os
import zipfile
import urllib.request
import librosa
import numpy as np
import scipy.io.wavfile as wav
import sounddevice as sd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.metrics import classification_report
import pickle
import requests
import sys
import base64

# --- CONFIGURATION (UPDATE THESE SPOTIFY CREDENTIALS) ---
SPOTIFY_CLIENT_ID = "YOUR_CLIENT_ID"
SPOTIFY_CLIENT_SECRET = "YOUR_CLIENT_SECRET"

# --- DATASET CONFIG ---
DATASET_URL = "https://zenodo.org/record/1188976/files/Audio_Speech_Actors_01-24.zip"
DATASET_DIR = "ravdess_dataset"
ZIP_PATH = "ravdess.zip"

# Target exactly the 5 emotions requested
# RAVDESS format: Modality-VocalChannel-Emotion-Intensity-Statement-Repetition-Actor.wav
emotions_dict = {
    "01": "neutral",
    "02": "calm",
    "03": "happy",
    "04": "sad",
    "05": "angry"
}

# Mapping for Music Recommendation
music_mapping = {
    "happy": "happy songs",
    "sad": "sad songs",
    "angry": "energetic songs",
    "calm": "relaxing songs",
    "neutral": "pop songs"
}


# ==========================================
# 1. DATASET DOWNLOADING & PREPARATION
# ==========================================
def download_dataset():
    if not os.path.exists(DATASET_DIR):
        print(f"Dataset not found. Downloading RAVDESS from Zenodo (This might take a few minutes...)")
        if not os.path.exists(ZIP_PATH):
            urllib.request.urlretrieve(DATASET_URL, ZIP_PATH)
            print("Download complete.")
        
        print("Extracting dataset...")
        os.makedirs(DATASET_DIR)
        with zipfile.ZipFile(ZIP_PATH, 'r') as zip_ref:
            zip_ref.extractall(DATASET_DIR)
        print("Extraction complete.")
        os.remove(ZIP_PATH)
    else:
        print("Dataset directory already exists!")


def extract_features(file_path):
    # Preprocessing: Load with librosa, normalize, ensure consistent SR.
    try:
        audio, sr = librosa.load(file_path, sr=22050)
        # Apply normalization
        if np.max(np.abs(audio)) > 0:
            audio = audio / np.max(np.abs(audio))
            
        # Extract 40 MFCCs and take mean across time
        mfccs = librosa.feature.mfcc(y=audio, sr=sr, n_mfcc=40)
        mfccs_mean = np.mean(mfccs.T, axis=0)
        
        return mfccs_mean
    except Exception as e:
        print(f"Error extracting features from {file_path}: {e}")
        return None


def prepare_dataset():
    print("Preparing dataset and extracting features...")
    X, y = [], []
    count = 0
    
    for root, dirs, files in os.walk(DATASET_DIR):
        for file in files:
            if file.endswith(".wav"):
                parts = file.split(".")[0].split("-")
                if len(parts) == 7:
                    emotion_code = parts[2]
                    
                    if emotion_code in emotions_dict:
                        file_path = os.path.join(root, file)
                        features = extract_features(file_path)
                        
                        if features is not None:
                            X.append(features)
                            y.append(emotions_dict[emotion_code])
                            count += 1
                            if count % 100 == 0:
                                print(f"Processed {count} valid audio files...")
    
    print(f"Dataset completely processed. Total robust samples: {len(X)}")
    return np.array(X), np.array(y)


# ==========================================
# 2. MODEL TRAINING & SCALING
# ==========================================
def run_training_pipeline():
    download_dataset()
    X, y = prepare_dataset()
    
    if len(X) == 0:
        print("Error: No data available to train on.")
        return
    
    # Train-test split (80/20)
    print("Splitting data (80% training / 20% testing)...")
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Feature Scaling
    print("Scaling features using StandardScaler...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Model Training
    print("Training Support Vector Machine (Linear Kernel)...")
    model = SVC(kernel='linear', probability=True, random_state=42)
    model.fit(X_train_scaled, y_train)
    
    # Evaluation
    train_acc = model.score(X_train_scaled, y_train)
    test_acc = model.score(X_test_scaled, y_test)
    print(f"Training Accuracy: {train_acc:.4f}")
    print(f"Testing Accuracy: {test_acc:.4f}")
    
    print("\nClassification Report:")
    predictions = model.predict(X_test_scaled)
    print(classification_report(y_test, predictions))
    
    # Export Models
    print("Exporting models...")
    with open('trained_speech_emotion_model.pkl', 'wb') as f:
        pickle.dump(model, f)
    with open('scaler.pkl', 'wb') as f:
        pickle.dump(scaler, f)
        
    print("✅ Model training complete. Assets saved as 'trained_speech_emotion_model.pkl' and 'scaler.pkl'.")


# ==========================================
# 3. SPOTIFY API BRIDGE
# ==========================================
def fetch_songs(emotion):
    print("Fetching songs...")
    keyword = music_mapping.get(emotion, "pop songs")
    
    if SPOTIFY_CLIENT_ID == "YOUR_CLIENT_ID" or SPOTIFY_CLIENT_SECRET == "YOUR_CLIENT_SECRET":
        print(f"⚠️ Missing Spotify credentials! Would have searched for: '{keyword}'")
        return
        
    try:
        # 1. Get Access Token
        auth_str = f"{SPOTIFY_CLIENT_ID}:{SPOTIFY_CLIENT_SECRET}"
        b64_auth_str = base64.b64encode(auth_str.encode()).decode()
        
        token_res = requests.post(
            "https://accounts.spotify.com/api/token",
            headers={"Authorization": f"Basic {b64_auth_str}", "Content-Type": "application/x-www-form-urlencoded"},
            data={"grant_type": "client_credentials"}
        )
        if not token_res.ok:
            raise Exception("Failed to authenticate with Spotify API.")
            
        access_token = token_res.json()["access_token"]
        
        # 2. Search Tracks
        search_res = requests.get(
            f"https://api.spotify.com/v1/search?q={keyword}&type=track&limit=5",
            headers={"Authorization": f"Bearer {access_token}"}
        )
        if not search_res.ok:
            raise Exception("Failed to fetch tracks.")
            
        tracks = search_res.json().get('tracks', {}).get('items', [])
        print("\n🎶 --- Music Recommendations ---")
        if not tracks:
            print("No tracks found.")
            return
            
        for i, t in enumerate(tracks):
            name = t['name']
            artist = t['artists'][0]['name']
            preview = t['preview_url'] or "No preview available"
            if i == 0:
                print(f"▶️ Playing song: {name} by {artist} | Preview: {preview}")
            else:
                print(f"   {i+1}. {name} by {artist} | Preview: {preview}")
                
    except Exception as e:
        print(f"API Error gracefully caught: {e}")


# ==========================================
# 4. INFERENCE & AUTOMATIC FLOW
# ==========================================
def run_interference_pipeline():
    try:
        model = pickle.load(open('trained_speech_emotion_model.pkl', 'rb'))
        scaler = pickle.load(open('scaler.pkl', 'rb'))
    except Exception as e:
        print("Handle missing model files: Could not load trained models. Please run python master_pipeline.py --train first.")
        return

    # 1. Record User Voice
    print("Recording started (5 Seconds)... Speak now!")
    duration = 5  # seconds
    fs = 22050    # Sample rate
    try:
        myrecording = sd.rec(int(duration * fs), samplerate=fs, channels=1, dtype='float32')
        sd.wait()
        wav.write('recorded_voice.wav', fs, myrecording)
        print("Audio saved as 'recorded_voice.wav'.")
    except Exception as e:
        print(f"Handle invalid audio: Recording failed. {e}")
        return

    # 2. Feature Extraction
    features = extract_features('recorded_voice.wav')
    if features is None:
        print("Handle invalid audio: Feature extraction failed.")
        return
    print("Features extracted.")

    # 3. Emotion Detection
    features_scaled = scaler.transform([features])
    emotion = model.predict(features_scaled)[0]
    print(f"Emotion detected: {emotion}")

    # 4. Music Recommendation
    fetch_songs(emotion)


# ==========================================
# ENTRY POINT
# ==========================================
if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--train":
        print("\n🚀 Starting ML Training Pipeline...")
        run_training_pipeline()
    elif len(sys.argv) > 1 and sys.argv[1] == "--run":
        print("\n🎤 Starting Live Inference Pipeline...")
        run_interference_pipeline()
    else:
        print("Usage:")
        print("   python master_pipeline.py --train   (To download dataset and train model)")
        print("   python master_pipeline.py --run     (To test live microphone inference)")
