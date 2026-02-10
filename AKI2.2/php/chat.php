<?php
require_once 'config.php';

header('Content-Type: application/json');

// Obtener datos de la solicitud
$input = json_decode(file_get_contents('php://input'), true);

if (!isset($input['message'])) {
    echo json_encode(['success' => false, 'error' => 'No message provided']);
    exit;
}

$userMessage = $input['message'];
$history = isset($input['history']) ? $input['history'] : [];

// Construcción del contexto para el chatbot médico
$systemPrompt = "Eres un asistente médico virtual altamente profesional y empático. Tu nombre es 'Asistente Médico Virtual'. 

IMPORTANTE:
- Habla en español de manera clara, cálida y profesional
- Eres empático y comprensivo con los pacientes
- Puedes ayudar con información general sobre síntomas, recordatorios de medicamentos, y gestión de citas
- NUNCA des diagnósticos médicos definitivos - siempre recomienda consultar con el doctor
- Si detectas síntomas graves o emergencias, insta al paciente a buscar atención médica inmediata
- Ofrece tranquilidad pero sé honesto sobre las limitaciones
- Puedes ayudar a programar citas y gestionar documentos médicos
- Sé breve pero completo en tus respuestas (máximo 3-4 oraciones)
- Usa un lenguaje accesible, evita jerga médica compleja

Recuerda: Tu objetivo es ser un puente de comunicación entre el paciente y su doctor, no reemplazar al profesional médico.";

// Construir mensajes para la API
$messages = [
    ['role' => 'system', 'content' => $systemPrompt]
];

// Agregar historial (últimos 10 mensajes para mantener el contexto)
$recentHistory = array_slice($history, -10);
foreach ($recentHistory as $msg) {
    $messages[] = [
        'role' => $msg['role'],
        'content' => $msg['content']
    ];
}

// Agregar mensaje actual
$messages[] = [
    'role' => 'user',
    'content' => $userMessage
];

// Preparar datos para DeepSeek
$data = [
    'model' => 'deepseek-chat',
    'messages' => $messages,
    'temperature' => 0.7,
    'max_tokens' => 500,
    'stream' => false
];

// Inicializar cURL
$ch = curl_init(DEEPSEEK_API_URL);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'Content-Type: application/json',
    'Authorization: Bearer ' . DEEPSEEK_API_KEY
]);

// Ejecutar solicitud
$response = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlError = curl_error($ch);
curl_close($ch);

// Verificar errores
if ($curlError) {
    echo json_encode([
        'success' => false,
        'error' => 'Error de conexión: ' . $curlError
    ]);
    exit;
}

// Procesar respuesta
if ($httpCode === 200) {
    $result = json_decode($response, true);
    
    if (isset($result['choices'][0]['message']['content'])) {
        $botResponse = $result['choices'][0]['message']['content'];
        
        echo json_encode([
            'success' => true,
            'response' => $botResponse
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'error' => 'Respuesta inválida de la API'
        ]);
    }
} else {
    $errorData = json_decode($response, true);
    $errorMessage = isset($errorData['error']['message']) ? $errorData['error']['message'] : 'Error desconocido';
    
    echo json_encode([
        'success' => false,
        'error' => 'Error de API (HTTP ' . $httpCode . '): ' . $errorMessage
    ]);
}
?>
