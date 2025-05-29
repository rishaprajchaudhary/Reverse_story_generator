import requests
import json

def test_direct_api():
    print("Testing direct API access to Python server...")
    
    try:
        response = requests.post(
            "http://localhost:5000/generate",
            json={"prompt": "The Detective's Last Case"}
        )
        
        print(f"Status code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            print("Response:", json.dumps(data, indent=2)[:500] + "...")
        else:
            print("Error response:", response.text)
    except Exception as e:
        print(f"Error: {str(e)}")

if __name__ == "__main__":
    test_direct_api() 