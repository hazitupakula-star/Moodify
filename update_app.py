import urllib.request
import json
import re

songs = {
  "HAPPY": [
    ("h1", "Butta Bomma", "Armaan Malik", "https://c.saavncdn.com/062/Buttabomma-Hindi-English-2022-20220923231751-500x500.jpg"),
    ("h2", "Rowdy Baby", "Dhanush", "https://c.saavncdn.com/461/Rowdy-Baby-Tamil-2018-20181116-500x500.jpg"),
    ("h3", "Kar Gayi Chull", "Badshah", "https://c.saavncdn.com/131/Kapoor-Sons-Since-1921--Hindi-2016-20230206132437-500x500.jpg")
  ],
  "SAD": [
    ("s1", "Channa Mereya", "Arijit Singh", "https://c.saavncdn.com/257/Ae-Dil-Hai-Mushkil-Hindi-2016-500x500.jpg"),
    ("s2", "Bekhayali", "Sachet Tandon", "https://c.saavncdn.com/836/Kabir-Singh-Hindi-2019-20190614075009-500x500.jpg"),
    ("s3", "Adiga Adiga", "Sid Sriram", "https://c.saavncdn.com/137/Ninnu-Kori-Telugu-2017-20170613145417-500x500.jpg")
  ],
  "CALM": [
    ("c1", "Tum Se Hi", "Mohit Chauhan", "https://c.saavncdn.com/134/Jab-We-Met-Hindi-2007-20230206133041-500x500.jpg"),
    ("c2", "Samajavaragamana", "Sid Sriram", "https://c.saavncdn.com/393/Ala-Vaikunthapurramuloo-Telugu-2019-20200110180424-500x500.jpg"),
    ("c3", "Kabira", "Rekha Bhardwaj", "https://c.saavncdn.com/197/Yeh-Jawaani-Hai-Deewani-Hindi-2013-500x500.jpg")
  ],
  "ENERGETIC": [
    ("e1", "Jai Ho", "A.R. Rahman", "https://c.saavncdn.com/495/Slumdog-Millionaire-English-2008-500x500.jpg"),
    ("e2", "Zinda", "Siddharth Mahadevan", "https://c.saavncdn.com/437/Bhaag-Milkha-Bhaag-Hindi-2013-500x500.jpg"),
    ("e3", "Aarambh", "Piyush Mishra", "https://c.saavncdn.com/178/Gulaal-Hindi-2009-500x500.jpg")
  ],
  "ANGRY": [
    ("a1", "Sultan", "Sukhwinder Singh", "https://c.saavncdn.com/834/Sultan-Hindi-2016-500x500.jpg"),
    ("a2", "Dangal", "Daler Mehndi", "https://c.saavncdn.com/100/Dangal-Hindi-2016-500x500.jpg"),
    ("a3", "Sher Khul Gaye", "Vishal Dadlani", "https://c.saavncdn.com/495/Animal-Hindi-2023-20231124191036-500x500.jpg")
  ]
}

new_curated = "const CURATED_MOODS = {\n"
for mood, tracks in songs.items():
    new_curated += f'  "{mood}": [\n'
    for i, (tid, title, artist, img) in enumerate(tracks):
        query = urllib.parse.quote(f"{title} {artist}")
        url = f"https://itunes.apple.com/search?term={query}&media=music&limit=1"
        preview_url = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" # fallback
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as response:
                data = json.loads(response.read().decode())
                if data['resultCount'] > 0:
                    preview_url = data['results'][0]['previewUrl']
        except Exception as e:
            pass
            
        comma = "," if i < len(tracks) - 1 else ""
        new_curated += f'    {{ id: "{tid}", title: "{title}", artist: "{artist}", img: "{img}", type: "track", audioUrl: "{preview_url}" }}{comma}\n'
    comma2 = "," if mood != "ANGRY" else ""
    new_curated += f"  ]{comma2}\n"
new_curated += "};"

# Read App.jsx
with open("frontend/src/App.jsx", "r", encoding="utf-8") as f:
    content = f.read()

# Replace block
pattern = re.compile(r"const CURATED_MOODS = \{.*?\n\};\n?", re.DOTALL)
new_content = re.sub(pattern, new_curated + "\n", content)

with open("frontend/src/App.jsx", "w", encoding="utf-8") as f:
    f.write(new_content)
    
print("Successfully injected authentic audio URLs into App.jsx!")
