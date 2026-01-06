/**
 * Workflow Execution & Rollback - Interactive Page Controller
 * 
 * Demonstrates how Binary Trees, Queues, and Stacks work together
 * to solve workflow dependency and recovery problems.
 * 
 * NOW WITH REDO FUNCTIONALITY!
 */

// Global state
let tree = new BinaryTree();
let executionQueue = new Queue();
let rollbackStack = new Stack();
let redoStack = new Stack();  // NEW: Stack for redo operations
let executionStep = 0;
let executionLog = [];
let failureMode = false;
let selectedFailureNode = null;

// SVG dimensions
const SVG_WIDTH = 600;
const SVG_HEIGHT = 400;
const NODE_RADIUS = 25;
const LEVEL_HEIGHT = 80;

// DOM elements
const svg = document.getElementById('treeSvg');
const queueVisualization = document.getElementById('queueVisualization');
const stackVisualization = document.getElementById('stackVisualization');
const initQueueBtn = document.getElementById('initQueueBtn');
const nextStepBtn = document.getElementById('nextStepBtn');
const executeAllBtn = document.getElementById('executeAllBtn');
const rollbackBtn = document.getElementById('rollbackBtn');
const redoBtn = document.getElementById('redoBtn');  // NEW: Redo button
const resetBtn = document.getElementById('resetBtn');
const loadSample1Btn = document.getElementById('loadSample1Btn');
const loadSample2Btn = document.getElementById('loadSample2Btn');
const currentStepEl = document.getElementById('currentStep');
const currentTaskEl = document.getElementById('currentTask');
const queueSizeEl = document.getElementById('queueSize');
const completedCountEl = document.getElementById('completedCount');
const executionTimeline = document.getElementById('executionTimeline');

/**
 * Calculate node positions
 */
function calculateNodePositions(node, x, y, horizontalSpacing) {
    if (!node) return;

    node.x = x;
    node.y = y;

    const nextY = y + LEVEL_HEIGHT;
    const nextSpacing = horizontalSpacing / 2;

    if (node.left) {
        calculateNodePositions(node.left, x - horizontalSpacing, nextY, nextSpacing);
    }
    if (node.right) {
        calculateNodePositions(node.right, x + horizontalSpacing, nextY, nextSpacing);
    }
}

/**
 * Update tree visualization
 */
function updateTreeVisualization() {
    svg.innerHTML = '';

    if (!tree.root) return;

    calculateNodePositions(tree.root, SVG_WIDTH / 2, 40, 120);

    drawEdges(tree.root);
    drawNodes(tree.root);
}

/**
 * Draw edges
 */
function drawEdges(node) {
    if (!node) return;

    if (node.left) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', node.x);
        line.setAttribute('y1', node.y);
        line.setAttribute('x2', node.left.x);
        line.setAttribute('y2', node.left.y);
        line.classList.add('tree-edge');
        svg.appendChild(line);
        drawEdges(node.left);
    }

    if (node.right) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', node.x);
        line.setAttribute('y1', node.y);
        line.setAttribute('x2', node.right.x);
        line.setAttribute('y2', node.right.y);
        line.classList.add('tree-edge');
        svg.appendChild(line);
        drawEdges(node.right);
    }
}

/**
 * Draw nodes with state colors
 */
function drawNodes(node) {
    if (!node) return;

    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.classList.add('tree-node');
    group.classList.add(`state-${node.state}`);

    // Circle
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', node.x);
    circle.setAttribute('cy', node.y);
    circle.setAttribute('r', NODE_RADIUS);
    group.appendChild(circle);

    // Text
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', node.x);
    text.setAttribute('y', node.y + 5);
    text.setAttribute('text-anchor', 'middle');
    text.style.fontSize = '12px';
    text.textContent = node.value.length > 8 ? node.value.substring(0, 7) + '...' : node.value;
    group.appendChild(text);

    // Click to set failure (only when queue is initialized)
    group.style.cursor = 'pointer';
    group.addEventListener('click', () => {
        if (executionQueue.size() > 0 && node.state === 'waiting') {
            selectedFailureNode = node;
            addLog(`⚠️ Next execution of "${node.value}" will fail`, 'warning');
        }
    });

    svg.appendChild(group);

    drawNodes(node.left);
    drawNodes(node.right);
}

/**
 * Initialize execution queue using postorder traversal
 * 
 * WHY POSTORDER?
 * Postorder visits children before parent, ensuring dependencies execute first.
 */
function initializeQueue() {
    // Reset everything
    tree.resetAllStates();
    executionQueue.clear();
    rollbackStack.clear();
    redoStack.clear();  // NEW: Clear redo stack
    executionStep = 0;
    executionLog = [];
    selectedFailureNode = null;

    // Use POSTORDER traversal to get execution order
    // This ensures dependencies (children) execute before dependents (parent)
    const executionOrder = tree.postorder();

    addLog('🔄 Initializing execution queue using POSTORDER traversal', 'info');
    addLog(`📝 Execution order: ${executionOrder.map(n => n.value).join(' → ')}`, 'info');

    // Enqueue all tasks in postorder sequence
    executionOrder.forEach(node => {
        executionQueue.enqueue(node);
    });

    addLog(`✅ Queue initialized with ${executionQueue.size()} tasks`, 'success');

    updateQueueVisualization();
    updateStackVisualization();
    updateTreeVisualization();
    updateCurrentState();
    updateButtons();
}

/**
 * Execute next step
 * 
 * WHY QUEUE?
 * FIFO ensures tasks execute in the correct order determined by postorder traversal.
 */
async function executeNextStep() {
    if (executionQueue.isEmpty()) {
        addLog('⚠️ Queue is empty. Initialize queue first.', 'warning');
        return;
    }

    // Clear redo stack when new action is taken
    redoStack.clear();

    // Dequeue the next task (FIFO - First In, First Out)
    const task = executionQueue.dequeue();
    executionStep++;

    addLog(`▶️ Step ${executionStep}: Executing "${task.value}"`, 'info');

    // Check if this task should fail
    if (task === selectedFailureNode) {
        task.state = 'failed';
        addLog(`❌ Task "${task.value}" FAILED!`, 'error');
        updateTreeVisualization();
        updateCurrentState();

        // Enable rollback
        addLog('🔄 Rollback available. Click "Rollback" to undo completed tasks.', 'warning');
        updateButtons();
        return;
    }

    // Simulate execution
    task.state = 'running';
    updateTreeVisualization();
    updateCurrentState();

    await sleep(500);

    // Complete the task
    task.state = 'completed';

    // Push to rollback stack (LIFO for reverse-order rollback)
    rollbackStack.push(task);
    addLog(`✅ Task "${task.value}" completed and added to rollback stack`, 'success');

    updateTreeVisualization();
    updateStackVisualization();
    updateQueueVisualization();
    updateCurrentState();
    updateButtons();

    // Check if all tasks completed
    if (executionQueue.isEmpty()) {
        addLog('🎉 All tasks executed successfully!', 'success');
    }
}

/**
 * Execute all remaining tasks
 */
async function executeAll() {
    while (!executionQueue.isEmpty()) {
        await executeNextStep();
        await sleep(800);

        // Stop if failure occurred
        if (selectedFailureNode && selectedFailureNode.state === 'failed') {
            break;
        }
    }
}

/**
 * Rollback using stack
 * 
 * WHY STACK?
 * LIFO ensures tasks are undone in REVERSE order of completion,
 * maintaining dependency correctness during rollback.
 */
async function rollback() {
    if (rollbackStack.isEmpty()) {
        addLog('⚠️ No tasks to rollback', 'warning');
        return;
    }

    addLog('↩️ Rolling back most recent task...', 'warning');

    // Pop from rollback stack (LIFO - Last In, First Out)
    const task = rollbackStack.pop();

    // Push to redo stack so we can redo later
    redoStack.push(task);

    addLog(`⏪ Rolled back "${task.value}"`, 'warning');

    task.state = 'waiting';

    updateTreeVisualization();
    updateStackVisualization();
    updateRedoVisualization();  // NEW: Update redo visualization
    updateCurrentState();
    updateButtons();

    addLog(`✅ "${task.value}" reverted to waiting state`, 'success');
}

/**
 * NEW: Redo functionality
 * Redo the most recently rolled-back task
 */
async function redo() {
    if (redoStack.isEmpty()) {
        addLog('⚠️ No tasks to redo', 'warning');
        return;
    }

    addLog('↪️ Redoing most recent rollback...', 'info');

    // Pop from redo stack
    const task = redoStack.pop();

    addLog(`▶️ Re-executing "${task.value}"`, 'info');

    // Simulate re-execution
    task.state = 'running';
    updateTreeVisualization();
    updateCurrentState();

    await sleep(500);

    // Complete the task again
    task.state = 'completed';

    // Push back to rollback stack
    rollbackStack.push(task);
    addLog(`✅ Task "${task.value}" re-completed`, 'success');

    updateTreeVisualization();
    updateStackVisualization();
    updateRedoVisualization();
    updateCurrentState();
    updateButtons();
}

/**
 * Reset everything
 */
function reset() {
    tree.resetAllStates();
    executionQueue.clear();
    rollbackStack.clear();
    redoStack.clear();  // NEW: Clear redo stack
    executionStep = 0;
    executionLog = [];
    selectedFailureNode = null;

    updateTreeVisualization();
    updateQueueVisualization();
    updateStackVisualization();
    updateRedoVisualization();  // NEW: Update redo visualization
    updateCurrentState();
    updateButtons();

    executionTimeline.innerHTML = '<p style="color: var(--color-text-secondary); font-size: 0.875rem; margin: 0;">No execution history yet. Click "Initialize Queue" to start.</p>';
}

/**
 * Update queue visualization
 */
function updateQueueVisualization() {
    queueVisualization.innerHTML = '';

    if (executionQueue.isEmpty()) {
        const msg = document.createElement('p');
        msg.style.color = 'var(--color-text-secondary)';
        msg.style.margin = '0';
        msg.style.fontSize = '0.875rem';
        msg.textContent = 'Queue empty';
        queueVisualization.appendChild(msg);
        return;
    }

    const label = document.createElement('div');
    label.className = 'queue-label';
    label.textContent = 'Front →';
    queueVisualization.appendChild(label);

    const tasks = executionQueue.toArray();
    tasks.forEach((task, index) => {
        const item = document.createElement('div');
        item.className = 'queue-item';
        item.textContent = task.value;

        if (index === 0) {
            item.style.borderColor = 'var(--color-running)';
            item.style.borderWidth = '3px';
        }

        queueVisualization.appendChild(item);
    });

    const labelRear = document.createElement('div');
    labelRear.className = 'queue-label';
    labelRear.textContent = '→ Rear';
    queueVisualization.appendChild(labelRear);
}

/**
 * Update stack visualization
 */
function updateStackVisualization() {
    stackVisualization.innerHTML = '';

    if (rollbackStack.isEmpty()) {
        const msg = document.createElement('p');
        msg.style.color = 'var(--color-text-secondary)';
        msg.style.margin = '0';
        msg.style.fontSize = '0.875rem';
        msg.style.textAlign = 'center';
        msg.textContent = 'No completed tasks yet';
        stackVisualization.appendChild(msg);
        return;
    }

    const label = document.createElement('div');
    label.className = 'stack-label';
    label.textContent = '↑ Top (Next Rollback)';
    label.style.textAlign = 'center';
    stackVisualization.appendChild(label);

    const tasks = rollbackStack.toArray();
    tasks.forEach((task, index) => {
        const item = document.createElement('div');
        item.className = 'stack-item';
        item.textContent = task.value;

        if (index === 0) {
            item.style.borderColor = 'var(--color-completed)';
            item.style.borderWidth = '3px';
        }

        stackVisualization.appendChild(item);
    });
}

/**
 * NEW: Update redo stack visualization
 */
function updateRedoVisualization() {
    const redoVisualization = document.getElementById('redoVisualization');
    if (!redoVisualization) return;

    redoVisualization.innerHTML = '';

    if (redoStack.isEmpty()) {
        const msg = document.createElement('p');
        msg.style.color = 'var(--color-text-secondary)';
        msg.style.margin = '0';
        msg.style.fontSize = '0.875rem';
        msg.style.textAlign = 'center';
        msg.textContent = 'No redo history';
        redoVisualization.appendChild(msg);
        return;
    }

    const label = document.createElement('div');
    label.className = 'stack-label';
    label.textContent = '↑ Top (Next Redo)';
    label.style.textAlign = 'center';
    label.style.fontSize = '0.75rem';
    label.style.color = 'var(--color-text-secondary)';
    redoVisualization.appendChild(label);

    const tasks = redoStack.toArray();
    tasks.forEach((task, index) => {
        const item = document.createElement('div');
        item.className = 'stack-item';
        item.textContent = task.value;
        item.style.fontSize = '0.75rem';
        item.style.height = '50px';

        if (index === 0) {
            item.style.borderColor = 'var(--color-running)';
            item.style.borderWidth = '3px';
        }

        redoVisualization.appendChild(item);
    });
}

/**
 * Update current state display
 */
function updateCurrentState() {
    currentStepEl.textContent = executionStep || '-';

    const nextTask = executionQueue.peek();
    currentTaskEl.textContent = nextTask ? nextTask.value : '-';

    queueSizeEl.textContent = executionQueue.size();
    completedCountEl.textContent = rollbackStack.size();
}

/**
 * Add log entry
 */
function addLog(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const entry = { timestamp, message, type };
    executionLog.push(entry);

    const logEntry = document.createElement('div');
    logEntry.style.padding = 'var(--spacing-sm)';
    logEntry.style.marginBottom = 'var(--spacing-xs)';
    logEntry.style.borderRadius = 'var(--radius-sm)';
    logEntry.style.fontSize = '0.813rem';

    if (type === 'error') {
        logEntry.style.background = '#fee2e2';
        logEntry.style.color = '#991b1b';
    } else if (type === 'success') {
        logEntry.style.background = '#d1fae5';
        logEntry.style.color = '#065f46';
    } else if (type === 'warning') {
        logEntry.style.background = '#fef3c7';
        logEntry.style.color = '#92400e';
    } else {
        logEntry.style.background = 'var(--color-bg-tertiary)';
    }

    logEntry.innerHTML = `<span style="opacity: 0.7;">[${timestamp}]</span> ${message}`;

    executionTimeline.appendChild(logEntry);
    executionTimeline.scrollTop = executionTimeline.scrollHeight;
}

/**
 * Update button states
 */
function updateButtons() {
    const queueInitialized = executionQueue.size() > 0;
    const canRollback = rollbackStack.size() > 0;
    const canRedo = redoStack.size() > 0;  // NEW: Check if redo is available

    nextStepBtn.disabled = !queueInitialized || executionQueue.isEmpty();
    executeAllBtn.disabled = !queueInitialized || executionQueue.isEmpty();
    rollbackBtn.disabled = !canRollback;

    // NEW: Enable/disable redo button
    if (redoBtn) {
        redoBtn.disabled = !canRedo;
    }
}

/**
 * Sleep helper
 */
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Load sample trees
 */
function loadSample1() {
    tree = createCodeDeploymentWorkflow();
    reset();
}

function loadSample2() {
    tree = createSimpleTaskExample();
    reset();
}

function loadSample4() {
    tree = createHospitalTreatmentWorkflow();
    reset();
}

function loadSample5() {
    tree = createOnlineExamWorkflow();
    reset();
}

// Event listeners
initQueueBtn.addEventListener('click', initializeQueue);
nextStepBtn.addEventListener('click', executeNextStep);
executeAllBtn.addEventListener('click', executeAll);
rollbackBtn.addEventListener('click', rollback);
if (redoBtn) {
    redoBtn.addEventListener('click', redo);  // NEW: Redo event listener
}
resetBtn.addEventListener('click', reset);
loadSample1Btn.addEventListener('click', loadSample1);
loadSample2Btn.addEventListener('click', loadSample2);
loadSample4Btn.addEventListener('click', loadSample4);
loadSample5Btn.addEventListener('click', loadSample5);

// Initialize - Load saved tree or default sample
const savedTree = treePersistence.loadTree();
if (savedTree && savedTree.root) {
    console.log('✅ Loaded saved tree from previous session');
    tree = savedTree;
} else {
    console.log('📦 No saved tree found, loading default sample');
    tree = createCodeDeploymentWorkflow();
}

reset();
