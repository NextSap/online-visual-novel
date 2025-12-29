<?php
session_start();
include_once("../database/connexion.php");
header('Content-Type: application/json');

if($_SERVER['REQUEST_METHOD'] != "POST") {
    http_response_code(405);
    echo json_encode([
        "status_code" => 405,
        "status_message" => "Method Not Allowed",
    ]);
    exit();
}

$username = htmlspecialchars($_POST['username']);
$password = htmlspecialchars($_POST['password']);

// username validation (valid email and < 50 characters)
$username_exp = '/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,50}$/';
if (!preg_match($username_exp, $username)) {
    http_response_code(400);
    echo json_encode([
        "http_code" => 400,
        "http_message" => "Bad request",
        "message" => "Username is not valid"
    ]);
    return;
}

// password validation (> 8 characters ; < 50 characters ; 1 maj ; 1 min ; 1 special)
$password_exp = '/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,50}$/';

if (!preg_match($password_exp, $password)) {
    http_response_code(400);
    echo json_encode([
        "status_code" => 400,
        "status_message" => "Bad request",
        "message" => "Password is not valid"
    ]);
    return;
}

$stm = $PDO->prepare("SELECT * FROM auth WHERE username=?");
$stm->execute([$username]);

$line = $stm->fetch(PDO::FETCH_ASSOC);

if ($line) {
    if (!password_verify($password, $line['password'])) {
        http_response_code(400);
        echo json_encode([
            "status_code" => 400,
            "status_message" => "Bad request",
            "message" => "Bad credentials"
        ]);
    } else {
        http_response_code(200);
        $_SESSION["auth"] = [
            "userid" => $line["userid"],
            "username" => $line["username"],
        ];

        // Load gamestate in session
        $data = json_decode($line["data"], true);

        foreach ($data as $key => $value) {
            $_SESSION[$key] = $value;
        }
    }
} else {
    $stm = $PDO->prepare("INSERT INTO auth (username, password) VALUES (?,?)");
    $stm->execute([$username, password_hash($password, PASSWORD_BCRYPT)]);
    http_response_code(201);
}
?>