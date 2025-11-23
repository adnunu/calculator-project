/**
 * JavaScript Calculator with History Tracking
 * Implements basic arithmetic operations and maintains calculation history
 * Follows JavaScript best practices and coding conventions
 */

// =============================================
// MODULE PATTERN: CALCULATOR STATE MANAGEMENT
// =============================================

const CalculatorState = (() => {
    // Private state variables
    let currentInput = '0';
    let firstOperand = null;
    let currentOperator = null;
    let waitingForSecondOperand = false;
    let calculationHistory = [];
    let isHistoryVisible = true;

    // Getters for state (read-only access)
    return {
        getCurrentInput: () => currentInput,
        getFirstOperand: () => firstOperand,
        getCurrentOperator: () => currentOperator,
        getWaitingForSecondOperand: () => waitingForSecondOperand,
        getCalculationHistory: () => [...calculationHistory], // Return copy for immutability
        isHistoryVisible: () => isHistoryVisible,

        // Setters with validation
        setCurrentInput: (value) => {
            if (typeof value === 'string' && value.length <= 15) {
                currentInput = value;
            }
        },
        
        setFirstOperand: (value) => {
            firstOperand = typeof value === 'number' ? value : null;
        },
        
        setCurrentOperator: (value) => {
            const validOperators = ['+', '-', '*', '/'];
            currentOperator = validOperators.includes(value) ? value : null;
        },
        
        setWaitingForSecondOperand: (value) => {
            waitingForSecondOperand = Boolean(value);
        },
        
        setHistoryVisibility: (value) => {
            isHistoryVisible = Boolean(value);
        },
        
        // History management
        addToHistory: (calculation) => {
            if (calculation && typeof calculation === 'object') {
                calculationHistory.unshift(calculation);
                // Keep only last 50 calculations to prevent memory issues
                if (calculationHistory.length > 50) {
                    calculationHistory = calculationHistory.slice(0, 50);
                }
            }
        },
        
        clearHistory: () => {
            calculationHistory = [];
        },
        
        resetCalculator: () => {
            currentInput = '0';
            firstOperand = null;
            currentOperator = null;
            waitingForSecondOperand = false;
        }
    };
})();

// =============================================
// ARITHMETIC OPERATIONS MODULE
// =============================================

const ArithmeticOperations = {
    /**
     * Adds two numbers
     * @param {number} a - First operand
     * @param {number} b - Second operand
     * @returns {number} Sum of a and b
     */
    add: (a, b) => a + b,

    /**
     * Subtracts two numbers
     * @param {number} a - First operand
     * @param {number} b - Second operand
     * @returns {number} Difference of a and b
     */
    subtract: (a, b) => a - b,

    /**
     * Multiplies two numbers
     * @param {number} a - First operand
     * @param {number} b - Second operand
     * @returns {number} Product of a and b
     */
    multiply: (a, b) => a * b,

    /**
     * Divides two numbers
     * @param {number} a - First operand (dividend)
     * @param {number} b - Second operand (divisor)
     * @returns {number} Quotient of a and b
     * @throws {Error} When divisor is zero
     */
    divide: (a, b) => {
        if (b === 0) {
            throw new Error('Division by zero is not allowed');
        }
        return a / b;
    }
};

// =============================================
// CALCULATION ENGINE
// =============================================

const CalculationEngine = {
    /**
     * Performs calculation based on operator
     * @param {number} operand1 - First operand
     * @param {number} operand2 - Second operand
     * @param {string} operator - Arithmetic operator (+, -, *, /)
     * @returns {Object} Calculation result and details
     */
    calculate: (operand1, operand2, operator) => {
        let result;
        
        switch (operator) {
            case '+':
                result = ArithmeticOperations.add(operand1, operand2);
                break;
            case '-':
                result = ArithmeticOperations.subtract(operand1, operand2);
                break;
            case '*':
                result = ArithmeticOperations.multiply(operand1, operand2);
                break;
            case '/':
                result = ArithmeticOperations.divide(operand1, operand2);
                break;
            default:
                throw new Error(`Unsupported operator: ${operator}`);
        }
        
        // Format result to avoid floating point precision issues
        const formattedResult = CalculationEngine.formatResult(result);
        
        return {
            operand1,
            operand2,
            operator,
            result: formattedResult,
            timestamp: new Date().toLocaleTimeString(),
            expression: `${operand1} ${operator} ${operand2}`
        };
    },
    
    /**
     * Formats calculation result to handle floating point precision
     * @param {number} result - Raw calculation result
     * @returns {number|string} Formatted result
     */
    formatResult: (result) => {
        // Handle very small numbers that might be zero
        if (Math.abs(result) < 1e-10) return 0;
        
        // Format to maximum 10 decimal places and remove trailing zeros
        return parseFloat(result.toFixed(10));
    },
    
    /**
     * Converts operator symbol for display purposes
     * @param {string} operator - Raw operator symbol
     * @returns {string} Display-friendly operator symbol
     */
    getDisplayOperator: (operator) => {
        const operatorMap = {
            '+': '+',
            '-': '-',
            '*': '×',
            '/': '÷'
        };
        return operatorMap[operator] || operator;
    }
};

// =============================================
// USER INTERFACE CONTROLLER
// =============================================

const UIController = {
    // DOM Elements cache
    elements: {},
    
    /**
     * Initializes UI elements and event listeners
     */
    initialize: function() {
        this.cacheDOM();
        this.bindEvents();
        this.updateDisplay();
        this.updateHistoryDisplay();
    },
    
    /**
     * Caches frequently used DOM elements
     */
    cacheDOM: function() {
        this.elements = {
            display: document.getElementById('display'),
            history: document.getElementById('history'),
            buttons: document.querySelector('.buttons'),
            historySection: document.querySelector('.history-section'),
            toggleHistoryBtn: document.querySelector('[data-action="toggle-history"]')
        };
    },
    
    /**
     * Binds event listeners to calculator buttons
     */
    bindEvents: function() {
        // Event delegation for calculator buttons
        this.elements.buttons.addEventListener('click', (event) => {
            const button = event.target.closest('button');
            if (!button) return;
            
            this.handleButtonClick(button);
        });
        
        // Keyboard support
        document.addEventListener('keydown', (event) => {
            this.handleKeyboardInput(event);
        });
    },
    
    /**
     * Handles calculator button clicks
     * @param {HTMLElement} button - Clicked button element
     */
    handleButtonClick: function(button) {
        const number = button.dataset.number;
        const operator = button.dataset.operator;
        const action = button.dataset.action;
        
        if (number !== undefined) {
            Calculator.handleNumberInput(number);
        } else if (operator !== undefined) {
            Calculator.handleOperatorInput(operator);
        } else if (action !== undefined) {
            this.handleAction(action);
        }
        
        this.updateDisplay();
    },
    
    /**
     * Handles special actions (clear, calculate, etc.)
     * @param {string} action - Action to perform
     */
    handleAction: function(action) {
        switch (action) {
            case 'clear':
                Calculator.clearCalculator();
                break;
            case 'clear-history':
                Calculator.clearHistory();
                this.updateHistoryDisplay();
                break;
            case 'calculate':
                Calculator.performCalculation();
                this.updateHistoryDisplay();
                break;
            case 'decimal':
                Calculator.handleDecimalInput();
                break;
            case 'backspace':
                Calculator.handleBackspace();
                break;
            case 'toggle-history':
                this.toggleHistoryVisibility();
                break;
        }
    },
    
    /**
     * Handles keyboard input for calculator
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboardInput: function(event) {
        const key = event.key;
        
        // Prevent default for calculator keys
        if (/[\d+\-*/.=]|Enter|Escape|Backspace/.test(key)) {
            event.preventDefault();
        }
        
        if (key >= '0' && key <= '9') {
            Calculator.handleNumberInput(key);
        } else if (['+', '-', '*', '/'].includes(key)) {
            Calculator.handleOperatorInput(key);
        } else if (key === '.' || key === ',') {
            Calculator.handleDecimalInput();
        } else if (key === 'Enter' || key === '=') {
            Calculator.performCalculation();
            this.updateHistoryDisplay();
        } else if (key === 'Escape') {
            Calculator.clearCalculator();
        } else if (key === 'Backspace') {
            Calculator.handleBackspace();
        }
        
        this.updateDisplay();
    },
    
    /**
     * Updates the calculator display
     */
    updateDisplay: function() {
        this.elements.display.textContent = CalculatorState.getCurrentInput();
    },
    
    /**
     * Updates the history display
     */
    updateHistoryDisplay: function() {
        const history = CalculatorState.getCalculationHistory();
        const historyElement = this.elements.history;
        
        if (history.length === 0) {
            historyElement.innerHTML = '<div class="empty-history">No calculations yet. Perform some operations to see history.</div>';
            return;
        }
        
        const historyHTML = history.map(calc => `
            <div class="history-item">
                <div class="history-expression">
                    ${calc.operand1} ${CalculationEngine.getDisplayOperator(calc.operator)} ${calc.operand2}
                </div>
                <div class="history-result">= ${calc.result}</div>
                <div class="history-timestamp">${calc.timestamp}</div>
            </div>
        `).join('');
        
        historyElement.innerHTML = historyHTML;
    },
    
    /**
     * Toggles history section visibility
     */
    toggleHistoryVisibility: function() {
        const isVisible = !CalculatorState.isHistoryVisible();
        CalculatorState.setHistoryVisibility(isVisible);
        
        this.elements.historySection.style.display = isVisible ? 'block' : 'none';
        this.elements.toggleHistoryBtn.textContent = isVisible ? 'Hide History' : 'Show History';
    }
};

// =============================================
// MAIN CALCULATOR CONTROLLER
// =============================================

const Calculator = {
    /**
     * Handles number button input
     * @param {string} number - Number to append
     */
    handleNumberInput: function(number) {
        const currentInput = CalculatorState.getCurrentInput();
        const waitingForSecondOperand = CalculatorState.getWaitingForSecondOperand();
        
        let newInput;
        
        if (waitingForSecondOperand) {
            newInput = number;
            CalculatorState.setWaitingForSecondOperand(false);
        } else {
            newInput = currentInput === '0' ? number : currentInput + number;
        }
        
        CalculatorState.setCurrentInput(newInput);
    },
    
    /**
     * Handles operator button input
     * @param {string} operator - Operator to apply
     */
    handleOperatorInput: function(operator) {
        const currentInput = parseFloat(CalculatorState.getCurrentInput());
        const firstOperand = CalculatorState.getFirstOperand();
        const currentOperator = CalculatorState.getCurrentOperator();
        
        if (firstOperand === null) {
            CalculatorState.setFirstOperand(currentInput);
        } else if (currentOperator) {
            this.performCalculation();
        }
        
        CalculatorState.setCurrentOperator(operator);
        CalculatorState.setWaitingForSecondOperand(true);
    },
    
    /**
     * Handles decimal point input
     */
    handleDecimalInput: function() {
        const currentInput = CalculatorState.getCurrentInput();
        const waitingForSecondOperand = CalculatorState.getWaitingForSecondOperand();
        
        if (waitingForSecondOperand) {
            CalculatorState.setCurrentInput('0.');
            CalculatorState.setWaitingForSecondOperand(false);
            return;
        }
        
        if (!currentInput.includes('.')) {
            CalculatorState.setCurrentInput(currentInput + '.');
        }
    },
    
    /**
     * Handles backspace functionality
     */
    handleBackspace: function() {
        const currentInput = CalculatorState.getCurrentInput();
        
        if (currentInput.length > 1) {
            CalculatorState.setCurrentInput(currentInput.slice(0, -1));
        } else {
            CalculatorState.setCurrentInput('0');
        }
    },
    
    /**
     * Performs the current calculation
     */
    performCalculation: function() {
        const firstOperand = CalculatorState.getFirstOperand();
        const currentOperator = CalculatorState.getCurrentOperator();
        const currentInput = parseFloat(CalculatorState.getCurrentInput());
        
        if (firstOperand === null || currentOperator === null) {
            return;
        }
        
        try {
            const calculation = CalculationEngine.calculate(firstOperand, currentInput, currentOperator);
            
            // Store in history
            CalculatorState.addToHistory(calculation);
            
            // Update display with result
            CalculatorState.setCurrentInput(calculation.result.toString());
            CalculatorState.setFirstOperand(null);
            CalculatorState.setCurrentOperator(null);
            CalculatorState.setWaitingForSecondOperand(true);
            
        } catch (error) {
            this.handleError(error.message);
        }
    },
    
    /**
     * Handles calculation errors
     * @param {string} errorMessage - Error message to display
     */
    handleError: function(errorMessage) {
        CalculatorState.setCurrentInput('Error');
        UIController.updateDisplay();
        
        // Reset after error display
        setTimeout(() => {
            this.clearCalculator();
        }, 1500);
    },
    
    /**
     * Clears the calculator state
     */
    clearCalculator: function() {
        CalculatorState.resetCalculator();
    },
    
    /**
     * Clears the calculation history
     */
    clearHistory: function() {
        CalculatorState.clearHistory();
    }
};

// =============================================
// APPLICATION INITIALIZATION
// =============================================

/**
 * Initializes the calculator application
 */
function initializeCalculator() {
    try {
        UIController.initialize();
        console.log('Calculator application initialized successfully');
    } catch (error) {
        console.error('Failed to initialize calculator:', error);
    }
}

// Initialize when DOM is fully loaded
document.addEventListener('DOMContentLoaded', initializeCalculator);