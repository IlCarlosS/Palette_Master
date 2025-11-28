/**
 * carga de imágenes, extracción de paleta (Color Thief)
 * generación de esquemas de color (Chroma.js).
 * exportacion de resultado a archivo .txt
 */

// Referencias a los elementos del DOM
const dropzone = document.getElementById('dropzone');
const imageUpload = document.getElementById('image-upload');
const imagePreview = document.getElementById('image-preview');
const uploadBtn = document.getElementById('upload-btn');
const getPaletteBtn = document.getElementById('get-palette-btn');
const mainPaletteDiv = document.getElementById('main-palette');
const defaultContent = document.getElementById('default-content');
//contenedores de esquemas
const complementaryPaletteDiv = document.getElementById('complementary-palette');
const secondaryPaletteDiv = document.getElementById('secondary-palette');
const invertedPaletteDiv = document.getElementById('inverted-palette');
const triadicPaletteDiv = document.getElementById('triadic-palette'); 
//titulos de esquemas
const complementaryTitle = document.getElementById('complementary-title');
const secondaryTitle = document.getElementById('secondary-title');
const invertedTitle = document.getElementById('inverted-title');
const triadicTitle = document.getElementById('triadic-title');
//toast
const toastNotification = document.getElementById('toast-notification');
const toastMessage = document.getElementById('toast-message');
let toastTimeout;
//almacenar el objeto de imagen y la paleta extraída
let uploadedImage = null;
let dominantPalette = [];
// Instancia de Color Thief
const colorThief = new ColorThief();
//limite tamaño de archivo
const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024;

// --- FUNCIONES DE UTILIDAD ---
/**
 * Convierte un array de color RGB [r, g, b] a su representación HEX #RRGGBB.
 * @param {number[]} rgb - Array [r, g, b]
 * @returns {string} Código HEX.
 */
function rgbToHex(rgb) {
    return "#" + ((1 << 24) + (rgb[0] << 16) + (rgb[1] << 8) + rgb[2]).toString(16).slice(1).toUpperCase();
}

/**
 * Crea y añade una caja de color a un contenedor específico.
 * @param {string} hexCode - El código HEX del color.
 * @param {HTMLElement} container - El contenedor donde se añadirá la caja.
 */
function createColorBox(hexCode, container) {
    // Crea el contenedor de la caja
    const box = document.createElement('div');
    box.className = 'color-box h-20 rounded-lg flex items-end justify-center p-1 cursor-pointer';
    box.style.backgroundColor = hexCode;
    
    // Calcula la luminancia para determinar el color del texto
    const luminance = chroma(hexCode).luminance();
    const textColor = luminance > 0.5 ? 'text-gray-900' : 'text-gray-100'; // Texto oscuro si es claro, claro si es oscuro

    // Crea el texto del código HEX
    const text = document.createElement('span');
    text.className = `text-xs font-semibold ${textColor} bg-black bg-opacity-30 rounded-md px-2 py-0.5`;
    text.textContent = hexCode;

    box.appendChild(text);
    container.appendChild(box);
    
    //funcionalidad de copiar al hacer click
    box.addEventListener('click', () => {
        navigator.clipboard.writeText(hexCode).then(() => {
            showToast(`Copiado: ${hexCode}`, 'info'); 
        }).catch(err => {
            console.error('Error al copiar:', err);
            // Mostrar un toast de error si falla
            showToast('Error al copiar el código.', 'error');
        });
    });
}

/**
 * Muestra la paleta de colores extraída por Color Thief en la UI.
 * @param {number[][]} palette - Array de colores en formato RGB.
 */
function displayPalette(palette) {
    mainPaletteDiv.innerHTML = ''; // Limpia
    
    // Si la paleta tiene menos de 4 colores se ajusta el grid para centrarlos
    const numColors = palette.length;
    let gridClass = 'grid-cols-4';
    if (numColors === 1) gridClass = 'grid-cols-1';
    else if (numColors === 2) gridClass = 'grid-cols-2';
    else if (numColors === 3) gridClass = 'grid-cols-3';

    //UI clases del contenedor principal
    mainPaletteDiv.className = `grid gap-4 mb-8 min-h-[5rem] border p-4 rounded-lg bg-white ${gridClass}`;

    palette.forEach(rgb => {
        const hex = rgbToHex(rgb);
        createColorBox(hex, mainPaletteDiv);
    });
}

/**
 * genera el color complementario y 3 variaciones de brillo/saturación.
 * @param {string} baseHex - Código HEX base.
 * @returns {string[]} Array con 4 colores del esquema complementario.
 */
function getComplementary(baseHex) {
    const complementaryColor = chroma(baseHex).set('hsl.h', '+180');
    
    // generar 4 variaciones: el color complementario, uno más claro, uno más oscuro, y uno desaturado.
    const colors = [
        complementaryColor.hex().toUpperCase(),
        complementaryColor.brighten(1).hex().toUpperCase(),
        complementaryColor.darken(1).hex().toUpperCase(),
        complementaryColor.saturate(0.5).hex().toUpperCase()
    ];
    return colors;
}

/*Genera el esquema triádico.*/
function getTriadic(baseHex) {
    const color1 = chroma(baseHex).set('hsl.h', '+120').hex().toUpperCase();
    const color2 = chroma(baseHex).set('hsl.h', '+240').hex().toUpperCase();
    return [color1, color2];
}

/*Genera el esquema secundario (análogo).*/
function getSecondary(baseHex) {
    const color1 = chroma(baseHex).set('hsl.h', '+30').hex().toUpperCase();
    const color2 = chroma(baseHex).set('hsl.h', '-30').hex().toUpperCase();
    return [color1, color2];
}

/**
 * Genera el color invertido y 3 variaciones de luminosidad/saturación.
 * @param {string} baseHex - Código HEX base.
 * @returns {string[]} Array con 4 colores del esquema invertido.
 */
function getInverted(baseHex) {
    const [r, g, b] = chroma(baseHex).rgb();
    const invertedRgb = [255 - r, 255 - g, 255 - b];
    const invertedColor = chroma(invertedRgb);

    // Generar 4 variaciones basadas en el color invertido, puro, brillante, oscuro, saturado
    const colors = [
        invertedColor.hex().toUpperCase(),
        invertedColor.brighten(1).hex().toUpperCase(),
        invertedColor.darken(1).hex().toUpperCase(),
        invertedColor.desaturate(0.5).hex().toUpperCase()
    ];
    return colors;
}

/**
 * Recopila todos los colores mostrados en la UI y genera un archivo de texto descargable.
 */
function generateTxtFile() {
    //almacenar todas las líneas de texto
    const exportData = [];
    
    //los contenedores a exportar
    const containers = [
        { id: 'main-palette', title: 'Paleta Principal (Extraída de la Imagen)' },
        { id: 'complementary-palette', title: 'Esquema Complementario' },
        { id: 'triadic-palette', title: 'Esquema Triádico' },
        { id: 'secondary-palette', title: 'Esquema Secundario (Análogo)' },
        { id: 'inverted-palette', title: 'Esquema Invertido' }
    ];

    containers.forEach(item => {
        const container = document.getElementById(item.id);
        
        // El contenedor debe ser visible para ser exportado
        if (!container.classList.contains('hidden')) {
            const colorBoxes = container.querySelectorAll('.color-box');
            
            // Si hay colores, añadir el título y los códigos HEX
            if (colorBoxes.length > 0) {
                exportData.push(`\n--- ${item.title.toUpperCase()} ---\n`);
                
                colorBoxes.forEach(box => {
                    // El código HEX está almacenado en el texto interno de la caja
                    const hexCode = box.querySelector('span').textContent;
                    exportData.push(hexCode);
                });
            }
        }
    });

    if (exportData.length === 0) {
        alert("No hay colores para exportar. Por favor, obtén una paleta primero.");
        return;
    }

    //Crear el contenido del archivo de texto
    const fileContent = 
        "*** Palette Master - Exportación de Colores ***\n\n" +
        "Fecha de Exportación: " + new Date().toLocaleString() + "\n" +
        exportData.join('\n'); //saltos de línea

    //Crear y descargar el Blob (archivo)
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    // Crear un enlace temporal para iniciar la descarga
    const a = document.createElement('a');
    a.href = url;
    a.download = 'palette-master-export.txt';
    
    // Simular el click y limpiar
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url); // Liberar el recurso
    showToast('Archivo de colores (.txt) generado y descargado.', 'success');
}

/**
 * Muestra una notificación temporal (toast).
 * @param {string} message - El texto a mostrar.
 * @param {string} type - 'success' o 'info'.
 */
function showToast(message, type = 'info') {
    clearTimeout(toastTimeout);

    // Definir estilos basados en el tipo
    let bgColor, textColor;
    if (type === 'success') {
        bgColor = 'bg-green-600';
        textColor = 'text-white';
    } else { // info (para copiado)
        bgColor = 'bg-gray-800';
        textColor = 'text-white';
    }

    //estilos y mensaje
    toastNotification.className = `fixed bottom-5 right-5 z-[999] p-4 rounded-lg shadow-lg text-sm transition-opacity duration-300 pointer-events-none ${bgColor} ${textColor}`;
    toastMessage.textContent = message;
    
    //Mostrar el toast
    toastNotification.classList.remove('opacity-0');
    toastNotification.classList.add('opacity-100');

    //ocultar el toast después de 3 segundos
    toastTimeout = setTimeout(() => {
        toastNotification.classList.remove('opacity-100');
        toastNotification.classList.add('opacity-0');
    }, 3000);
}

/**
 * Redimensiona una imagen a un tamaño máximo usando Canvas y devuelve su Data URL.
 * @param {Image} img El objeto Image cargado.
 * @param {number} max_size tamaño máximo para el lado más largo.
 * @returns {string} URL de la imagen redimensionada.
 */
function resizeImage(img, max_size = 1024) {
    let width = img.width;
    let height = img.height;

    // Calcular las nuevas dimensione
    if (width > height) {
        if (width > max_size) {
            height *= max_size / width;
            width = max_size;
        }
    } else {
        if (height > max_size) {
            width *= max_size / height;
            height = max_size;
        }
    }

    //crearel elemento Canvas
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    
    //Dibujar la imagen redimensionada
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);

    //imagen como Data URL
    return canvas.toDataURL('image/jpeg', 0.8); 
}


// --- MANEJO DE IMAGENES (Carga y Previsualización) ---
/**
 * Maneja la lógica de previsualización y almacena la imagen.
 * @param {File} file - El objetode la imagen.
 */
function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
        showToast('Por favor, sube un archivo de imagen válido (png, jpg, svg).', 'error');
        return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
        showToast(`El archivo es demasiado grande (${(file.size / 1024 / 1024).toFixed(1)} MB). Límite: 15 MB.`, 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {

            //redimension imagen a 1024px para evitar fallos de memoria
            const resizedDataUrl = resizeImage(img, 1024);
            
            //objeto Image con la imagen redimensionada
            const resizedImg = new Image();
            resizedImg.onload = () => {
                uploadedImage = resizedImg; //versión redimensionada
                
                //Ocultar el contenido por defecto
                defaultContent.classList.add('hidden');
                dropzone.classList.remove('p-6'); 
                dropzone.classList.add('p-0'); 

                //Actualizar previsualización con la imagen redimensionada
                imagePreview.style.backgroundImage = `url(${resizedDataUrl})`;
                imagePreview.classList.remove('hidden');

                //Habilitar los botones de acción
                getPaletteBtn.disabled = false;
                showToast('Imagen cargada y optimizada para el procesamiento.', 'success');
            };
            resizedImg.src = resizedDataUrl;
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}


// --- EXTRACCIÓN DE LA PALETA ---
function extractAndDisplayPalette() {
    if (!uploadedImage) {
        alert('Por favor, primero sube una imagen.');
        return;
    }
    try {
        //Obtener la paleta de colores
        //La función getPalette devuelve un array de arrays [r, g, b]
        dominantPalette = colorThief.getPalette(uploadedImage, 8);
        
        //paleta principal en la UI
        displayPalette(dominantPalette);

        //Habilitar el botón de exportación
        document.getElementById('generate-txt-btn').disabled = false;
        
    } catch (error) {
        console.error("Error al extraer la paleta:", error);
        alert('Hubo un error al procesar la imagen. Asegúrate de que sea una imagen válida y que esté completamente cargada.');
    }
}

/* Genera y muestra los esquemas de color adicionales basados en las selecciones.*/
function generateAndDisplaySchemes() {
    const schemeContainers = [
        { div: complementaryPaletteDiv, title: complementaryTitle, func: getComplementary, scheme: 'complementary' },
        { div: triadicPaletteDiv, title: triadicTitle, func: getTriadic, scheme: 'triadic' },
        { div: secondaryPaletteDiv, title: secondaryTitle, func: getSecondary, scheme: 'secondary' },
        { div: invertedPaletteDiv, title: invertedTitle, func: getInverted, scheme: 'inverted' },
    ];

    //Obtener el color base (el primer color dominante de Color Thief)
    if (!dominantPalette || dominantPalette.length === 0) return;
    const baseHex = rgbToHex(dominantPalette[0]);

    //checkboxes de esquema
    const schemeCheckboxes = document.querySelectorAll('input[name="scheme"]:checked');
    const selectedSchemes = Array.from(schemeCheckboxes).map(cb => cb.value);

    //Iterar sobre todos los contenedores
    schemeContainers.forEach(container => {
        const isSelected = selectedSchemes.includes(container.scheme);
        
        container.div.innerHTML = ''; // Limpiar el contenido
        container.div.className = 'grid grid-cols-4 gap-4 mb-8 min-h-[5rem] p-4 rounded-lg bg-white'; 

        if (isSelected) {
            //ttulo y contenedor
            container.title.classList.remove('hidden');
            container.div.classList.remove('hidden');

            //Generar colores
            const newColors = container.func(baseHex);
            
            if (container.scheme === 'triadic' || container.scheme === 'secondary') {
                container.div.className = 'grid grid-cols-3 gap-4 mb-8 min-h-[5rem] p-4 rounded-lg bg-white';
                createColorBox(newColors[0], container.div);// Renderizar: Color 1
                createColorBox(baseHex, container.div);// Renderizar: Color Base
                createColorBox(newColors[1], container.div);// Renderizar: Color 2
            } else {
                newColors.forEach(hex => {
                    createColorBox(hex, container.div);
                 });
                container.div.className = 'grid grid-cols-4 gap-4 mb-8 min-h-[5rem] p-4 rounded-lg bg-white';
            }
            
        } else {
            // Ocultar si no está seleccionado
            container.title.classList.add('hidden');
            container.div.classList.add('hidden');
        }
    });
}


// --- INICIALIZACIÓN Y EVENT LISTENERS ---
function extractAndDisplayPalette() {
    if (!uploadedImage) {
        alert('Por favor, primero sube una imagen.');
        return;
    }

    try {
        // La función getPalette devuelve un array de arrays [r, g, b]
        dominantPalette = colorThief.getPalette(uploadedImage, 8); 
        //Mostrar la paleta principal en la UI
        displayPalette(dominantPalette);
        //Generar y mostrar los esquemas adicionales
        generateAndDisplaySchemes();
        // Habilitar el botón de exportación
        document.getElementById('generate-txt-btn').disabled = false;
        
    } catch (error) {
        console.error("Error al extraer la paleta:", error);
        alert('Hubo un error al procesar la imagen. Asegúrate de que sea una imagen válida y que esté completamente cargada.');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    
    //carga de imagen por Button (click en el area o button de subir)
    dropzone.addEventListener('click', () => {
        imageUpload.click();
    });
    uploadBtn.addEventListener('click', (e) => {
        e.preventDefault();
        imageUpload.click();
    });

    imageUpload.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    });

    //Drag and Drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, preventDefaults, false);
    });

    //resaltar el dropzone al arrastrar
    ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => dropzone.classList.add('border-indigo-600'), false);
    });
    ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, () => dropzone.classList.remove('border-indigo-600'), false);
    });

    dropzone.addEventListener('drop', (e) => {
        let dt = e.dataTransfer;
        let files = dt.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    }, false);

    const schemeCheckboxes = document.querySelectorAll('input[name="scheme"]');
    schemeCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            //solo regenerar si ya hay una paleta cargada
            if (dominantPalette && dominantPalette.length > 0) {
                generateAndDisplaySchemes();
            }
        });
    });

    //Funcion auxiliar para prevenir comportamiento por defecto
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    //Boton para obtener la paleta
    getPaletteBtn.addEventListener('click', extractAndDisplayPalette);

    //Boton para generar el archivo .txt
    const generateTxtBtn = document.getElementById('generate-txt-btn');
    if (generateTxtBtn) {
        generateTxtBtn.addEventListener('click', generateTxtFile);
    }
});