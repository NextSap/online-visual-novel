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

$name = htmlspecialchars($_POST['name']);
$userid = $_SESSION['auth']["userid"];

$data = $_SESSION;
unset($data['auth']);

$stm = $PDO->prepare("INSERT INTO save (name, data, userid) VALUES (?,?,?)");
$stm->execute([$name, json_encode($data), $userid]);

http_response_code(200);
echo json_encode([
    "status_code" => 201,
    "status_message" => "Created"
]);