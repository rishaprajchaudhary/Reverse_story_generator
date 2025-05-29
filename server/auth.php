<?php
require_once 'config.php';

// Handle CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$action = isset($_GET['action']) ? $_GET['action'] : '';

switch ($action) {
    case 'signup':
        signup();
        break;
    case 'login':
        login();
        break;
    case 'verify':
        verifySession();
        break;
    default:
        json_response(false, "Invalid action");
}

function signup() {
    global $conn;
    
    // Get POST data
    $postData = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($postData['username']) || !isset($postData['email']) || !isset($postData['password'])) {
        json_response(false, "Please provide username, email and password");
    }
    
    $username = sanitize_input($postData['username']);
    $email = sanitize_input($postData['email']);
    $password = password_hash($postData['password'], PASSWORD_DEFAULT); // Encrypt password
    
    // Check if username or email already exists
    $check_sql = "SELECT * FROM users WHERE username = ? OR email = ?";
    $check_stmt = mysqli_prepare($conn, $check_sql);
    mysqli_stmt_bind_param($check_stmt, "ss", $username, $email);
    mysqli_stmt_execute($check_stmt);
    $result = mysqli_stmt_get_result($check_stmt);
    
    if (mysqli_num_rows($result) > 0) {
        json_response(false, "Username or email already exists");
    }
    
    // Insert new user
    $sql = "INSERT INTO users (username, email, password) VALUES (?, ?, ?)";
    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "sss", $username, $email, $password);
    
    if (mysqli_stmt_execute($stmt)) {
        $user_id = mysqli_insert_id($conn);
        json_response(true, "Registration successful", ['user_id' => $user_id, 'username' => $username]);
    } else {
        json_response(false, "Error: " . mysqli_error($conn));
    }
}

function login() {
    global $conn;
    
    // Get POST data
    $postData = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($postData['username']) || !isset($postData['password'])) {
        json_response(false, "Please provide username and password");
    }
    
    $username = sanitize_input($postData['username']);
    $password = $postData['password'];
    
    // Get user from database
    $sql = "SELECT user_id, username, password FROM users WHERE username = ? OR email = ?";
    $stmt = mysqli_prepare($conn, $sql);
    mysqli_stmt_bind_param($stmt, "ss", $username, $username);
    mysqli_stmt_execute($stmt);
    $result = mysqli_stmt_get_result($stmt);
    
    if (mysqli_num_rows($result) === 1) {
        $row = mysqli_fetch_assoc($result);
        
        if (password_verify($password, $row['password'])) {
            // Password is correct
            
            // Generate a session token
            $token = generate_token($row['user_id']);
            
            // Store the token in the database
            $token_sql = "INSERT INTO user_sessions (user_id, token, created_at, expires_at) 
                          VALUES (?, ?, NOW(), DATE_ADD(NOW(), INTERVAL 30 DAY))
                          ON DUPLICATE KEY UPDATE token = VALUES(token), 
                                                created_at = VALUES(created_at),
                                                expires_at = VALUES(expires_at)";
            $token_stmt = mysqli_prepare($conn, $token_sql);
            mysqli_stmt_bind_param($token_stmt, "is", $row['user_id'], $token);
            mysqli_stmt_execute($token_stmt);
            
            json_response(true, "Login successful", [
                'user_id' => $row['user_id'],
                'username' => $row['username'],
                'token' => $token
            ]);
        } else {
            json_response(false, "Invalid password");
        }
    } else {
        json_response(false, "User not found");
    }
}

function verifySession() {
    global $conn;
    
    if (!isset($_GET['user_id'])) {
        json_response(false, "Please provide a user ID");
    }
    
    $userId = sanitize_input($_GET['user_id']);
    
    // Get the authorization header
    $headers = getallheaders();
    $auth_header = isset($headers['Authorization']) ? $headers['Authorization'] : '';
    
    // If no Authorization header is present, check for GET token parameter
    $token = '';
    if (empty($auth_header)) {
        $token = isset($_GET['token']) ? sanitize_input($_GET['token']) : '';
    } else {
        // Extract token from Bearer format
        if (preg_match('/Bearer\s(\S+)/', $auth_header, $matches)) {
            $token = $matches[1];
        }
    }
    
    // If no token is available, fall back to verifying just the user ID
    if (empty($token)) {
        // Check if user exists
        $sql = "SELECT user_id, username FROM users WHERE user_id = ?";
        $stmt = mysqli_prepare($conn, $sql);
        mysqli_stmt_bind_param($stmt, "i", $userId);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        
        if (mysqli_num_rows($result) === 1) {
            $user = mysqli_fetch_assoc($result);
            json_response(true, "User exists", [
                'user_id' => $user['user_id'],
                'username' => $user['username']
            ]);
        } else {
            json_response(false, "Invalid user", null, 401);
        }
    } else {
        // Verify token in the database
        $sql = "SELECT u.user_id, u.username 
                FROM user_sessions s
                JOIN users u ON s.user_id = u.user_id
                WHERE s.user_id = ? AND s.token = ? AND s.expires_at > NOW()";
        $stmt = mysqli_prepare($conn, $sql);
        mysqli_stmt_bind_param($stmt, "is", $userId, $token);
        mysqli_stmt_execute($stmt);
        $result = mysqli_stmt_get_result($stmt);
        
        if (mysqli_num_rows($result) === 1) {
            $user = mysqli_fetch_assoc($result);
            json_response(true, "Session valid", [
                'user_id' => $user['user_id'],
                'username' => $user['username']
            ]);
        } else {
            json_response(false, "Invalid or expired session", null, 401);
        }
    }
}

// Generate a secure token
function generate_token($user_id) {
    $random = bin2hex(random_bytes(32));
    return hash('sha256', $user_id . $random . time());
}
?> 