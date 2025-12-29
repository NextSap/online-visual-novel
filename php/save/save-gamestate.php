<?php
session_start();
include_once("../database/connexion.php");
header('Content-Type: application/json');

if($_SERVER['REQUEST_METHOD'] != "POST") {
    echo json_encode([
        "status_code" => 405,
        "status_message" => "Method Not Allowed",
    ]);
    exit();
}

$userID = $_SESSION['auth']['userid'];
$data = $_SESSION;
unset($data['auth']);

$stm = $PDO->prepare("UPDATE auth SET data=? WHERE userid=?");
$stm->execute([json_encode($data), $userID]);

echo json_encode([
    "status_code" => 200,
    "status_message" => "OK",
    "message" => "Gamestate successfully saved",
]);