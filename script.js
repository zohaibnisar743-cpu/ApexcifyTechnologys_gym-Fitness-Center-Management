// --- CONFIG & STATE ---
const API_BASE_URL = 'http://127.0.0.1:8000/api';

const state = {
    user: null, 
    token: null,
    currentView: 'dashboard',
    theme: 'dark'
};

const DUMMY_DATA = {
    trainers: [
        { id: 1, name: "Sarah Connor", specialty: "HIIT & Cardio", rating: 4.9, image: "https://i.pravatar.cc/150?u=sarah" },
        { id: 2, name: "Marcus Wright", specialty: "Powerlifting", rating: 4.8, image: "https://i.pravatar.cc/150?u=marcus" },
        { id: 3, name: "Elena Gilbert", specialty: "Yoga & Pilates", rating: 5.0, image: "https://i.pravatar.cc/150?u=elena" },
        { id: 4, name: "John Wick", specialty: "MMA & Defense", rating: 4.9, image: "https://i.pravatar.cc/150?u=john" }
    ],
    classes: [
        { id: 1, name: "Morning HIIT", time: "08:00 AM", trainer: "Sarah Connor", level: "Intermediate", capacity: "15/20" },
        { id: 2, name: "Power Lifting", time: "10:30 AM", trainer: "Marcus Wright", level: "Advanced", capacity: "8/10" },
        { id: 3, name: "Vinyasa Flow", time: "05:00 PM", trainer: "Elena Gilbert", level: "Beginner", capacity: "18/25" },
        { id: 4, name: "MMA Basics", time: "07:00 PM", trainer: "John Wick", level: "All Levels", capacity: "12/20" }
    ],
    products: [
        { id: 1, name: "Whey Protein Isolate", price: "$59.99", image: "images/shop_1.png" },
        { id: 2, name: "Pre-Workout Power", price: "$34.99", image: "images/shop_2.png" },
        { id: 3, name: "BCAA Recovery", price: "$24.99", image: "images/shop_3.png" },
        { id: 4, name: "Gym Shaker 700ml", price: "$12.99", image: "images/shop_4.png" }
    ],
    activity: [
        { user: "David Smith", action: "checked in", time: "2 mins ago" },
        { user: "Emma Wilson", action: "booked Morning HIIT", time: "5 mins ago" },
        { user: "Admin", action: "updated Class Schedule", time: "15 mins ago" },
        { user: "John Wick", action: "uploaded New Diet Plan", time: "1h ago" }
    ]
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initNavigation();
    initTheme();
    renderAll();
});

// --- THEME ---
function initTheme() {
    const toggle = document.getElementById('theme-toggle');
    toggle.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', state.theme);
        toggle.querySelector('i').className = state.theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    });
}

// --- AUTHENTICATION ---
function initAuth() {
    const loginForm = document.getElementById('login-form');
    const authOverlay = document.getElementById('auth-overlay');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const role = document.getElementById('role-select').value;
        const username = loginForm.querySelector('input[type="text"]').value;
        const password = loginForm.querySelector('input[type="password"]').value;
        
        // Simulate Loading
        const btn = loginForm.querySelector('button');
        const originalText = btn.innerHTML;
        try {
            // Real Login Call to New Backend
            const response = await fetch(`${API_BASE_URL}/auth/login/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (!response.ok) throw new Error('Invalid credentials');

            const data = await response.json();
            state.token = data.access;
            
            // Get Profile
            const profileRes = await fetch(`${API_BASE_URL}/auth/profile/`, {
                headers: { 'Authorization': `Bearer ${state.token}` }
            });
            const profile = await profileRes.json();

            state.user = { 
                role: profile.role, 
                name: profile.username || 'Demo User'
            };

            authOverlay.style.display = 'none';
            updateUIForRole();
            switchView('dashboard');
            initCharts();
            renderAll(); 

            btn.innerHTML = originalText;
            btn.disabled = false;
        } catch (error) {
            alert('Login failed: ' + error.message + '. Please check if new backend is running.');
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });

    document.getElementById('logout-btn').addEventListener('click', () => {
        state.user = null;
        authOverlay.style.display = 'flex';
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelector('[data-view="dashboard"]').classList.add('active');
    });
}

function updateUIForRole() {
    const { role, name } = state.user;
    document.getElementById('display-name').textContent = name;
    document.getElementById('display-role').textContent = role.charAt(0).toUpperCase() + role.slice(1);
    document.getElementById('user-avatar-initials').textContent = name.split(' ').map(n => n[0]).join('');

    const trainerItem = document.getElementById('nav-trainers');
    if (trainerItem) trainerItem.style.display = role === 'trainer' ? 'none' : 'block';

    const addClassBtn = document.getElementById('add-class-btn');
    if (addClassBtn) addClassBtn.style.display = (role === 'admin' || role === 'trainer') ? 'block' : 'none';
}

// --- NAVIGATION ---
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link[data-view]');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const view = link.getAttribute('data-view');
            switchView(view);
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
}

function switchView(viewName) {
    document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
    let targetView = `view-${viewName}`;
    if (viewName === 'dashboard') targetView = `view-${state.user.role}-dashboard`;
    const viewEl = document.getElementById(targetView);
    if (viewEl) viewEl.classList.add('active');
    state.currentView = viewName;
}

// --- RENDERING ---
function renderAll() {
    renderTrainers();
    renderClasses();
    renderShop();
    renderActivity();
    renderChats();
}

function renderActivity() {
    const feed = document.getElementById('admin-activity-feed');
    if (!feed) return;
    feed.innerHTML = DUMMY_DATA.activity.map(a => `
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 15px; padding: 10px; background: var(--surface-light); border-radius: 12px;">
            <div class="avatar" style="width: 32px; height: 32px; font-size: 0.7rem;">${a.user[0]}</div>
            <div style="flex: 1;">
                <div style="font-size: 0.85rem;"><strong>${a.user}</strong> ${a.action}</div>
                <div class="text-muted" style="font-size: 0.7rem;">${a.time}</div>
            </div>
        </div>
    `).join('');
}

function renderShop() {
    const grid = document.getElementById('shop-grid');
    if (!grid) return;
    grid.innerHTML = DUMMY_DATA.products.map(p => `
        <div class="card" style="padding: 10px;">
            <img src="${p.image}" style="width: 100%; height: 150px; object-fit: cover; border-radius: 15px; margin-bottom: 10px;">
            <h4 style="font-size: 0.9rem; margin-bottom: 5px;">${p.name}</h4>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="text-primary" style="font-weight: 700;">${p.price}</span>
                <button class="icon-btn" style="width: 32px; height: 32px;"><i class="fas fa-plus"></i></button>
            </div>
        </div>
    `).join('');
}

function renderChats() {
    const list = document.getElementById('chat-list');
    if (!list) return;
    list.innerHTML = DUMMY_DATA.trainers.map(t => `
        <div style="padding: 1rem; display: flex; align-items: center; gap: 12px; cursor: pointer; transition: 0.3s;" onmouseover="this.style.background='var(--surface-light)'" onmouseout="this.style.background='transparent'">
            <img src="${t.image}" style="width: 40px; height: 40px; border-radius: 50%;">
            <div style="flex: 1;">
                <div style="font-weight: 600; font-size: 0.9rem;">${t.name}</div>
                <div class="text-muted" style="font-size: 0.75rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Hey, how was the workout?</div>
            </div>
            <div style="width: 8px; height: 8px; background: var(--primary); border-radius: 50%;"></div>
        </div>
    `).join('');
}

function renderTrainers() {
    const grid = document.getElementById('trainers-grid');
    if (!grid) return;
    grid.innerHTML = DUMMY_DATA.trainers.map(t => `
        <div class="card" style="padding: 1.5rem; text-align: center;">
            <img src="${t.image}" style="width: 100px; height: 100px; border-radius: 50%; margin-bottom: 1rem; border: 3px solid var(--primary); padding: 5px;">
            <h3 style="margin-bottom: 5px;">${t.name}</h3>
            <div class="text-primary" style="font-size: 0.9rem; margin-bottom: 15px; font-weight: 600;">${t.specialty}</div>
            <div style="display: flex; justify-content: center; gap: 15px; margin-bottom: 1.5rem;">
                <div style="text-align: center;"><div style="font-weight: 700;">${t.rating}</div><div class="text-muted" style="font-size: 0.7rem;">Rating</div></div>
                <div style="text-align: center;"><div style="font-weight: 700;">120+</div><div class="text-muted" style="font-size: 0.7rem;">Clients</div></div>
            </div>
            <button class="btn btn-outline" onclick="switchView('messages')">Message</button>
        </div>
    `).join('');
}

async function renderClasses() {
    const grid = document.getElementById('class-grid');
    if (!grid) return;

    let classes = [];

    if (state.token) {
        try {
            const res = await fetch(`${API_BASE_URL}/gym/classes/`, {
                headers: { 'Authorization': `Bearer ${state.token}` }
            });
            if (res.ok) {
                classes = await res.json();
            }
        } catch (e) { console.error("Failed to fetch classes", e); }
    }
    
    if (classes.length === 0) classes = DUMMY_DATA.classes; // Fallback if DB empty

    grid.innerHTML = classes.map(c => `
        <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                <div>
                    <h4 style="font-size: 1.2rem;">${c.name}</h4>
                    <span class="text-muted" style="font-size: 0.85rem;"><i class="fas fa-clock text-primary"></i> ${c.time || new Date(c.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
                <div style="padding: 5px 10px; background: rgba(var(--primary-rgb), 0.1); color: var(--primary); border-radius: 8px; font-size: 0.75rem; font-weight: 600;">
                    ${c.level || 'General'}
                </div>
            </div>
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 1.5rem; padding: 10px; background: var(--surface-light); border-radius: 12px;">
                <div class="avatar" style="width: 30px; height: 30px;">${(c.trainer_name || c.trainer)[0]}</div>
                <span style="font-size: 0.9rem; font-weight: 500;">${c.trainer_name || 'Assigned Trainer'}</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="text-muted" style="font-size: 0.85rem;">Spots: <strong>${c.capacity}</strong></span>
                <button class="btn btn-primary" style="width: auto; padding: 10px 20px;" onclick="enrollClass(${c.id})">Book Now</button>
            </div>
        </div>
    `).join('');
}

async function enrollClass(classId) {
    if (!state.token) return alert("Please login first");
    
    const btn = event.target;
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    btn.disabled = true;

    try {
        const res = await fetch(`${API_BASE_URL}/gym/classes/${classId}/enroll/`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        const data = await res.json();
        if (res.ok) {
            alert("Enrolled successfully! See you in class.");
            btn.innerHTML = '<i class="fas fa-check"></i> Booked';
            btn.classList.replace('btn-primary', 'btn-outline');
        } else {
            alert(data.error || "Enrollment failed");
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    } catch (e) { 
        alert("Connection error"); 
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

// --- CHARTS ---
function initCharts() {
    const chartDefaults = {
        color: state.theme === 'dark' ? '#888' : '#666',
        borderColor: 'rgba(255,255,255,0.1)'
    };

    // Admin Revenue Chart
    const revCtx = document.getElementById('revenueChart');
    if (revCtx) {
        new Chart(revCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Revenue',
                    data: [8000, 9500, 8800, 11000, 12450, 14000],
                    borderColor: '#ccff00',
                    backgroundColor: 'rgba(204, 255, 0, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    pointRadius: 4,
                    pointBackgroundColor: '#ccff00'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: chartDefaults.color } },
                    x: { grid: { display: false }, ticks: { color: chartDefaults.color } }
                }
            }
        });
    }

    // Member Macros Chart (New)
    const progCtx = document.getElementById('progressChart');
    if (progCtx) {
        new Chart(progCtx, {
            type: 'doughnut',
            data: {
                labels: ['Protein', 'Carbs', 'Fats'],
                datasets: [{
                    data: [40, 35, 25],
                    backgroundColor: ['#ccff00', '#2ed573', '#ff4757'],
                    borderWidth: 0,
                    hoverOffset: 10
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                    legend: { position: 'bottom', labels: { color: chartDefaults.color, padding: 20 } }
                }
            }
        });
    }
}
