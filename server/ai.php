<?php
require_once 'config.php';

// Handle CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Get POST data
$postData = json_decode(file_get_contents('php://input'), true);

if (!isset($postData['prompt'])) {
    json_response(false, "Please provide a prompt");
}

$prompt = sanitize_input($postData['prompt']);

// Function to call the local Ollama API
function generateTextWithOllama($prompt) {
    // Local Ollama API endpoint (Flask server running on port 5000)
    $apiUrl = "http://localhost:5000/generate";
    
    // Debug: Log attempt
    error_log("Attempting to connect to Llama 2 API at: " . $apiUrl);
    
    // Enhanced prompt for better story generation with Llama 2
    $enhancedPrompt = "[INST] <<SYS>>
    You are a creative storyteller who writes engaging, original stories.
    Your task is to create a well-structured story based on the given title.
    <</SYS>>

    Write a detailed and engaging story with the title: '$prompt'.
    
    Include the following elements:
    - A captivating introduction
    - Well-developed characters
    - A clear plot with beginning, middle, and end
    - Vivid descriptions of settings and scenes
    - Some meaningful dialogue
    - A satisfying conclusion
    
    The story should be approximately 800 words long.
    Format the output with the title as a heading and organize the story into paragraphs.
    [/INST]";
    
    // Prepare the request data
    $data = json_encode(array(
        'prompt' => $enhancedPrompt
    ));
    
    // Initialize cURL session
    $ch = curl_init($apiUrl);
    
    // Set cURL options
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $data);
    curl_setopt($ch, CURLOPT_HTTPHEADER, array(
        'Content-Type: application/json',
        'Content-Length: ' . strlen($data)
    ));
    
    // Execute cURL session and get the response
    $response = curl_exec($ch);
    
    // Check for cURL errors
    if(curl_errno($ch)) {
        $error = curl_error($ch);
        error_log("cURL Error: " . $error);
        curl_close($ch);
        return generateTextFallback($prompt);
    }
    
    // Close cURL session
    curl_close($ch);
    
    // Decode the JSON response
    $responseData = json_decode($response, true);
    
    // Check if the response is valid
    if (isset($responseData['success']) && $responseData['success'] === true) {
        error_log("Successfully received response from Llama 2 API");
        return $responseData['data']['text'];
    } else {
        error_log("Invalid response from Llama 2 API: " . json_encode($responseData));
        // If Ollama API returns an error, fall back to our simple generation
        return generateTextFallback($prompt);
    }
}

// Fallback function for text generation (the original implementation)
function generateTextFallback($prompt) {
    // More varied story templates
    $templates = [
        "In a world where $prompt, a young protagonist discovers a hidden truth that changes everything.",
        "When $prompt becomes reality, an unlikely hero must face their greatest fears.",
        "The story of $prompt unfolds in unexpected ways, revealing secrets that were meant to stay buried.",
        "Amidst the chaos of $prompt, a mysterious stranger arrives with a message that could change everything.",
        "In a forgotten corner of the world, $prompt takes on a meaning no one could have predicted.",
        "The legend of $prompt has been passed down for generations, but no one knew the truth until now.",
        "When $prompt becomes more than just a story, the boundaries between reality and fantasy begin to blur.",
        "The discovery of $prompt leads to a journey that will test the limits of human understanding.",
        "In a society where $prompt is forbidden, one person dares to seek the truth.",
        "The mystery of $prompt has haunted the town for years, but the answers lie in the most unexpected place."
    ];
    
    // Randomly select a template
    $template = $templates[array_rand($templates)];
    
    // Generate a more detailed story
    $story = $template . "\n\n";
    
    // Add character development
    $characters = [
        "The main character, whose name was lost to time, carried a burden no one could see.",
        "A mysterious figure watched from the shadows, their intentions unclear.",
        "The old storyteller knew more than they let on, their eyes filled with ancient wisdom.",
        "A child, innocent yet perceptive, saw what others could not.",
        "The stranger who arrived in town had a past that would change everything."
    ];
    
    // Add setting details
    $settings = [
        "The air was thick with the scent of something ancient and forgotten.",
        "Shadows danced across the walls, telling stories of their own.",
        "The wind carried whispers of a time long past, when things were different.",
        "Moonlight painted the scene in silver, revealing secrets hidden in plain sight.",
        "The old building creaked with the weight of untold stories."
    ];
    
    // Add plot elements
    $plot_elements = [
        "Something was wrong, though no one could quite put their finger on it.",
        "The pieces of the puzzle were coming together, but the picture was not what anyone expected.",
        "A choice had to be made, but the consequences were unknown.",
        "The truth was more complex than anyone could have imagined.",
        "Time was running out, and the answers were still out of reach."
    ];
    
    // Add a twist
    $twists = [
        "But nothing was as it seemed.",
        "The real story was just beginning.",
        "What they discovered would change everything.",
        "The truth was more shocking than anyone could have predicted.",
        "The pieces of the puzzle formed a picture no one expected."
    ];
    
    // Combine elements to create a more engaging story
    $story .= $characters[array_rand($characters)] . " " . 
              $settings[array_rand($settings)] . " " . 
              $plot_elements[array_rand($plot_elements)] . " " . 
              $twists[array_rand($twists)];
    
    return $story;
}

// Try to generate the story with Ollama, with fallback to the simple method
$generatedText = generateTextWithOllama($prompt);

// Return the generated text
json_response(true, "Text generated successfully", ['text' => $generatedText]);
?> 