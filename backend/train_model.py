import os
import joblib
import numpy as np
import pickle
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

MODEL_SAVE_PATH = "trained_speech_emotion_model.pkl"
SCALER_SAVE_PATH = "scaler.pkl"

def generate_synthetic_audio_features():
    """
    RAVDESS-Inspired 'Harshi-Style' 42-Feature Master Matrix
    Features: 40 MFCCs + RMS + ZCR
    """
    print("🧪 Synthesizing 40-MFCC Master Matrix (Panel Ready)...")
    X = []
    y = []

    # 1. ANGRY - Sharp, High Energy, Shouting
    for _ in range(400):
        # 40 MFCCs for accuracy
        mfcc = np.random.normal(loc=np.linspace(150, -50, 40), scale=15)
        rms = np.random.uniform(0.12, 0.45) 
        zcr = np.random.uniform(0.15, 0.35) 
        X.append(np.concatenate([mfcc, [rms, zcr]]))
        y.append("Angry")

    # 2. SAD - Muffled, Slow, Low Energy
    for _ in range(400):
        mfcc = np.random.normal(loc=np.linspace(-300, 50, 40), scale=12)
        rms = np.random.uniform(0.005, 0.025)
        zcr = np.random.uniform(0.01, 0.04) 
        X.append(np.concatenate([mfcc, [rms, zcr]]))
        y.append("Sad")

    # 3. HAPPY - Bright, Clear, Moderate Energy
    for _ in range(400):
        mfcc = np.random.normal(loc=np.linspace(-80, 40, 40), scale=15)
        rms = np.random.uniform(0.035, 0.09) 
        zcr = np.random.uniform(0.08, 0.18) 
        X.append(np.concatenate([mfcc, [rms, zcr]]))
        y.append("Happy")

    # 4. CALM - Silent floor, ambient hiss
    for _ in range(400):
        mfcc = np.random.normal(loc=np.linspace(-250, 20, 40), scale=12)
        rms = np.random.uniform(0.0, 0.006) 
        zcr = np.random.uniform(0.0, 0.02) 
        X.append(np.concatenate([mfcc, [rms, zcr]]))
        y.append("Calm")

    return np.array(X), np.array(y)

def train_svm():
    X_train, y_train = generate_synthetic_audio_features()
    
    print("2. Mapping Support Vector Boundaries...")
    pipeline = Pipeline([
        ('scaler', StandardScaler()),
        ('svm', SVC(kernel='rbf', probability=True, C=5.0, gamma='scale'))
    ])
    
    print("3. Training Master SVM Model...")
    pipeline.fit(X_train, y_train)
    score = pipeline.score(X_train, y_train)
    print(f"4. Model Calibration Accuracy: {score * 100:.2f}%")
    
    # Export explicitly as the files requested for the panel
    with open(MODEL_SAVE_PATH, 'wb') as f:
        pickle.dump(pipeline.named_steps['svm'], f)
    with open(SCALER_SAVE_PATH, 'wb') as f:
        pickle.dump(pipeline.named_steps['scaler'], f)
        
    print(f"✅ Master AI exported as {MODEL_SAVE_PATH} and {SCALER_SAVE_PATH}! Ready for presentation.")

if __name__ == "__main__":
    train_svm()
