<?php
include_once("../database/connexion.php");

if (!isset($_SESSION['Instruction Pointer'])) {
    $_SESSION['Instruction Pointer'] = 1;
}

if (!isset($_SESSION['scenes'])) {
    $_SESSION['scenes'] = [];
}

if (!isset($_SESSION['variables'])) {
    $_SESSION['variables'] = [];
}

if (!isset($_SESSION['seqid'])) {
    $_SESSION['seqid'] = 1;
}

do {

    $stm_story = $PDO->prepare("SELECT * FROM story WHERE id=?");
    $stm_story->execute([$_SESSION['Instruction Pointer']]);
    $story = $stm_story->fetch(PDO::FETCH_ASSOC);

    $_SESSION['story'] = $story;

    switch ($story['type']) {
        case 0:
            $_SESSION['Instruction Pointer']++;
            break;

        case 1:
            $_SESSION['Instruction Pointer'] = $story['next'];
            break;

        case 2:
            $stm_seqtag = $PDO->prepare("SELECT * FROM seqtag WHERE tag=?");
            $stm_seqtag->execute([$story['name']]);
            $seqtag = $stm_seqtag->fetch(PDO::FETCH_ASSOC);

            $_SESSION['seqid'] = $seqtag['seqid'];

            if ($seqtag['tag'] != "")
                $_SESSION['scenes'][] = $seqtag['tag'];

            $_SESSION['Instruction Pointer']++;
            break;

        case 3:
            $stm_qcm = $PDO->prepare("SELECT m.qtext, m.qid, m.opt1, m.opt2, m.opt3, m.opt4 FROM seqtag s INNER JOIN menu m ON s.seqid=m.seqid WHERE tag=?");
            $stm_qcm->execute([$story['name']]);
            $menu = $stm_qcm->fetch(PDO::FETCH_ASSOC);

            if ($menu['qid'] != null) {
                $stm_character = $PDO->prepare("SELECT name,color FROM character WHERE cid=?");
                $stm_character->execute([$menu['qid']]);
                $character = $stm_character->fetch(PDO::FETCH_ASSOC);

                $_SESSION['qcm']['character'] = [
                    "name" => $character['name'],
                    "color" => $character['color']
                ];
            }

            $_SESSION['qcm']['seqid'] = $_SESSION['seqid'];
            $_SESSION['qcm']['qtext'] = $menu['qtext'];
            $_SESSION['qcm']['qid'] = $menu['qid'];
            $_SESSION['qcm']['opt1'] = $menu['opt1'];
            $_SESSION['qcm']['opt2'] = $menu['opt2'];
            $_SESSION['qcm']['opt3'] = $menu['opt3'];
            $_SESSION['qcm']['opt4'] = $menu['opt4'];
            // default value to avoid history issue if user refresh the page when answering qcm
            $_SESSION['qcm']['answer'] = 1;

            $_SESSION['Instruction Pointer']++;
            break;
        case 4:
            if ($story['param'] == $_SESSION['qcm']['answer'])
                $_SESSION['Instruction Pointer'] = $story['next'];
            else
                $_SESSION['Instruction Pointer']++;
            break;

        case 5:
            if (in_array($story['name'], $_SESSION['scenes']))
                $_SESSION['Instruction Pointer'] = $story['next'];
            else
                $_SESSION['Instruction Pointer']++;
            break;

        case 6:
            if ($_SESSION['variables'][$story['name']] > $story['param'])
                $_SESSION['Instruction Pointer'] = $story['next'];
            else
                $_SESSION['Instruction Pointer']++;
            break;

        case 7:
            if (!isset($_SESSION['variables'][$story['name']]))
                $_SESSION['variables'][$story['name']] = 0;

            $_SESSION['variables'][$story['name']]++;
            $_SESSION['Instruction Pointer']++;
            break;

        case 8:
            $_SESSION['Instruction Pointer']++;
            break;

        case 9:
            $_SESSION['end'] = $story['name'];
            break;
    }
} while ($story['type'] != 2 && $story['type'] != 3);

?>