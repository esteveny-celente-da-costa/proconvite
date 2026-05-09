// ============================================
// SISTEMA DE CONVITES - FRONT-END VERSION
// ============================================

// Inicializar dados padrão se estiver vazio
function initData() {
    if (!localStorage.getItem('users')) {
        const defaultUser = {
            id: 1,
            name: 'Administrador',
            email: 'admin@convite.com',
            username: 'admin',
            password: btoa('admin123')
        };
        localStorage.setItem('users', JSON.stringify([defaultUser]));
    }
    
    if (!localStorage.getItem('events')) {
        const defaultEvents = [{
            id: 1,
            title: 'Casamento de Isaac & Juliana',
            description: 'Venha celebrar este momento especial!',
            event_date: new Date(Date.now() + 7*86400000).toISOString().split('T')[0],
            event_time: '19:00',
            location: 'Salão Victória, Viana - Luanda',
            max_guests: 100,
            created_by: 1,
            created_at: new Date().toISOString()
        }];
        localStorage.setItem('events', JSON.stringify(defaultEvents));
    }
    
    if (!localStorage.getItem('guests')) {
        const defaultGuests = [{
            id: 1,
            event_id: 1,
            name: 'João Silva',
            email: 'joao@email.com',
            phone: '923456789',
            invitation_code: 'INV-' + Math.random().toString(36).substr(2, 8).toUpperCase(),
            status: 'pending',
            created_at: new Date().toISOString()
        }];
        localStorage.setItem('guests', JSON.stringify(defaultGuests));
    }
    
    if (!localStorage.getItem('checkins')) {
        localStorage.setItem('checkins', JSON.stringify([]));
    }
}

// Login
document.getElementById('loginForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    const user = users.find(u => (u.username === username || u.email === username) && atob(u.password) === password);
    
    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        window.location.href = 'dashboard.html';
    } else {
        const errorMsg = document.getElementById('errorMsg');
        errorMsg.innerText = 'Usuário ou senha inválidos! Use admin/admin123';
        errorMsg.style.display = 'block';
    }
});

// Gerar código único
function generateInvitationCode() {
    return 'INV-' + Math.random().toString(36).substr(2, 8).toUpperCase();
}

// Adicionar convidado
function addGuest(eventId, name, email, phone) {
    const guests = JSON.parse(localStorage.getItem('guests') || '[]');
    const newGuest = {
        id: Date.now(),
        event_id: eventId,
        name: name,
        email: email || '',
        phone: phone || '',
        invitation_code: generateInvitationCode(),
        status: 'pending',
        created_at: new Date().toISOString()
    };
    guests.push(newGuest);
    localStorage.setItem('guests', JSON.stringify(guests));
    
    // Atualizar contagem do evento
    updateEventGuestCount(eventId);
    
    return newGuest;
}

// Atualizar contagem de convidados do evento
function updateEventGuestCount(eventId) {
    const events = JSON.parse(localStorage.getItem('events') || '[]');
    const guests = JSON.parse(localStorage.getItem('guests') || '[]');
    const eventIndex = events.findIndex(e => e.id == eventId);
    if (eventIndex !== -1) {
        events[eventIndex].guest_count = guests.filter(g => g.event_id == eventId).length;
        localStorage.setItem('events', JSON.stringify(events));
    }
}

// Registrar check-in
function registerCheckin(guestId, userId) {
    const checkins = JSON.parse(localStorage.getItem('checkins') || '[]');
    checkins.push({
        id: Date.now(),
        guest_id: guestId,
        checkin_time: new Date().toISOString(),
        verified_by: userId
    });
    localStorage.setItem('checkins', JSON.stringify(checkins));
    return true;
}

// Verificar se convidado já fez check-in hoje
function hasCheckedToday(guestId) {
    const checkins = JSON.parse(localStorage.getItem('checkins') || '[]');
    const today = new Date().toDateString();
    return checkins.some(c => c.guest_id == guestId && new Date(c.checkin_time).toDateString() === today);
}

// Copiar código
function copyToClipboard(text) {
    navigator.clipboard.writeText(text);
    showToast('✅ Código copiado: ' + text);
}

// Toast notification
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.textContent = message;
    toast.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,0.85);color:white;padding:12px 24px;border-radius:50px;z-index:9999;animation:fadeOut 2s forwards;';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
}

// Inicializar
initData();

// Adicionar estilo para toast
const toastStyle = document.createElement('style');
toastStyle.textContent = `
    @keyframes fadeOut {
        0% { opacity: 1; transform: translateX(-50%) translateY(0); }
        70% { opacity: 1; }
        100% { opacity: 0; transform: translateX(-50%) translateY(-20px); visibility: hidden; }
    }
`;
document.head.appendChild(toastStyle);