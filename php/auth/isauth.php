<?php
session_start();
header('Content-Type: application/json');

$isAuthenticated = isset($_SESSION['auth']);

echo json_encode([
    "auth" => $isAuthenticated
]);