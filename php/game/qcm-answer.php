<?php
session_start();

if($_SERVER['REQUEST_METHOD'] != "POST") {
    http_response_code(405);
    echo json_encode([
        "status_code" => 405,
        "status_message" => "Method Not Allowed",
    ]);
    exit();
}

$qcmAnswer = $_POST['qcmAnswer'];

$_SESSION['qcm']['answer'] = (int)$qcmAnswer;
include 'interpreter.php';