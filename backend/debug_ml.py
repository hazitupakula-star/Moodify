import os
import numpy as np
import scipy.io.wavfile as wav
from ml_model import predict_mood

def test_pipeline():
    print("Testing ML Pipeline Traceback...")
    sr = 22050
    
    # 1. Test standard 16-bit PCM wav
    duration = 1.0 # 1 second
    samples = (np.random.randn(int(sr * duration)) * 1000).astype(np.int16)
    test_file = "test_audio.wav"
    wav.write(test_file, sr, samples)
    
    try:
        print("--- Testing Standard WAV ---")
        result = predict_mood(test_file)
        print("Standard Result:", result)
    except Exception as e:
        import traceback
        print("CAUGHT CRASH (Standard):")
        print(traceback.format_exc())
    finally:
        if os.path.exists(test_file): os.remove(test_file)

    # 2. Test Empty WAV
    empty_file = "empty.wav"
    wav.write(empty_file, sr, np.array([], dtype=np.int16))
    try:
        print("\n--- Testing Empty WAV (Stress Test) ---")
        result = predict_mood(empty_file)
        print("Empty Result:", result)
        if isinstance(result, dict):
            print("✅ SUCCESS: Empty audio now correctly returns a Data Object!")
        else:
            print("❌ FAILURE: Still returning a string.")
    except Exception as e:
        import traceback
        print("CAUGHT CRASH (Empty):")
        print(traceback.format_exc())
    finally:
        if os.path.exists(empty_file): os.remove(empty_file)

if __name__ == "__main__":
    test_pipeline()
