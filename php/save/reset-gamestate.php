<?php
session_start();
include_once("../database/connexion.php");
header('Content-Type: application/json');

$userID = $_SESSION['auth']['userid'];

$stm = $PDO->prepare("UPDATE auth SET data=null WHERE userid=?");
$stm->execute([$userID]);

$auth = $_SESSION['auth'];
$_SESSION = [];
$_SESSION['auth'] = $auth;

echo json_encode([
    "status_code" => 200,
    "status_message" => "OK",
    "message" => "Gamestate successfully reset",
]);