<?php
require_once 'config.php';

header('Content-Type: application/json');

// Verificar que se haya subido un archivo
if (!isset($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    echo json_encode([
        'success' => false,
        'error' => 'No se pudo cargar el archivo'
    ]);
    exit;
}

$file = $_FILES['file'];
$fileName = $file['name'];
$fileTmpPath = $file['tmp_name'];
$fileSize = $file['size'];
$fileExtension = strtolower(pathinfo($fileName, PATHINFO_EXTENSION));

// Validar tamaño
if ($fileSize > MAX_FILE_SIZE) {
    echo json_encode([
        'success' => false,
        'error' => 'El archivo es demasiado grande. Máximo 10MB.'
    ]);
    exit;
}

// Validar extensión
if (!in_array($fileExtension, ALLOWED_EXTENSIONS)) {
    echo json_encode([
        'success' => false,
        'error' => 'Tipo de archivo no permitido. Use: PDF, Word o Excel.'
    ]);
    exit;
}

// Generar nombre único para el archivo
$newFileName = date('YmdHis') . '_' . uniqid() . '.' . $fileExtension;
$uploadPath = UPLOAD_DIR . $newFileName;

// Mover archivo
if (move_uploaded_file($fileTmpPath, $uploadPath)) {
    // Obtener URL del archivo (ajustar según tu configuración)
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'];
    $fileUrl = $protocol . '://' . $host . '/uploads/' . $newFileName;
    
    // Guardar información del archivo en un log
    $logData = [
        'timestamp' => date('Y-m-d H:i:s'),
        'original_name' => $fileName,
        'saved_name' => $newFileName,
        'size' => $fileSize,
        'type' => $fileExtension,
        'url' => $fileUrl
    ];
    
    $logFile = UPLOAD_DIR . 'uploads.log';
    file_put_contents($logFile, json_encode($logData) . "\n", FILE_APPEND);
    
    echo json_encode([
        'success' => true,
        'fileName' => $newFileName,
        'fileUrl' => $fileUrl,
        'originalName' => $fileName
    ]);
} else {
    echo json_encode([
        'success' => false,
        'error' => 'Error al guardar el archivo en el servidor'
    ]);
}
?>
