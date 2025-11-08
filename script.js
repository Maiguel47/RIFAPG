document.addEventListener('DOMContentLoaded', () => {
    // --- 1. DATOS CRÍTICOS Y VARIABLES ---
    const NEQUI_NUMBER = '3112942490';
    const DRAW_DATE = new Date('December 16, 2025 22:00:00').getTime(); // 16 de diciembre
    
    // Simulación de "Base de Datos" (Números inicialmente reservados)
    // Para marcar un número como NO DISPONIBLE, lo añades aquí.
    // Ej: ['05', '18', '99']
    let reservedNumbers = []; // ¡Comienza vacío!
    
    // Variables para el Ticket
    let lastReservedData = { name: '', id: '', number: '' };

    // --- 2. GENERACIÓN Y ESTADO DE NÚMEROS ---

    const numbersGrid = document.getElementById('numbers-grid');

    function generateNumbersGrid() {
        numbersGrid.innerHTML = ''; // Limpiar
        for (let i = 0; i <= 99; i++) {
            const number = String(i).padStart(2, '0');
            const isReserved = reservedNumbers.includes(number);
            
            const cell = document.createElement('div');
            cell.textContent = number;
            cell.classList.add('number-cell');
            
            if (isReserved) {
                cell.classList.add('reserved');
            } else {
                cell.classList.add('available');
                cell.onclick = () => selectNumber(number);
            }
            numbersGrid.appendChild(cell);
        }
    }

    function selectNumber(number) {
        // Rellenar el campo de número elegido automáticamente
        document.getElementById('chosen_number').value = number;
        
        // Efecto visual (opcional: resaltar el seleccionado si es complejo)
        alert(`¡Has seleccionado el número ${number}! Completa el formulario para reservarlo.`);
        
        // Scroll al formulario
        document.getElementById('form-section').scrollIntoView({ behavior: 'smooth' });
    }

    // --- 3. CONTADOR DE TIEMPO ---

    function startCountdown() {
        const countdownElement = document.getElementById('countdown');

        const updateCountdown = () => {
            const now = new Date().getTime();
            const distance = DRAW_DATE - now;

            // Cálculos de tiempo para días, horas, minutos y segundos
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            // Muestra el resultado
            countdownElement.innerHTML = `${days}d ${hours}h ${minutes}m ${seconds}s`;

            // Si la cuenta atrás ha terminado
            if (distance < 0) {
                clearInterval(interval);
                countdownElement.innerHTML = "¡SORTEO EN CURSO!";
            }
        };

        // Actualizar el contador cada 1 segundo
        const interval = setInterval(updateCountdown, 1000);
        updateCountdown(); // Llamar inmediatamente para evitar retraso inicial
    }

    // --- 4. MANEJO DEL FORMULARIO DE RESERVA ---

    document.getElementById('reservation-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('full_name').value.trim();
        const idCard = document.getElementById('id_card').value.trim();
        const chosenNumber = document.getElementById('chosen_number').value.trim().padStart(2, '0');
        
        // Validación rápida
        if (reservedNumbers.includes(chosenNumber)) {
            alert(`El número ${chosenNumber} ya fue reservado. Por favor, elige otro.`);
            return;
        }

        // 1. Marcar como reservado localmente (Simulación de DB)
        // En un escenario real con BD, aquí se haría la llamada API
        reservedNumbers.push(chosenNumber);
        generateNumbersGrid(); // Actualiza la grilla
        
        // 2. Guardar datos para el ticket y WhatsApp
        lastReservedData = { name: fullName, id: idCard, number: chosenNumber };

        // 3. Mostrar el mini-ticket y proceder al pago
        showTicketModal(lastReservedData);
        
        // 4. Actualizar el botón de WhatsApp con el número elegido
        updateWhatsAppButton(lastReservedData);

        // Opcional: Limpiar el formulario después de la "reserva"
        e.target.reset();
        
        // Moverse a la sección de pago
        document.getElementById('payment-section').scrollIntoView({ behavior: 'smooth' });

        alert(`¡${chosenNumber} reservado! Procede con el pago en la siguiente sección.`);
    });
    
    // --- 5. LÓGICA DE PAGO Y WHATSAPP ---

    window.copyNequiNumber = function() {
        navigator.clipboard.writeText(NEQUI_NUMBER)
            .then(() => {
                alert('¡Número Nequi copiado: ' + NEQUI_NUMBER + '!');
            })
            .catch(err => {
                console.error('Error al copiar: ', err);
                alert('Error al copiar. Número: ' + NEQUI_NUMBER);
            });
    }
    
    function updateWhatsAppButton(data) {
        const whatsappBtn = document.getElementById('whatsapp-btn');
        const encodedNumber = encodeURIComponent(data.number);
        const encodedName = encodeURIComponent(data.name);
        
        // Mensaje predefinido simplificado (con tu requerimiento)
        const whatsappMessage = `Hola, acabo de reservar el número ${encodedNumber} para la rifa y adjunto el comprobante. Mi nombre completo es: ${encodedName}`;
        
        const whatsappLink = `https://wa.me/57${NEQUI_NUMBER}?text=${whatsappMessage}`;
        whatsappBtn.onclick = () => window.open(whatsappLink, '_blank');
        whatsappBtn.textContent = `👉 Enviar Comprobante de ${data.number} (WhatsApp)`;
    }

    // --- 6. FUNCIÓN DE MINI-TICKET ---
    
    function showTicketModal(data) {
        document.getElementById('ticket-number').textContent = data.number;
        document.getElementById('ticket-name').textContent = data.name;
        document.getElementById('ticket-id').textContent = data.id;
        document.getElementById('ticket-modal').classList.remove('hidden');
    }

    // --- INICIALIZACIÓN ---
    startCountdown();
    generateNumbersGrid();
    updateWhatsAppButton({ number: 'XX', name: 'Tu Nombre' }); // Estado inicial
});