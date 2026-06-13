<?php
header('Content-Type: application/json');

$media_root = '/var/www/watch.scorpion.codes/files';
if (!is_dir($media_root)) mkdir($media_root, 0777, true);
$shares_file = '/var/www/watch.scorpion.codes/shares.json';
$extensions = ['mp4', 'png', 'jpg', 'jpeg', 'gif', 'webp'];

function get_safe_path($path, $root) {
    // Strip leading 'files/' if present because it's a virtual path
    if (strpos($path, 'files/') === 0) {
        $path = substr($path, 6);
    }
    
    $real_root = realpath($root);
    $real_path = realpath($root . '/' . ltrim($path, '/'));
    if ($real_path && strpos($real_path, $real_root) === 0) {
        return $real_path;
    }
    // If path doesn't exist yet (for mkdir), check parent
    $parent = realpath(dirname($root . '/' . ltrim($path, '/')));
    if ($parent && strpos($parent, $real_root) === 0) {
        return $root . '/' . ltrim($path, '/');
    }
    return false;
}

// Handle Operations (Delete, Mkdir, Move)
if (isset($_GET['action'])) {
    $action = $_GET['action'];
    $data = json_decode(file_get_contents('php://input'), true);

    switch ($action) {
        case 'delete':
            $target = get_safe_path($data['path'], $media_root);
            if ($target && file_exists($target)) {
                if (is_dir($target)) {
                    exec("rm -rf " . escapeshellarg($target));
                } else {
                    unlink($target);
                }
                echo json_encode(['success' => true]);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid path']);
            }
            exit;

        case 'mkdir':
            $parent = get_safe_path($data['parent'] ?? '', $media_root);
            $name = preg_replace('/[^a-zA-Z0-0_\-\s]/', '', $data['name']);
            if ($parent && !empty($name)) {
                $new_dir = $parent . '/' . $name;
                if (!file_exists($new_dir)) {
                    mkdir($new_dir, 0777, true);
                    echo json_encode(['success' => true]);
                } else {
                    http_response_code(400);
                    echo json_encode(['error' => 'Folder already exists']);
                }
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid parameters']);
            }
            exit;

        case 'move':
            $source = get_safe_path($data['source'], $media_root);
            $dest_dir = get_safe_path($data['dest_dir'], $media_root);
            if ($source && $dest_dir && is_dir($dest_dir)) {
                $basename = basename($source);
                rename($source, $dest_dir . '/' . $basename);
                echo json_encode(['success' => true]);
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid source or destination']);
            }
            exit;

        case 'upload':
            $folder = $_POST['folder'] ?? '';
            $target_dir = get_safe_path($folder, $media_root);
            if ($target_dir && is_dir($target_dir) && isset($_FILES['file'])) {
                $file = $_FILES['file'];
                $filename = basename($file['name']);
                $target_file = $target_dir . '/' . $filename;
                if (move_uploaded_file($file['tmp_name'], $target_file)) {
                    chmod($target_file, 0666);
                    echo json_encode(['success' => true]);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to move uploaded file']);
                }
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid upload request']);
            }
            exit;

        case 'save_share':
            $shares = file_exists($shares_file) ? json_decode(file_get_contents($shares_file), true) : [];
            $shares[] = $data;
            file_put_contents($shares_file, json_encode($shares, JSON_PRETTY_PRINT));
            echo json_encode(['success' => true]);
            exit;

        case 'get_shares':
            $shares = file_exists($shares_file) ? json_decode(file_get_contents($shares_file), true) : [];
            echo json_encode($shares);
            exit;

        case 'delete_share':
            $shares = file_exists($shares_file) ? json_decode(file_get_contents($shares_file), true) : [];
            $shares = array_values(array_filter($shares, function($s) use ($data) {
                return $s['id'] !== $data['id'];
            }));
            file_put_contents($shares_file, json_encode($shares, JSON_PRETTY_PRINT));
            echo json_encode(['success' => true]);
            exit;
    }
}

// Handle Listing
$items = [];

function scanDirRecursive($dir, $baseDir, &$items, $extensions) {
    if (!is_dir($dir)) return;
    $files = scandir($dir);
    foreach ($files as $file) {
        if ($file === '.' || $file === '..' || $file === 'thumbs' || $file === '.git') continue;
        
        $path = $dir . '/' . $file;
        $relPath = ltrim(str_replace($baseDir, '', $path), '/');
        
        if (is_dir($path)) {
            $items[] = [
                'name' => $file,
                'url' => 'files/' . $relPath,
                'type' => 'folder',
                'size' => 0,
                'modified' => filemtime($path)
            ];
            scanDirRecursive($path, $baseDir, $items, $extensions);
        } else {
            $ext = strtolower(pathinfo($file, PATHINFO_EXTENSION));
            if (in_array($ext, $extensions)) {
                $type = ($ext === 'mp4') ? 'video' : 'image';
                
                $items[] = [
                    'name' => str_replace(['.mp4', '.', '_', '-'], ' ', pathinfo($file, PATHINFO_FILENAME)),
                    'url' => 'files/' . $relPath,
                    'type' => $type,
                    'size' => filesize($path),
                    'modified' => filemtime($path)
                ];
            }
        }
    }
}

scanDirRecursive($media_root, $media_root, $items, $extensions);

usort($items, function($a, $b) {
    // Folders first
    if ($a['type'] === 'folder' && $b['type'] !== 'folder') return -1;
    if ($a['type'] !== 'folder' && $b['type'] === 'folder') return 1;
    // Then newest first
    return $b['modified'] - $a['modified'];
});

echo json_encode($items);
