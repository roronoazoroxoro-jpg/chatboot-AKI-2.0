# Asistente Médico Virtual

Sistema profesional de chatbot médico con integración de DeepSeek AI, text-to-speech, y gestión de archivos.

## 🌟 Características

- **Chatbot Inteligente**: Powered by DeepSeek AI para conversaciones naturales y contextuales
- **Voz Atractiva**: Text-to-Speech con voz femenina profesional en español
- **Gestión de Archivos**: Carga y envío de documentos médicos (PDF, Word, Excel)
- **Contacto Directo**: Integración con Formspree para enviar mensajes al doctor
- **Diseño Profesional**: Interfaz moderna, responsive y fácil de usar
- **Sistema Seguro**: Validación de archivos y manejo seguro de datos

## 📋 Requisitos

- XAMPP (Apache + PHP 7.4+)
- Navegador moderno (Chrome, Firefox, Edge)
- Cuenta de Formspree (gratuita)
- API Key de DeepSeek (ya configurada)

## 🚀 Instalación

1. **Copiar archivos a XAMPP**
   - Copiar la carpeta `AKI2.2` a `C:\xampp\htdocs\`

2. **Iniciar XAMPP**
   - Abrir el Panel de Control de XAMPP
   - Iniciar Apache

3. **Configurar Formspree**
   - Ir a https://formspree.io y crear una cuenta gratuita
   - Crear un nuevo formulario
   - Copiar el ID del formulario (ejemplo: `xyzabc123`)
   - Abrir `js/app.js` y reemplazar `YOUR_FORMSPREE_ID` con tu ID:
     ```javascript
     formspreeEndpoint: 'https://formspree.io/f/TU_ID_AQUI'
     ```

4. **Verificar permisos**
   - Asegurarse de que la carpeta `uploads/` tenga permisos de escritura

5. **Acceder a la aplicación**
   - Abrir navegador en: `http://localhost/AKI2.2/`

## 🎯 Uso

### Para Pacientes:

1. **Chat con el Asistente**
   - Escribir preguntas en el área de texto
   - Presionar Enter o clic en el botón de enviar
   - El asistente responderá con su voz atractiva

2. **Adjuntar Archivos**
   - Clic en "Adjuntar archivo"
   - Seleccionar documento (PDF, Word, Excel)
   - El archivo se puede enviar con el mensaje o contactar al doctor

3. **Contactar al Doctor**
   - Clic en "Contactar Doctor"
   - Llenar el formulario con datos personales
   - Seleccionar nivel de urgencia
   - Enviar (incluye historial de chat y archivos)

4. **Controles de Voz**
   - Clic en el ícono de volumen para activar/desactivar voz
   - La voz lee automáticamente las respuestas del asistente

### Para Administradores:

1. **Verificar Archivos Subidos**
   - Los archivos se guardan en `uploads/`
   - El log está en `uploads/uploads.log`

2. **Monitorear Log de PHP**
   - Verificar errores en XAMPP Control Panel → Logs

3. **Personalizar Respuestas**
   - Editar el prompt del sistema en `php/chat.php`
   - Ajustar el `systemPrompt` según necesidades

## 🔧 Configuración Avanzada

### Modificar Límites de Archivo
En `php/config.php`:
```php
define('MAX_FILE_SIZE', 10485760); // Cambiar tamaño máximo
define('ALLOWED_EXTENSIONS', ['pdf', 'doc', 'docx']); // Agregar/quitar tipos
```

### Cambiar Parámetros de AI
En `php/chat.php`:
```php
'temperature' => 0.7,  // 0.0 = más preciso, 1.0 = más creativo
'max_tokens' => 500,   // Longitud máxima de respuesta
```

### Personalizar Voz
En `js/app.js`:
```javascript
utterance.rate = 0.95;  // Velocidad (0.1 - 2.0)
utterance.pitch = 1.1;  // Tono (0.0 - 2.0)
utterance.volume = 1.0; // Volumen (0.0 - 1.0)
```

## 🎨 Personalización de Colores

En `css/styles.css`, modificar las variables CSS:
```css
:root {
    --primary-color: #2c3e50;
    --secondary-color: #3498db;
    --accent-color: #1abc9c;
    /* ... más colores */
}
```

## 📱 Responsive

El diseño es completamente responsive y se adapta a:
- 💻 Desktop (900px+)
- 📱 Tablets (768px - 899px)
- 📱 Móviles (< 768px)

## 🔒 Seguridad

- ✅ Validación de tipos de archivo
- ✅ Límite de tamaño de archivos
- ✅ Sanitización de inputs
- ✅ Protección de archivos sensibles (.htaccess)
- ✅ API Key almacenada en backend

## 🐛 Solución de Problemas

### El chat no responde
- Verificar que Apache esté corriendo en XAMPP
- Revisar la API Key de DeepSeek en `php/config.php`
- Ver logs de PHP en XAMPP

### La voz no funciona
- Verificar que el navegador soporte Web Speech API
- Activar permisos de audio en el navegador
- Probar en Chrome (mejor compatibilidad)

### No se pueden subir archivos
- Verificar permisos de la carpeta `uploads/`
- Revisar límites de PHP en XAMPP (upload_max_filesize)
- Ver logs en `uploads/uploads.log`

### Formspree no envía emails
- Verificar el ID de Formspree en `js/app.js`
- Confirmar email en Formspree
- Revisar límite de emails gratuitos (50/mes)

## 📞 Soporte

Para soporte técnico:
1. Revisar este README
2. Verificar logs de XAMPP
3. Consultar documentación de DeepSeek: https://platform.deepseek.com/docs
4. Consultar documentación de Formspree: https://help.formspree.io/

## 📄 Licencia

Este proyecto es de uso comercial. Todos los derechos reservados.

## 🎉 Créditos

- **AI**: DeepSeek API
- **Email**: Formspree
- **Iconos**: Font Awesome
- **Desarrollo**: Sistema profesional listo para producción

---

¡Disfrute de su Asistente Médico Virtual profesional! 🏥✨
