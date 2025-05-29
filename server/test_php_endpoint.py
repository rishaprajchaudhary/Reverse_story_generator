import requests
import json

def test_php_endpoint():
    print("Testing PHP story generation endpoint...")
    
    # List of possible URL patterns to try
    urls = [
        "http://localhost/server/story.php?action=generate",
        "http://localhost/server/ai.php"
    ]
    
    for url in urls:
        try:
            print(f"\nTrying URL: {url}")
            
            # Different data format depending on the endpoint
            if "ai.php" in url:
                data = {"prompt": "The Hidden Kingdom"} 
            else:
                data = {"title": "The Hidden Kingdom", "user_id": 1}
                
            response = requests.post(
                url,
                json=data
            )
            
            print(f"Status code: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success"):
                    print("Request successful!")
                    if "ai.php" in url:
                        content = data.get("data", {}).get("text", "")
                    else:
                        content = data.get("content", "")
                    
                    print("\nContent preview (first 300 characters):")
                    print(content[:300] + "...")
                    print("\nFull content length:", len(content), "characters")
                    return
                else:
                    print("Error:", data.get("message", "Unknown error"))
            else:
                print("Error response:", response.text[:200] + "...")
        except Exception as e:
            print(f"Error: {str(e)}")
    
    print("\nAll URL attempts failed.")

if __name__ == "__main__":
    test_php_endpoint() 