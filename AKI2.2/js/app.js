// Configuración
const CONFIG = {
    formspreeEndpoint: 'https://formspree.io/f/YOUR_FORMSPREE_ID', // Reemplazar con tu ID de Formspree
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedFileTypes: ['.pdf', '.doc', '.docx', '.xls', '.xlsx'],
    voiceEnabled: true
};

// Estado de la aplicación
let state = {
    currentFile: null,
    conversationHistory: [],
    voiceEnabled: true,
    isProcessing: false
};

// Elementos del DOM
const chatContainer = document.getElementById('chatContainer');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const voiceBtn = document.getElementById('voiceBtn');
const fileInput = document.getElementById('fileInput');
const fileLabel = document.getElementById('fileLabel');
const filePreview = document.getElementById('filePreview');
const contactDoctorBtn = document.getElementById('contactDoctorBtn');
const clearChatBtn = document.getElementById('clearChatBtn');
const contactModal = document.getElementById('contactModal');
const contactForm = document.getElementById('contactForm');
const loadingOverlay = document.getElementById('loadingOverlay');

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Event Listeners
    sendBtn.addEventListener('click', sendMessage);
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    voiceBtn.addEventListener('click', toggleVoice);
    fileInput.addEventListener('change', handleFileSelect);
    contactDoctorBtn.addEventListener('click', openContactModal);
    clearChatBtn.addEventListener('click', clearChat);
    contactForm.addEventListener('submit', submitContactForm);

    // Modal
    const closeBtn = document.querySelector('.close');
    closeBtn.addEventListener('click', closeContactModal);
    window.addEventListener('click', (e) => {
        if (e.target === contactModal) {
            closeContactModal();
        }
    });

    // Auto-resize textarea
    userInput.addEventListener('input', () => {
        userInput.style.height = 'auto';
        userInput.style.height = userInput.scrollHeight + 'px';
    });

    // Mensaje de bienvenida
    setTimeout(() => {
        addBotMessage('¡Hola! Soy su asistente médico virtual. ¿En qué puedo ayudarle hoy? Puede preguntarme sobre síntomas, solicitar citas, o enviar documentos a su doctor.');
    }, 1000);
}

// Enviar mensaje
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message && !state.currentFile) return;
    if (state.isProcessing) return;

    // Agregar mensaje del usuario
    addUserMessage(message, state.currentFile);

    // Limpiar input
    userInput.value = '';
    userInput.style.height = 'auto';

    // Guardar en historial
    state.conversationHistory.push({
        role: 'user',
        content: message
    });

    // Mostrar indicador de escritura
    showTypingIndicator();

    try {
        state.isProcessing = true;
        
        // Llamar a la API de DeepSeek
        const response = await fetch('php/chat.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                history: state.conversationHistory
            })
        });

        const data = await response.json();

        if (data.success) {
            hideTypingIndicator();
            const botMessage = data.response;
            
            // Agregar respuesta del bot
            addBotMessage(botMessage);
            
            // Guardar en historial
            state.conversationHistory.push({
                role: 'assistant',
                content: botMessage
            });

            // Reproducir voz si está habilitada
            if (state.voiceEnabled) {
                speakText(botMessage);
            }
        } else {
            hideTypingIndicator();
            addBotMessage('Lo siento, hubo un error al procesar su mensaje. Por favor, intente nuevamente.');
        }
    } catch (error) {
        hideTypingIndicator();
        console.error('Error:', error);
        addBotMessage('Lo siento, no pude conectarme con el servidor. Por favor, verifique su conexión.');
    } finally {
        state.isProcessing = false;
        state.currentFile = null;
        filePreview.innerHTML = '';
    }
}

// Agregar mensaje del usuario
function addUserMessage(text, file) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message user';
    
    let fileInfo = '';
    if (file) {
        fileInfo = `<div class="file-attached"><i class="fas fa-file"></i> ${file.name}</div>`;
    }
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-header">
                <i class="fas fa-user"></i>
                <span>Usted</span>
            </div>
            <div class="message-text">${escapeHtml(text)}</div>
            ${fileInfo}
        </div>
    `;
    
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
}

// Agregar mensaje del bot
function addBotMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message bot';
    
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-header">
                <i class="fas fa-robot"></i>
                <span>Asistente Médico</span>
            </div>
            <div class="message-text">${escapeHtml(text)}</div>
        </div>
    `;
    
    chatContainer.appendChild(messageDiv);
    scrollToBottom();
}

// Indicador de escritura
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot';
    typingDiv.id = 'typingIndicator';
    
    typingDiv.innerHTML = `
        <div class="typing-indicator">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>
    `;
    
    chatContainer.appendChild(typingDiv);
    scrollToBottom();
}

function hideTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// Text-to-Speech - Voz atractiva y profesional
function speakText(text) {
    if (!state.voiceEnabled || !window.speechSynthesis) return;

    // Cancelar cualquier síntesis anterior
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configurar voz - buscar una voz femenina en español
    const voices = window.speechSynthesis.getVoices();
    const spanishVoice = voices.find(voice => 
        voice.lang.startsWith('es') && 
        (voice.name.includes('Female') || voice.name.includes('female') || 
         voice.name.includes('Mónica') || voice.name.includes('Paulina'))
    ) || voices.find(voice => voice.lang.startsWith('es'));

    if (spanishVoice) {
        utterance.voice = spanishVoice;
    }

    // Configurar parámetros de voz
    utterance.rate = 0.95; // Velocidad ligeramente más lenta para claridad
    utterance.pitch = 1.1; // Tono ligeramente más alto para voz femenina
    utterance.volume = 1.0; // Volumen completo

    window.speechSynthesis.speak(utterance);
}

// Cargar voces cuando estén disponibles
if (window.speechSynthesis) {
    window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
    };
}

// Toggle voz
function toggleVoice() {
    state.voiceEnabled = !state.voiceEnabled;
    voiceBtn.classList.toggle('muted');
    
    if (!state.voiceEnabled) {
        window.speechSynthesis.cancel();
        voiceBtn.innerHTML = '<i class="fas fa-volume-mute"></i>';
    } else {
        voiceBtn.innerHTML = '<i class="fas fa-volume-up"></i>';
    }
}

// Manejo de archivos
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Validar tamaño
    if (file.size > CONFIG.maxFileSize) {
        alert('El archivo es demasiado grande. Máximo 10MB.');
        fileInput.value = '';
        return;
    }

    // Validar tipo
    const extension = '.' + file.name.split('.').pop().toLowerCase();
    if (!CONFIG.allowedFileTypes.includes(extension)) {
        alert('Tipo de archivo no permitido. Use: PDF, Word o Excel.');
        fileInput.value = '';
        return;
    }

    state.currentFile = file;
    displayFilePreview(file);
}

function displayFilePreview(file) {
    const icon = getFileIcon(file.name);
    filePreview.innerHTML = `
        <div class="file-preview-item">
            <i class="${icon}"></i>
            <span>${file.name}</span>
            <i class="fas fa-times remove-file" onclick="removeFile()"></i>
        </div>
    `;
}

function removeFile() {
    state.currentFile = null;
    fileInput.value = '';
    filePreview.innerHTML = '';
}

function getFileIcon(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const icons = {
        'pdf': 'fas fa-file-pdf',
        'doc': 'fas fa-file-word',
        'docx': 'fas fa-file-word',
        'xls': 'fas fa-file-excel',
        'xlsx': 'fas fa-file-excel'
    };
    return icons[ext] || 'fas fa-file';
}

// Modal de contacto
function openContactModal() {
    contactModal.style.display = 'block';
    
    // Mostrar archivos adjuntos si hay
    const attachedFilesInfo = document.getElementById('attachedFilesInfo');
    if (state.currentFile) {
        attachedFilesInfo.innerHTML = `
            <strong>Archivo adjunto:</strong><br>
            <i class="${getFileIcon(state.currentFile.name)}"></i> ${state.currentFile.name}
        `;
    } else {
        attachedFilesInfo.innerHTML = '<em>No hay archivos adjuntos</em>';
    }

    // Pre-llenar el mensaje con el historial reciente
    const messageToDoctor = document.getElementById('messageToDoctor');
    if (state.conversationHistory.length > 0) {
        const lastMessages = state.conversationHistory.slice(-4);
        let summary = 'Resumen de la conversación:\n\n';
        lastMessages.forEach(msg => {
            const role = msg.role === 'user' ? 'Paciente' : 'Asistente';
            summary += `${role}: ${msg.content}\n\n`;
        });
        messageToDoctor.value = summary;
    }
}

function closeContactModal() {
    contactModal.style.display = 'none';
}

// Enviar formulario de contacto
async function submitContactForm(e) {
    e.preventDefault();
    
    showLoading();

    const formData = new FormData();
    formData.append('name', document.getElementById('patientName').value);
    formData.append('email', document.getElementById('patientEmail').value);
    formData.append('phone', document.getElementById('patientPhone').value);
    formData.append('urgency', document.getElementById('urgency').value);
    formData.append('message', document.getElementById('messageToDoctor').value);
    
    // Agregar archivo si existe
    if (state.currentFile) {
        formData.append('file', state.currentFile);
    }

    try {
        // Primero subir el archivo si existe
        let fileUrl = null;
        if (state.currentFile) {
            const uploadResponse = await fetch('php/upload.php', {
                method: 'POST',
                body: formData
            });
            const uploadData = await uploadResponse.json();
            if (uploadData.success) {
                fileUrl = uploadData.fileUrl;
            }
        }

        // Enviar email con Formspree
        const emailData = {
            name: document.getElementById('patientName').value,
            email: document.getElementById('patientEmail').value,
            phone: document.getElementById('patientPhone').value,
            urgency: document.getElementById('urgency').value,
            message: document.getElementById('messageToDoctor').value,
            fileUrl: fileUrl
        };

        const response = await fetch(CONFIG.formspreeEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(emailData)
        });

        hideLoading();

        if (response.ok) {
            alert('¡Mensaje enviado exitosamente al doctor! Recibirá una respuesta pronto.');
            closeContactModal();
            contactForm.reset();
            removeFile();
        } else {
            alert('Hubo un error al enviar el mensaje. Por favor, intente nuevamente.');
        }
    } catch (error) {
        hideLoading();
        console.error('Error:', error);
        alert('Error de conexión. Por favor, verifique su conexión a internet.');
    }
}

// Limpiar chat
function clearChat() {
    if (confirm('¿Está seguro de que desea limpiar el chat?')) {
        const welcome = document.querySelector('.welcome-message');
        chatContainer.innerHTML = '';
        if (welcome) {
            chatContainer.appendChild(welcome.cloneNode(true));
        }
        state.conversationHistory = [];
        window.speechSynthesis.cancel();
        
        setTimeout(() => {
            addBotMessage('Chat limpiado. ¿En qué más puedo ayudarle?');
        }, 500);
    }
}

// Utilidades
function scrollToBottom() {
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML.replace(/\n/g, '<br>');
}

function showLoading() {
    loadingOverlay.style.display = 'flex';
}

function hideLoading() {
    loadingOverlay.style.display = 'none';
}
