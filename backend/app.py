import os
import requests
from flask import Flask, request, jsonify
from flask_cors import CORS
from speech_emotion import predict_emotion, emotion_to_query

# 🛠️ PANEL CONFIGURATION
# This Flask app uses the 'speech_emotion.py' module to identify user moods
# and the Spotify API to find perfectly matching music.

app = Flask(__name__)
CORS(app)

UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# ─── 🚀 EMOTION AI PIPELINE ───────────────
@app.route('/api/mood', methods=['POST'])
def get_mood():
    """
    🎤 STEP 3: Receive 5s Voice Sample
    🧠 STEP 4: SVM classification (40 MFCC standard)
    """
    if 'audio' not in request.files:
        return jsonify({"error": "No audio file"}), 400
    
    audio_file = request.files['audio']
    filepath = os.path.join(UPLOAD_FOLDER, "voice_sample.wav")
    audio_file.save(filepath)
    
    try:
        # 🔥 The 'Harshi-Style' Master Matrix Call
        mood, rms, zcr, reason = predict_emotion(filepath)
        
        # Mapping to query term (Easy to explain in panel!)
        query = emotion_to_query.get(mood, "pop song")
        
        return jsonify({
            "mood": mood,
            "tone_volume": rms,
            "pitch_speed": zcr,
            "reason": reason,
            "query": query,
            "message": f"SVM classified your emotion as {mood}!"
        })
    except Exception as e:
        print(f"❌ Backend AI Crash: {e}")
        return jsonify({"error": str(e)}), 500

# ─── 📡 SPOTIFY RECOMMENDATION BRIDGE ───────
@app.route('/api/recommend', methods=['POST'])
def recommend_music():
    """
    📡 STEP 5: Call Spotify API (Server-Side)
    This avoids the 'ERR_NETWORK_CHANGED' browser bug.
    """
    data = request.json
    mood_query = data.get('mood', 'happy')
    token = data.get('token')
    
    if not token:
        return jsonify({"error": "Missing Spotify Token"}), 400

    # Professional Spotify Search
    headers = { "Authorization": f"Bearer {token}" }
    search_url = f"https://api.spotify.com/v1/search?q={mood_query}&type=track&limit=15"
    
    try:
        response = requests.get(search_url, headers=headers)
        return jsonify(response.json())
    except Exception as e:
        return jsonify({"error": "Spotify Bridge Failed"}), 500

if __name__ == '__main__':
    print("🚀 Moodify AI Backend is LIVE on Port 5000!")
    print("🧠 Master SVM Matrix Loaded & Ready for Guide Presentation.")
    app.run(debug=True, port=5000)
