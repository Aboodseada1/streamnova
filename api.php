<?php
header('Content-Type: application/json');

// Handle Operations
if (isset($_GET['action'])) {
    $action = $_GET['action'];
    switch ($action) {
        case 'get_shares':
            echo json_encode([]);
            exit;
        default:
            echo json_encode(['success' => true]);
            exit;
    }
}

// Handle Listing
$items = [
    [
        'name' => 'StreamNova Showcase Video',
        'url' => 'files/StreamNova_Showcase.mp4',
        'type' => 'video',
        'size' => 125829120, // 120 MB
        'modified' => time() - 3600
    ],
    [
        'name' => 'Vacation Photos',
        'url' => 'files/Vacation',
        'type' => 'folder',
        'size' => 0,
        'modified' => time() - 86400
    ],
    [
        'name' => 'Cyberpunk Wallpaper',
        'url' => 'files/cyberpunk.png',
        'type' => 'image',
        'size' => 4500000, // 4.5 MB
        'modified' => time() - 7200
    ]
];

echo json_encode($items);
