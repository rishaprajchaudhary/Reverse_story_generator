from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import requests

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Ollama API endpoint
OLLAMA_API_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "llama2"  # Changed from llama3 to llama2

@app.route('/generate', methods=['POST'])
def generate_text():
    print("Received generate request")
    data = request.json
    if not data or 'prompt' not in data:
        print("Missing prompt in request")
        return jsonify({
            "success": False,
            "message": "Please provide a prompt"
        }), 400

    prompt = data['prompt']
    print(f"Processing prompt: {prompt[:50]}...")
    
    try:
        # Prepare the prompt for story generation
        story_prompt = f"""
        [INST] <<SYS>>
        You are a creative storyteller who writes engaging, original stories.
        Your task is to create a well-structured story based on the given title.
        Be creative and avoid clichés. Each story should be unique and unexpected.
        <</SYS>>

        Write a detailed and engaging story with the title: '{prompt}'.
        
        Requirements:
        - Create a unique and unexpected plot twist
        - Develop complex, multi-dimensional characters
        - Use vivid sensory descriptions
        - Include meaningful dialogue that reveals character
        - Build tension and suspense
        - End with a satisfying but surprising conclusion
        
        The story should be approximately 800 words long.
        Format the output with the title as a heading and organize the story into paragraphs.
        [/INST]"""
        
        print("Calling Ollama API...")
        # Call Ollama API with adjusted parameters for more creativity
        response = requests.post(
            OLLAMA_API_URL,
            json={
                "model": MODEL_NAME,
                "prompt": story_prompt,
                "stream": False,
                "options": {
                    "temperature": 0.85,  # Increased for more creativity
                    "top_p": 0.95,       # Increased for more diverse outputs
                    "max_tokens": 2000,
                    "frequency_penalty": 0.7,  # Added to reduce repetition
                    "presence_penalty": 0.7    # Added to encourage diverse topics
                }
            }
        )
        
        if response.status_code == 200:
            result = response.json()
            # Format the response as Markdown with title
            story = f"# {prompt}\n\n{result['response']}"
            print(f"Successfully generated story (length: {len(story)})")
            
            return jsonify({
                "success": True,
                "message": "Text generated successfully",
                "data": {
                    "text": story
                }
            })
        else:
            print(f"Ollama API error: {response.text}")  # Add logging
            return jsonify({
                "success": False,
                "message": f"Ollama API error: {response.text}"
            }), 500
        
    except Exception as e:
        print(f"Error generating text: {str(e)}")
        return jsonify({
            "success": False,
            "message": f"Error generating text: {str(e)}"
        }), 500

@app.route('/status', methods=['GET'])
def get_status():
    try:
        # Check if Ollama is running by making a simple request
        response = requests.get("http://localhost:11434/api/tags")
        if response.status_code == 200:
            return jsonify({
                "success": True,
                "message": "Ollama API is running",
                "models": response.json()
            })
        else:
            return jsonify({
                "success": False,
                "message": "Ollama API returned an error"
            }), 500
    except Exception as e:
        return jsonify({
            "success": False,
            "message": f"Error connecting to Ollama: {str(e)}"
        }), 500

if __name__ == '__main__':
    print(f"Starting Ollama API server for {MODEL_NAME}...")
    app.run(host='0.0.0.0', port=5000, debug=False) 