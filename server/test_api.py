import requests
import json

def test_story_generation():
    # Test the Python API directly
    print("Testing Python API...")
    response = requests.post(
        "http://localhost:5000/generate",
        json={"prompt": "The Magic Forest"}
    )
    print("Python API Response:", response.json())

    # Test the PHP API
    print("\nTesting PHP API...")
    response = requests.post(
        "http://localhost/Story%20generator/server/story.php?action=generate",
        json={"title": "The Magic Forest", "user_id": 1}
    )
    print("PHP API Response:", response.json())

if __name__ == "__main__":
    test_story_generation() 