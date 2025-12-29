<?php
session_start();
include_once("../database/connexion.php");
header('Content-Type: application/json');

if (!isset($_SESSION['seqserial'])) {
    $_SESSION['seqserial'] = 1;
}

if (!isset($_SESSION['type'])) {
    $_SESSION['type'] = 0;
}

if (!isset($_SESSION['sprites'])) {
    $_SESSION['sprites'] = [];
}

if (!isset($_SESSION['background'])) {
    $_SESSION['background'] = "";
}

$stm = $PDO->prepare("SELECT * FROM seqtext WHERE seqid=? AND seqserial=?");
$stm->execute([$_SESSION['seqid'], $_SESSION['seqserial']]);

$line = $stm->fetch(PDO::FETCH_ASSOC);

if (!$line) {
    $_SESSION['seqserial'] = 1;
    $_SESSION['type'] = 0;
    include 'interpreter.php';

    if ($_SESSION['qcm']['seqid'] != null && $_SESSION['seqid'] != null && $_SESSION['qcm']['seqid'] == $_SESSION['seqid']) {
        echo json_encode([
            "seqid" => $_SESSION['seqid'],
            "type" => 7, // QCM
            "qcm" => $_SESSION['qcm']
        ]);
        exit;
    }

    echo json_encode([
        "type" => 8, // PASS
        "session" => $_SESSION
    ]);
    exit;
}

$_SESSION['type'] = $line['type'];
$_SESSION['seqserial'] += 1;

switch ($line['type']) {
    case 1:
        // Display dialog
        $stm = $PDO->prepare("SELECT name,color FROM character WHERE cid=?");
        $stm->execute([$line["elid"]]);

        $character = $stm->fetch(PDO::FETCH_ASSOC);

        $_SESSION['text'] = [
            "text" => $line["data"],
            "character" => $character['name'],
            "text_color" => $character['color'],
        ];

        echo json_encode([
            "type" => $line["type"],
            "text" => $line["data"],
            "character" => $character['name'],
            "text_color" => $character['color'],
            "seqserial" => $_SESSION['seqserial']
        ]);
        break;
    case 2:
        // Background
        $stm = $PDO->prepare("SELECT name,w,h FROM image WHERE iid=?");
        $stm->execute([$line["elid"]]);

        $image = $stm->fetch(PDO::FETCH_ASSOC);

        $_SESSION['background'] = [
            "image_name" => $image['name'],
            "width" => $image['w'],
            "height" => $image['h'],
        ];
        $_SESSION['sprites'] = [];

        echo json_encode([
            "type" => $line["type"],
            "image_name" => $image['name'],
            "width" => $image['w'],
            "height" => $image['h'],
            "seqserial" => $_SESSION['seqserial']
        ]);
        break;
    case 3:
        // Display sprite
        $stm = $PDO->prepare("SELECT name,w,h FROM image WHERE iid=?");
        $stm->execute([$line["elid"]]);

        $image = $stm->fetch(PDO::FETCH_ASSOC);

        $_SESSION['sprites'][$line["data"]] = [
            "tag" => $line["data"],
            "pos" => $line["pos"],
            "z" => $line["z"],
            "image_name" => $image['name'],
            "width" => $image['w'],
            "height" => $image['h'],
        ];

        echo json_encode([
            "type" => $line["type"],
            "tag" => $line["data"],
            "pos" => $line["pos"],
            "z" => $line["z"],
            "image_name" => $image['name'],
            "width" => $image['w'],
            "height" => $image['h'],
            "seqserial" => $_SESSION['seqserial']
        ]);
        break;
    case 4:
        // Remove sprite
        unset($_SESSION['sprites'][$line["data"]]);

        echo json_encode([
            "type" => $line["type"],
            "tag" => $line["data"],
            "seqserial" => $_SESSION['seqserial']
        ]);
        break;
    case 5:
        // Display letter
    case 6:
        // inner_html
        echo json_encode([
            "text" => $line["data"],
            "type" => $line["type"],
            "seqserial" => $_SESSION['seqserial']
        ]);
        break;
}
?>