
// maintenance.js - Automated maintenance checks
console.log('🔧 Maintenance system loaded');

class MaintenanceChecker {
    constructor() {
        this.checks = [];
    }

    addCheck(name, checkFunction) {
        this.checks.push({ name, check: checkFunction });
    }

    runChecks() {
        console.log('🔧 RUNNING MAINTENANCE CHECKS');
        console.log('='.repeat(40));

        this.checks.forEach(check => {
            try {
                const result = check.check();
                console.log(`✅ ${check.name}: ${result}`);
            } catch (error) {
                console.log(`❌ ${check.name}: ${error.message}`);
            }
        });
    }
}

const maintenance = new MaintenanceChecker();

// Basic checks
maintenance.addCheck('Calculator Modules', () => {
    if (typeof Calculator === 'undefined') throw new Error('Calculator not found');
    if (typeof CalculatorState === 'undefined') throw new Error('CalculatorState not found');
    return 'All modules loaded';
});

maintenance.addCheck('Basic Operations', () => {
    if (ArithmeticOperations.add(2, 2) !== 4) throw new Error('Addition failed');
    if (ArithmeticOperations.multiply(3, 4) !== 12) throw new Error('Multiplication failed');
    return 'Operations working';
});

function runMaintenanceChecks() {
    maintenance.runChecks();
}

function addMaintenanceButton() {
    const btn = document.createElement('button');
    btn.textContent = '🔧 Maintenance';
    btn.style.cssText = `
        position: fixed;
        top: 70px;
        right: 20px;
        padding: 10px 15px;
        background: #8e44ad;
        color: white;
        border: none;
        border-radius: 8px;
        cursor: pointer;
        z-index: 1000;
        font-family: Arial, sans-serif;
        font-size: 12px;
    `;
    btn.onclick = runMaintenanceChecks;
    document.body.appendChild(btn);
}

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(addMaintenanceButton, 1000);
});
