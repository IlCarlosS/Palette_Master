/**
 * Logica del Modal
 */
document.addEventListener('DOMContentLoaded', () => {
    const helpBtn = document.getElementById('help-btn');
    const modal = document.getElementById('help-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');

    function openModal() {
        // clases de Tailwind: 'hidden' para ocultar, 'flex' para mostrar y centrar
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }

    function closeModal() {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
    
    if (helpBtn) {
        helpBtn.addEventListener('click', openModal);
    }
    // Cerrar modal 
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }
    // Cerrar modal al hacer clic fuera del contenido
    if (modal) {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) {
                closeModal();
            }
        });
    }
    // Cerrar modal al presionar la tecla ESC
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeModal();
        }
    });
});