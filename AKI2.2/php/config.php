<?php
// Configuración de la aplicación

// API Key de DeepSeek
define('DEEPSEEK_API_KEY', 'sk-1b68dc490118431986d2a0aa2553fd3a');
define('DEEPSEEK_API_URL', 'https://api.deepseek.com/v1/chat/completions');

// Configuración de archivos
define('UPLOAD_DIR', '../uploads/');
define('MAX_FILE_SIZE', 10485760); // 10MB en bytes
define('ALLOWED_EXTENSIONS', ['pdf', 'doc', 'docx', 'xls', 'xlsx']);

// Configuración de CORS (si es necesario)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Timezone
date_default_timezone_set('America/Mexico_City');

// Crear directorio de uploads si no existe
if (!file_exists(UPLOAD_DIR)) {
    mkdir(UPLOAD_DIR, 0777, true);
}
?>
