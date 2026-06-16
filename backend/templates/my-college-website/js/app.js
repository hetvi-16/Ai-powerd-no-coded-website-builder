/* ==========================================================================
   NEXUS UNIVERSITY CORE CORE EVENT & ACTION ENGINE
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    // Dissolve Preloader
    const preloader = document.getElementById('global-loader');
    if (preloader) {
        preloader.style.opacity = '0';
        setTimeout(() => preloader.style.display = 'none', 400);
    }

    // Initialize Theme Switcher
    const themeToggleBtn = document.getElementById('themeEngineTrigger');
    if (localStorage.getItem('nexus-theme') === 'dark') {
        document.body.classList.add('dark-theme');
        updateThemeIcon(true);
    }

    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark-theme');
            localStorage.setItem('nexus-theme', isDark ? 'dark' : 'light');
            updateThemeIcon(isDark);
            showNotification('Theme configuration updated successfully.');
        });
    }

    // Trigger Number Counter Interpolation Engines
    initializeCounters();

    // Render Database Submissions if Table Exists
    if (document.getElementById('live-storage-target-row')) {
        renderApplicationLedger();
    }

    // Attach Interactive Click Response Event Handlers to generic operational buttons
    attachInteractiveButtonResponses();
});

function updateThemeIcon(isDark) {
    const icon = document.getElementById('themeEngineTrigger')?.querySelector('i');
    if (icon) {
        icon.className = isDark ? "fa-solid fa-sun text-warning" : "fa-solid fa-moon";
    }
}

// Global Notification Toast System
function showNotification(message) {
    const toast = document.createElement('div');
    toast.className = "fixed bottom-5 right-5 bg-blue-900 text-white px-6 py-3 rounded-xl shadow-2xl text-sm font-medium z-50 animate-bounce";
    toast.innerHTML = `<i class="fa-solid fa-circle-check text-green-400 me-2"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3500);
}

// Button Click Event Tracking Infrastructure
function attachInteractiveButtonResponses() {
    document.querySelectorAll('.btn, .course-btn, .action-trigger').forEach(btn => {
        if (!btn.hasAttribute('data-bs-toggle') && !btn.hasAttribute('data-bs-dismiss') && !btn.getAttribute('type') === 'submit') {
            btn.addEventListener('click', (e) => {
                const btnText = btn.innerText.trim() || "Action Command";
                showNotification(`Executed Operation: "${btnText}"`);
            });
        }
    });
}

// Numerical Counter Metrics Loop
function initializeCounters() {
    document.querySelectorAll('.counter-node').forEach(counter => {
        const target = +counter.getAttribute('data-target');
        const increment = target / 50;
        const update = () => {
            const currentVal = +counter.innerText;
            if (currentVal < target) {
                counter.innerText = Math.ceil(currentVal + increment);
                setTimeout(update, 25);
            } else {
                counter.innerText = target;
            }
        };
        update();
    });
}

// Live Grid Catalog Program Filter Logic
function filterCatalog(category, element) {
    // Update active filter button styling
    if (element) {
        document.querySelectorAll('.filter-pill-btn').forEach(btn => {
            btn.classList.remove('bg-blue-600', 'text-white');
            btn.classList.add('bg-slate-200', 'text-slate-800');
        });
        element.classList.remove('bg-slate-200', 'text-slate-800');
        element.classList.add('bg-blue-600', 'text-white');
    }

    document.querySelectorAll('.catalog-item').forEach(item => {
        if (category === 'all' || item.getAttribute('data-cat') === category) {
            item.style.display = 'block';
            item.classList.add('animate-fade-in');
        } else {
            item.style.display = 'none';
        }
    });
}

// LocalStorage Persistence Admissions Controller
function executeAdmissionWrite(event) {
    event.preventDefault();
    const record = {
        name: document.getElementById('adm-name').value,
        email: document.getElementById('adm-email').value,
        course: document.getElementById('adm-course').value,
        status: 'Under Verification Matrix Audit'
    };

    const currentRecords = JSON.parse(localStorage.getItem('nexus_applications')) || [];
    currentRecords.push(record);
    localStorage.setItem('nexus_applications', JSON.stringify(currentRecords));

    // Bootstrap hide utility override call
    const modalEl = document.getElementById('admissionModalEngine');
    const modalInstance = bootstrap.Modal.getInstance(modalEl);
    if (modalInstance) modalInstance.hide();

    showNotification('Admission profile securely generated and written to LocalStorage.');
    document.getElementById('modalAdmissionForm').reset();
    
    // Redirect if not on home to show result dashboard entries immediately
    if (document.getElementById('live-storage-target-row')) {
        renderApplicationLedger();
    } else {
        window.location.href = "index.html#portal-section";
    }
}

function renderApplicationLedger() {
    const targetTableBody = document.getElementById('live-storage-target-row');
    if (!targetTableBody) return;
    targetTableBody.innerHTML = '';

    const records = JSON.parse(localStorage.getItem('nexus_applications')) || [];

    if (records.length === 0) {
        targetTableBody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">No registration profiles stored in browser container. Use the Apply button to submit mock data.</td></tr>`;
        return;
    }

    records.forEach(item => {
        const row = `<tr class="border-b dark:border-slate-700">
            <td class="px-4 py-3 font-medium">${item.name}</td>
            <td class="px-4 py-3 text-muted">${item.email}</td>
            <td class="px-4 py-3 text-sm">${item.course}</td>
            <td class="px-4 py-3"><span class="badge bg-warning text-dark px-2 py-1.5">${item.status}</span></td>
        </tr>`;
        targetTableBody.insertAdjacentHTML('beforeend', row);
    });
}

// Lightbox Photo Viewer Framework Controls
function triggerLightbox(imageSrc) {
    const viewer = document.getElementById('customLightboxViewport');
    const viewerImage = document.getElementById('lightboxTargetImage');
    if (viewer && viewerImage) {
        viewerImage.src = imageSrc;
        viewer.classList.remove('d-none');
        viewer.classList.add('d-flex');
    }
}

function closeLightbox() {
    const viewer = document.getElementById('customLightboxViewport');
    if (viewer) {
        viewer.classList.remove('d-flex');
        viewer.classList.add('d-none');
    }
}

function handleGenericContact(event) {
    event.preventDefault();
    showNotification('Secure contact transmission validated. Message parameters dispatched safely.');
    event.target.reset();
}