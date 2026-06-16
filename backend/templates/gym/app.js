// =========================================================================
// 1. GLOBAL PLATFORM APPLICATION STATE CONFIGURATION
// =========================================================================
let AppState = {
    user: {
        firstName: 'Guest',
        lastName: 'Athlete',
        email: '',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
        tier: 'Tier 01: Core Link'
    },
    bmi: null,
    waterIntake: 0.0,
    targetCalories: 2100,
    savedPlans: []
};

// =========================================================================
// 2. LIFECYCLE INITIALIZATION ENTRY PIPELINE
// =========================================================================
window.addEventListener('DOMContentLoaded', () => {
    initializeThemeMatrix();
    loadStateFromLocalStorageChamber();
    initChartsTelemetrySystem();
    triggerCountersAnimations();
});

// =========================================================================
// 3. PERSISTENT STORAGE CACHING & PROFILE STATE SYNC
// =========================================================================
function loadStateFromLocalStorageChamber() {
    const cachedState = localStorage.getItem('VIGOR_PLATFORM_STATE');
    if (cachedState) {
        try {
            AppState = JSON.parse(cachedState);
            syncDomElementsWithCurrentState();
        } catch (error) {
            console.error("State compilation integrity violation detected, resetting state arrays.", error);
        }
    }
}

function saveStateToLocalStorageChamber() {
    localStorage.setItem('VIGOR_PLATFORM_STATE', JSON.stringify(AppState));
    syncDomElementsWithCurrentState();
}

function syncDomElementsWithCurrentState() {
    const usernameNode = document.getElementById('dash-username');
    if (usernameNode) usernameNode.innerText = `${AppState.user.firstName} ${AppState.user.lastName}`;
    
    const badgeNode = document.getElementById('dash-tier-badge');
    if (badgeNode) badgeNode.innerText = AppState.user.tier;
    
    const avatarNode = document.getElementById('dash-avatar');
    if (avatarNode) avatarNode.src = AppState.user.avatar;

    const bmiValNode = document.getElementById('dash-bmi-val');
    if (bmiValNode) bmiValNode.innerText = AppState.bmi ? AppState.bmi : '--.-';

    const waterValNode = document.getElementById('dash-water-val');
    if (waterValNode) waterValNode.innerText = `${AppState.waterIntake.toFixed(2)} L`;

    const calValNode = document.getElementById('dash-calories-val');
    if (calValNode) calValNode.innerText = `${AppState.targetCalories} kcal`;

    const targetCalNode = document.getElementById('target-calories');
    if (targetCalNode) targetCalNode.innerText = `${AppState.targetCalories} kcal`;

    const waterCountNode = document.getElementById('water-count');
    if (waterCountNode) waterCountNode.innerText = `${AppState.waterIntake.toFixed(2)} Liters / 3.5L Target`;

    const waterProgressNode = document.getElementById('water-progress');
    if (waterProgressNode) {
        const structuralPercentageValue = Math.min((AppState.waterIntake / 3.5) * 100, 100);
        waterProgressNode.style.width = `${structuralPercentageValue}%`;
    }

    renderDashboardSavedPlansList();
}

function clearSystemSession() {
    localStorage.removeItem('VIGOR_PLATFORM_STATE');
    AppState = {
        user: { firstName: 'Guest', lastName: 'Athlete', email: '', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80', tier: 'Tier 01: Core Link' },
        bmi: null, waterIntake: 0.0, targetCalories: 2100, savedPlans: []
    };
    saveStateToLocalStorageChamber();
    window.location.reload();
}

// =========================================================================
// 4. TOAST COMPILER ENGINE (ALERT NOTIFICATIONS SYSTEM)
// =========================================================================
function showToastMessage(text, variant = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toastElement = document.createElement('div');
    toastElement.className = `glass-panel px-4 py-3 rounded-xl shadow-xl text-xs font-mono font-bold flex items-center gap-3 transition-all duration-300 transform translate-y-2 opacity-0 text-white`;
    
    if (variant === 'success') toastElement.classList.add('bg-emerald-950/90', 'border-neonGreen/30');
    else if (variant === 'info') toastElement.classList.add('bg-slate-950/90', 'border-neonBlue/30');
    else toastElement.classList.add('bg-red-950/90', 'border-red-500/30');

    toastElement.innerHTML = `<i class="fas ${variant === 'success' ? 'fa-check-circle text-neonGreen' : variant === 'info' ? 'fa-info-circle text-neonBlue' : 'fa-exclamation-triangle text-red-400'}"></i> <span>${text}</span>`;
    container.appendChild(toastElement);

    setTimeout(() => { toastElement.classList.remove('translate-y-2', 'opacity-0'); }, 50);
    setTimeout(() => {
        toastElement.classList.add('opacity-0', 'translate-y-[-10px]');
        setTimeout(() => toastElement.remove(), 300);
    }, 3500);
}

// =========================================================================
// 5. NUMERICAL DATA STATS COUNTER PANEL ANIMATOR
// =========================================================================
function triggerCountersAnimations() {
    document.querySelectorAll('.counting').forEach(counter => {
        const targetValue = parseFloat(counter.getAttribute('data-target'));
        const processingDuration = 1500;
        const incrementalStepValue = targetValue / (processingDuration / 16);
        let startingReferenceValue = 0;
        
        const runtimeStepExecution = () => {
            startingReferenceValue += incrementalStepValue;
            if (startingReferenceValue >= targetValue) {
                counter.innerText = targetValue % 1 === 0 ? targetValue.toLocaleString() : targetValue.toFixed(1);
            } else {
                counter.innerText = targetValue % 1 === 0 ? Math.floor(startingReferenceValue).toLocaleString() : startingReferenceValue.toFixed(1);
                requestAnimationFrame(runtimeStepExecution);
            }
        };
        requestAnimationFrame(runtimeStepExecution);
    });
}

// =========================================================================
// 6. BIOMETRIC MASS INDEX (BMI) STRATEGY PROCESSOR
// =========================================================================
function calculateBMIState(event) {
    event.preventDefault();
    const inputHeight = parseFloat(document.getElementById('bmi-height').value) / 100;
    const inputWeight = parseFloat(document.getElementById('bmi-weight').value);
    
    if (!inputHeight || !inputWeight) return;
    const computedBmiScore = (inputWeight / (inputHeight * inputHeight)).toFixed(1);
    AppState.bmi = computedBmiScore;

    const panelNode = document.getElementById('bmi-result-panel');
    const scoreNode = document.getElementById('bmi-score');
    const statusNode = document.getElementById('bmi-status');
    const adviceNode = document.getElementById('bmi-advice');
    const iconNode = document.getElementById('bmi-icon');

    if (panelNode) panelNode.classList.remove('opacity-60');
    if (scoreNode) scoreNode.innerText = computedBmiScore;
    
    let classificationStatusString = 'Normal Framework';
    let diagnosticAdvicePayload = 'Your body mass parameters fall within an optimal baseline strategy.';
    if (iconNode) iconNode.className = "fas fa-check-circle text-neonGreen text-4xl mb-4";

    if (computedBmiScore < 18.5) {
        classificationStatusString = 'Mass Deficit Profile';
        diagnosticAdvicePayload = 'Consider upgrading metabolic goals through an elevated amino acid plan.';
        if (iconNode) iconNode.className = "fas fa-exclamation-circle text-neonBlue text-4xl mb-4";
    } else if (computedBmiScore >= 25) {
        classificationStatusString = 'Elevated Mass Index';
        diagnosticAdvicePayload = 'Consider implementing a calculated dynamic macro reduction protocol.';
        if (iconNode) iconNode.className = "fas fa-exclamation-triangle text-amber-400 text-4xl mb-4";
    }

    if (statusNode) statusNode.innerText = classificationStatusString;
    if (adviceNode) adviceNode.innerText = diagnosticAdvicePayload;

    saveStateToLocalStorageChamber();
    showToastMessage('Biometric parameters processed and recorded.');
}

// =========================================================================
// 7. ALGORITHMIC WORKOUT COMPLEX PROTOCOL CALCULATOR
// =========================================================================
let transientGeneratedPlan = null;

function generateWorkoutMatrix() {
    const selectedGoal = document.getElementById('workout-goal').value;
    const selectedExperience = document.getElementById('workout-experience').value;
    const containerNode = document.getElementById('workout-cards-container');
    
    if (!containerNode) return;
    containerNode.innerHTML = '';

    const protocolMatrixLibrary = {
        hypertrophy: [
            { name: "Incline Barbell Press", parameters: "4 Sets x 8-10 Reps (RPE 8.5)" },
            { name: "Romanian Dumbbell Pulls", parameters: "4 Sets x 10 Reps (Controlled Eccentric)" },
            { name: "Seated Cable Rows", parameters: "3 Sets x 12 Reps (Peak Isometrics)" }
        ],
        strength: [
            { name: "Low-Bar Back Squats", parameters: "5 Sets x 3 Reps (85% 1RM Threshold)" },
            { name: "Conventional Deadlifts", parameters: "3 Sets x 2 Reps (Absolute CNS Drive)" },
            { name: "Standing Overhead Press", parameters: "4 Sets x 5 Reps (Maximal Press Trajectory)" }
        ],
        endurance: [
            { name: "Kettlebell Swing Intervals", parameters: "4 Blocks x 90 Seconds Continuous Flow" },
            { name: "Rowing Machine Intervals", parameters: "500m Sprint x 5 Repetitions (Zone 4)" },
            { name: "Bodyweight Complex Sets", parameters: "3 Rounds Max Intensity Functional Circuit" }
        ]
    };

    const extractedExerciseList = protocolMatrixLibrary[selectedGoal] || protocolMatrixLibrary['hypertrophy'];
    transientGeneratedPlan = {
        title: `${selectedExperience.toUpperCase()} ${selectedGoal.toUpperCase()} Architecture`,
        timestamp: new Date().toLocaleDateString(),
        list: extractedExerciseList
    };

    extractedExerciseList.forEach(exerciseItem => {
        const interfaceCardElement = document.createElement('div');
        interfaceCardElement.className = "bg-black/40 border border-white/5 p-4 rounded-xl flex items-center justify-between";
        interfaceCardElement.innerHTML = `<div>
                                            <h5 class="font-bold text-white text-base">${exerciseItem.name}</h5>
                                            <span class="text-xs text-gray-500 font-mono mt-0.5 block">${exerciseItem.parameters}</span>
                                          </div>
                                          <i class="fas fa-dumbbell text-neutral-700 text-sm"></i>`;
        containerNode.appendChild(interfaceCardElement);
    });

    const outputContainerNode = document.getElementById('workout-output');
    if (outputContainerNode) outputContainerNode.classList.remove('hidden');
    showToastMessage('Dynamic training matrices computed successfully.', 'info');
}

function savePlanToDashboard() {
    if (!transientGeneratedPlan) return;
    AppState.savedPlans.push(transientGeneratedPlan);
    saveStateToLocalStorageChamber();
    showToastMessage('Training layout synchronized to User Profile dashboard.');
}

function renderDashboardSavedPlansList() {
    const containerNode = document.getElementById('dash-saved-plans-container');
    if (!containerNode) return;
    
    if (AppState.savedPlans.length === 0) {
        containerNode.className = "text-center text-sm py-8 text-gray-500 bg-black/20 rounded-2xl border border-dashed border-white/10";
        containerNode.innerHTML = "No program configurations mapped. Use the Workout Planner layout to instantiate protocols.";
        return;
    }

    containerNode.className = "grid gap-4 text-left";
    containerNode.innerHTML = '';

    AppState.savedPlans.forEach((planItem, indexKey) => {
        const elementBlock = document.createElement('div');
        elementBlock.className = "bg-black/30 border border-white/5 p-4 rounded-xl space-y-2";
        let subExercisesListHtmlString = planItem.list.map(ex => `<li class="text-xs text-gray-400 flex justify-between"><span>• ${ex.name}</span><span class="font-mono text-[11px] text-gray-500">${ex.parameters}</span></li>`).join('');
        
        elementBlock.innerHTML = `<div class="flex justify-between items-center border-b border-white/5 pb-2">
                                            <span class="font-bold text-sm text-neonGreen font-mono">${planItem.title}</span>
                                            <button onclick="removePlanFromDashboard(${indexKey})" class="text-gray-600 hover:text-red-400 text-xs"><i class="fas fa-trash"></i></button>
                                       </div>
                                       <ul class="space-y-1.5 pt-1">${subExercisesListHtmlString}</ul>`;
        containerNode.appendChild(elementBlock);
    });
}

function removePlanFromDashboard(indexKey) {
    AppState.savedPlans.splice(indexKey, 1);
    saveStateToLocalStorageChamber();
    showToastMessage('Selected structural program configuration deleted.', 'info');
}

// =========================================================================
// 8. NUTRITIONAL CALCULATIONS MATRIX
// =========================================================================
function calculateMetabolismState() {
    const ageParameterInput = parseInt(document.getElementById('nut-age').value) || 25;
    const weightParameterInput = parseInt(document.getElementById('nut-weight').value) || 70;
    const metabolicGoalPathString = document.getElementById('nut-goal').value;

    let baselineCaloricBmr = Math.floor((10 * weightParameterInput) + (6.25 * 175) - (5 * ageParameterInput) + 5);
    let netTargetCaloricOutput = metabolicGoalPathString === 'deficit' ? baselineCaloricBmr - 400 : baselineCaloricBmr + 400;

    AppState.targetCalories = netTargetCaloricOutput;

    const computedProteinGrams = Math.floor((netTargetCaloricOutput * 0.4) / 4);
    const computedCarbohydrateGrams = Math.floor((netTargetCaloricOutput * 0.4) / 4);
    const computedLipidFatGrams = Math.floor((netTargetCaloricOutput * 0.2) / 9);

    document.getElementById('macro-protein').innerText = `${computedProteinGrams}g`;
    document.getElementById('macro-carbs').innerText = `${computedCarbohydrateGrams}g`;
    document.getElementById('macro-fats').innerText = `${computedLipidFatGrams}g`;

    saveStateToLocalStorageChamber();
    showToastMessage('Metabolic substrate metrics calculated successfully.');
}

function logWaterConsumption(volumeValue) {
    AppState.waterIntake += volumeValue;
    saveStateToLocalStorageChamber();
    showToastMessage(`Hydration matrix logged: +${volumeValue * 1000}ml.`, 'info');
}

function resetWaterConsumption() {
    AppState.waterIntake = 0;
    saveStateToLocalStorageChamber();
}

// =========================================================================
// 9. SECURITY ACCOUNT HANDLERS
// =========================================================================
function handleLoginSystem(event) {
    event.preventDefault();
    const sourceEmailInputString = document.getElementById('login-email').value;
    AppState.user.email = sourceEmailInputString;
    AppState.user.firstName = sourceEmailInputString.split('@')[0];
    AppState.user.lastName = 'Athlete';
    saveStateToLocalStorageChamber();
    window.location.href = 'dashboard.html';
}

function updateAvatarPreview(fileUrlLink) {
    const previewImageNode = document.getElementById('signup-preview');
    const systemPreviewIconNode = document.getElementById('signup-preview-icon');
    
    if (previewImageNode && systemPreviewIconNode) {
        if (fileUrlLink && fileUrlLink.startsWith('http')) {
            previewImageNode.src = fileUrlLink;
            previewImageNode.classList.remove('hidden');
            systemPreviewIconNode.classList.add('hidden');
        } else {
            previewImageNode.classList.add('hidden');
            systemPreviewIconNode.classList.remove('hidden');
        }
    }
}

function evaluatePasswordStrengthState(passwordInputString) {
    const strengthMeterBarNode = document.getElementById('pass-strength-bar');
    const strengthTextNode = document.getElementById('pass-strength-text');
    
    if (!strengthMeterBarNode || !strengthTextNode) return;

    if (passwordInputString.length === 0) {
        strengthMeterBarNode.style.width = '0%';
        strengthTextNode.innerText = 'Awaiting Key Input Data';
        return;
    }

    if (passwordInputString.length < 6) {
        strengthMeterBarNode.style.width = '30%';
        strengthMeterBarNode.className = "h-full bg-red-500 transition-all duration-300";
        strengthTextNode.innerText = 'Strength Assessment: Insufficient Metric';
    } else if (passwordInputString.length < 10) {
        strengthMeterBarNode.style.width = '65%';
        strengthMeterBarNode.className = "h-full bg-amber-400 transition-all duration-300";
        strengthTextNode.innerText = 'Strength Assessment: Operational Level';
    } else {
        strengthMeterBarNode.style.width = '100%';
        strengthMeterBarNode.className = "h-full bg-neonGreen transition-all duration-300";
        strengthTextNode.innerText = 'Strength Assessment: High Entropy Secure';
    }
}

function handleRegistrationSystem(event) {
    event.preventDefault();
    AppState.user.firstName = document.getElementById('signup-first').value;
    AppState.user.lastName = document.getElementById('signup-last').value;
    AppState.user.email = document.getElementById('signup-email').value;
    const valAvatar = document.getElementById('signup-avatar').value;
    if (valAvatar) AppState.user.avatar = valAvatar;
    AppState.user.tier = 'Tier 02: Elite Athlete';

    saveStateToLocalStorageChamber();
    window.location.href = 'dashboard.html';
}

function filterBlogArticles() {
    const searchStringQuery = document.getElementById('blog-search').value.toLowerCase();
    document.querySelectorAll('.blog-article-card').forEach(cardNode => {
        const titleText = cardNode.getAttribute('data-title').toLowerCase();
        cardNode.style.display = titleText.includes(searchStringQuery) ? 'block' : 'none';
    });
}

function selectTier(targetTierStringName) {
    AppState.user.tier = `Tier Integrated: ${targetTierStringName}`;
    saveStateToLocalStorageChamber();
    window.location.href = 'dashboard.html';
}

// =========================================================================
// 10. MATRIX PLUGINS & CHARTS TELEMETRY
// =========================================================================
function initializeThemeMatrix() {
    const themeToggleButtonElement = document.getElementById('theme-toggle');
    if (!themeToggleButtonElement) return;

    themeToggleButtonElement.addEventListener('click', () => {
        const rootHtmlDocumentNode = document.documentElement;
        if (rootHtmlDocumentNode.classList.contains('light')) {
            rootHtmlDocumentNode.classList.remove('light');
            rootHtmlDocumentNode.setAttribute('data-theme', 'dark');
            localStorage.setItem('VIGOR_THEME', 'dark');
        } else {
            rootHtmlDocumentNode.classList.add('light');
            rootHtmlDocumentNode.setAttribute('data-theme', 'light');
            localStorage.setItem('VIGOR_THEME', 'light');
        }
    });

    const cachedTheme = localStorage.getItem('VIGOR_THEME');
    if (cachedTheme === 'light') {
        document.documentElement.classList.add('light');
        document.documentElement.setAttribute('data-theme', 'light');
    }
}

function initChartsTelemetrySystem() {
    const sharedChartConfigOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            x: { grid: { display: false }, ticks: { color: '#666', font: { size: 10 } } },
            y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#666', font: { size: 10 } } }
        }
    };

    const lineChartCanvasNode = document.getElementById('dashboard-calories-chart');
    if (lineChartCanvasNode) {
        new Chart(lineChartCanvasNode, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    data: [420, 680, 510, 890, 610, 450, 720],
                    borderColor: '#00FF66',
                    backgroundColor: 'rgba(0, 255, 102, 0.05)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 2
                }]
            },
            options: sharedChartConfigOptions
        });
    }

    const barChartCanvasNode = document.getElementById('dashboard-water-chart');
    if (barChartCanvasNode) {
        new Chart(barChartCanvasNode, {
            type: 'bar',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    data: [2.5, 3.1, 2.8, 3.6, 4.0, 2.2, 3.5],
                    backgroundColor: '#00E5FF',
                    borderRadius: 6
                }]
            },
            options: sharedChartConfigOptions
        });
    }
}