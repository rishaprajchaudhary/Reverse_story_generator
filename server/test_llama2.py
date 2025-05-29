import requests
import json
import time

def test_llama2_integration():
    # Test direct API call to the Python server
    print("Testing Llama 2 story generation...")
    print("Sending request to Python API...")
    
    start_time = time.time()
    response = requests.post(
        "http://localhost:5000/generate",
        json={"prompt": "The Lost City of Atlantis"}
    )
    end_time = time.time()
    
    print(f"Response received in {end_time - start_time:.2f} seconds")
    
    if response.status_code == 200:
        data = response.json()
        if data.get("success"):
            print("\nStory generation successful!")
            print("\nStory preview (first 300 characters):")
            print(data["data"]["text"][:300] + "...")
            print("\nFull story length:", len(data["data"]["text"]), "characters")
        else:
            print("Error:", data.get("message", "Unknown error"))
    else:
        print(f"HTTP Error: {response.status_code}")
        print(response.text)

if __name__ == "__main__":
    test_llama2_integration() 