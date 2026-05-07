# Palette Master 🎨
Es una herramienta web de alto rendimiento diseñada para creativos y desarrolladores que necesitan extraer la esencia cromática de una imagen. A diferencia de otros generadores, esta aplicación no solo extrae los colores dominantes, sino que utiliza algoritmos de manipulación de color para expandir las posibilidades de diseño mediante esquemas automáticos.

## Características Principales
- Extracción de Paleta Dominante: Utiliza la potencia de Color Thief para analizar los píxeles de cualquier imagen (hasta 15MB) y devolver los tonos más representativos.
- Generación de Esquemas Inteligentes: Gracias a la integración con Chroma.js, la aplicación genera automáticamente 4 variaciones basadas en la teoría del color: *Complementaria, Secundaria, Invertida y Triádica*
- Gestión de Archivos Intuitiva: Soporte para Drag & Drop y selección de archivos tradicional, con validación de tamaño y formato en tiempo real.
- Exportación Directa: Permite copiar y descargar los códigos de color en formato .txt, facilitando la transición del flujo de trabajo de la inspiración a la producción.
- Interfaz Moderna y Responsiva: Construida con Tailwind CSS, ofreciendo una experiencia fluida, limpia y adaptada a cualquier dispositivo.

## Stack Tecnológico
| Tecnología        | Uso                                                               |
|-------------------|-------------------------------------------------------------------|
| JavaScript (ES6+) | Lógica central, manipulación del DOM y procesamiento de imágenes. |
| Tailwind CSS      | Sistema de diseño, layout responsivo y estilos modernos.          |
| Color Thief       | Motor de extracción de colores dominantes.                        |
| Chroma.js         | Manipulación matemática de colores y generación de esquemas.      |
| HTML5 & CSS3      | Estructura semántica y animaciones personalizadas.                |

## Estructura del Proyecto
La arquitectura del proyecto se divide de forma modular para facilitar su mantenimiento:
- **index.html:** Estructura principal y contenedores dinámicos para los esquemas.
- **app.js:** El núcleo de la aplicación. Gestiona la lógica de carga de imágenes, la interacción con las APIs de color y la exportación de resultados.
- **modal.js:** Control de la lógica de ventanas emergentes y visualización detallada.
- **style.css:** Estilos personalizados que complementan las utilidades de Tailwind.

## Instalación y Uso
1. Clona este repositorio.
2. Abre el archivo index.html en tu navegador favorito (no requiere servidor backend ya que todo el procesamiento ocurre en el Client-Side).
3. Sube una imagen y ¡listo! Tu paleta estará disponible al instante.

### Desarrollador
*Carlos Solis - Desarrollo y Diseño Web*
