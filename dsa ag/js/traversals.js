/**
 * Traversals & Operations - Interactive Page Controller
 * Handles tree traversal visualization with animations
 */

// Global state
let tree = new BinaryTree();
let currentTraversal = 'inorder';
let traversalSequence = [];
let currentStep = 0;
let isAnimating = false;

// SVG dimensions
const SVG_WIDTH = 700;
const SVG_HEIGHT = 500;
const NODE_RADIUS = 30;
const LEVEL_HEIGHT = 100;

// DOM elements
const svg = document.getElementById('treeSvg');
const inorderBtn = document.getElementById('inorderBtn');
const preorderBtn = document.getElementById('preorderBtn');
const postorderBtn = document.getElementById('postorderBtn');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const loadSample1Btn = document.getElementById('loadSample1Btn');
const loadSample2Btn = document.getElementById('loadSample2Btn');
const traversalSequenceDiv = document.getElementById('traversalSequence');
const selectedTraversalName = document.getElementById('selectedTraversalName');
const traversalExplanation = document.getElementById('traversalExplanation');

// Traversal explanations
const explanations = {
    inorder: {
        title: 'Inorder',
        text: '<p><strong>In-order: Left, Root, Right</strong></p><p>Used for getting sorted output from BST. Visits left subtree, then root, then right subtree.</p>'
    },
    preorder: {
        title: 'Preorder',
        text: '<p><strong>Pre-order: Root, Left, Right</strong></p><p>Used for creating a copy of the tree. Visits root first, then left subtree, then right subtree.</p>'
    },
    postorder: {
        title: 'Postorder',
        text: '<p><strong>Post-order: Left, Right, Root</strong></p><p><strong style="color: #f59e0b;">⭐ CRITICAL FOR WORKFLOW!</strong> Visits children before parent, ensuring dependencies execute first.</p>'
    }
};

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
 * Render the tree
 */
function updateTreeVisualization() {
    svg.innerHTML = '';

    if (!tree.root) return;

    calculateNodePositions(tree.root, SVG_WIDTH / 2, 50, 150);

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
 * Draw nodes with highlighting
 */
function drawNodes(node, visitedIndex = -1) {
    if (!node) return;

    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.classList.add('tree-node');

    // Check if this node has been visited in the traversal
    const nodeIndex = traversalSequence.indexOf(node);
    if (nodeIndex >= 0 && nodeIndex < currentStep) {
        group.classList.add('state-completed');
    } else if (nodeIndex === currentStep - 1) {
        group.classList.add('state-running');
    } else {
        group.classList.add('state-waiting');
    }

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
    text.textContent = node.value;
    group.appendChild(text);

    svg.appendChild(group);

    drawNodes(node.left, visitedIndex);
    drawNodes(node.right, visitedIndex);
}

/**
 * Select traversal method
 */
function selectTraversal(type) {
    currentTraversal = type;

    // Update button states
    [inorderBtn, preorderBtn, postorderBtn].forEach(btn => {
        btn.style.background = '';
        btn.style.opacity = '0.7';
    });

    const selectedBtn = type === 'inorder' ? inorderBtn :
        type === 'preorder' ? preorderBtn : postorderBtn;
    selectedBtn.style.opacity = '1';
    selectedBtn.style.background = 'var(--color-primary-dark)';

    // Update explanation
    selectedTraversalName.textContent = explanations[type].title;
    traversalExplanation.innerHTML = explanations[type].text;

    resetTraversal();
}

/**
 * Start traversal animation
 */
async function startTraversal() {
    if (isAnimating || !tree.root) return;

    isAnimating = true;
    startBtn.disabled = true;

    // Get traversal sequence
    if (currentTraversal === 'inorder') {
        traversalSequence = tree.inorder();
    } else if (currentTraversal === 'preorder') {
        traversalSequence = tree.preorder();
    } else {
        traversalSequence = tree.postorder();
    }

    // Animate through the sequence
    for (let i = 0; i < traversalSequence.length; i++) {
        currentStep = i + 1;
        updateTreeVisualization();
        updateSequenceDisplay();
        await sleep(800);
    }

    isAnimating = false;
    startBtn.disabled = false;
}

/**
 * Update sequence display
 */
function updateSequenceDisplay() {
    traversalSequenceDiv.innerHTML = '';

    traversalSequence.forEach((node, index) => {
        const item = document.createElement('div');
        item.className = 'queue-item';
        item.textContent = node.value;
        item.style.minWidth = '80px';
        item.style.height = '60px';

        if (index < currentStep - 1) {
            item.style.background = 'var(--color-completed)';
            item.style.color = 'white';
            item.style.borderColor = '#059669';
        } else if (index === currentStep - 1) {
            item.style.background = 'var(--color-running)';
            item.style.color = '#78350f';
            item.style.borderColor = '#f59e0b';
        } else {
            item.style.background = 'white';
            item.style.borderColor = 'var(--color-border)';
        }

        traversalSequenceDiv.appendChild(item);
    });
}

/**
 * Reset traversal
 */
function resetTraversal() {
    currentStep = 0;
    isAnimating = false;
    startBtn.disabled = false;

    if (tree.root) {
        // Prepare traversal sequence
        if (currentTraversal === 'inorder') {
            traversalSequence = tree.inorder();
        } else if (currentTraversal === 'preorder') {
            traversalSequence = tree.preorder();
        } else {
            traversalSequence = tree.postorder();
        }
    } else {
        traversalSequence = [];
    }

    updateTreeVisualization();
    updateSequenceDisplay();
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
    resetTraversal();
}

function loadSample2() {
    tree = createSimpleTaskExample();
    resetTraversal();
}

function loadSample4() {
    tree = createHospitalTreatmentWorkflow();
    resetTraversal();
}

function loadSample5() {
    tree = createOnlineExamWorkflow();
    resetTraversal();
}

// Event listeners
inorderBtn.addEventListener('click', () => selectTraversal('inorder'));
preorderBtn.addEventListener('click', () => selectTraversal('preorder'));
postorderBtn.addEventListener('click', () => selectTraversal('postorder'));
startBtn.addEventListener('click', startTraversal);
resetBtn.addEventListener('click', resetTraversal);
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

selectTraversal('inorder');
