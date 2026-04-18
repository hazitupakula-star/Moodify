import urllib.request
import json

songs = [
    ("Butta Bomma", "Armaan Malik"),
    ("Rowdy Baby", "Dhanush"),
    ("Kar Gayi Chull", "Badshah"),
    ("Channa Mereya", "Arijit Singh"),
    ("Bekhayali", "Sachet Tandon"),
    ("Adiga Adiga", "Sid Sriram"),
    ("Tum Se Hi", "Mohit Chauhan"),
    ("Samajavaragamana", "Sid Sriram"),
    ("Kabira", "Rekha Bhardwaj"),
    ("Jai Ho", "A.R. Rahman"),
    ("Zinda", "Siddharth Mahadevan"),
    ("Aarambh", "Piyush Mishra"),
    ("Sultan", "Sukhwinder Singh"),
    ("Dangal", "Daler Mehndi"),
    ("Animal", "Harshwardhan")
]

for title, artist in songs:
    query = urllib.parse.quote(f"{title} {artist}")
    url = f"https://itunes.apple.com/search?term={query}&media=music&limit=1"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(req) as response:
            data = json.loads(response.read().decode())
            if data['resultCount'] > 0:
                print(f"{title}: {data['results'][0]['previewUrl']}")
            else:
                print(f"{title}: NOT FOUND")
    except Exception as e:
        print(f"{title}: ERROR {e}")
