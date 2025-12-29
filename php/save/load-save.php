<?php
session_start();
include_once("../database/connexion.php");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] != "POST") {
    http_response_code(405);
    echo json_encode([
        "status_code" => 405,
        "status_message" => "Method Not Allowed",
    ]);
    exit();
}

$saveId = $_POST['id'];

if ($saveId == -1) {
    // load gamestate in session
    echo json_encode([
        'background' => $_SESSION['background'],
        'sprites' => $_SESSION['sprites'],
        'text' => $_SESSION['text']
    ]);
} else {
    $stm = $PDO->prepare("SELECT data FROM save WHERE id=?");
    $stm->execute([$saveId]);

    $save = $stm->fetch(PDO::FETCH_ASSOC);

    if(!$save) {
        http_response_code(404);
        echo json_encode([
            "status_code" => 404,
            "status_message" => "Not Found",
        ]);
        exit();
    }

    $data = json_decode($save['data'], true);

    foreach ($data as $key => $value) {
        $_SESSION[$key] = $value;
    }

    http_response_code(200);
    echo json_encode([
        'background' => $data['background'],
        'sprites' => $data['sprites'],
        'text' => $data['text']
    ]);
}