<?php
session_start();
include_once("../database/connexion.php");
header('Content-Type: application/json');

$userid = $_SESSION['auth']['userid'];

$stm = $PDO->prepare("SELECT id, name, creationDate FROM save WHERE userid=?");
$stm->execute([$userid]);

$saves = $stm->fetchAll(PDO::FETCH_ASSOC);

http_response_code(200);
echo json_encode([
    "status_code" => 200,
    "status_message" => "OK",
    "response" => $saves
]);