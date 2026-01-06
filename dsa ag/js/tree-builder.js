/**
 * Tree Builder & Analyzer - Interactive Page Controller
 * Handles binary tree construction, visualization, and analysis
 */

// Global state
let tree = new BinaryTree();
let selectedNode = null;
let nodeCounter = 1;

// SVG dimensions (adjusted for larger canvas and better visibility)
const SVG_WIDTH = 1400;
const SVG_HEIGHT = 900;
const NODE_RADIUS = 50;  // Increased from 35
const LEVEL_HEIGHT = 140;  // Increased spacing between levels

// DOM elements
const svg = document.getElementById('treeSvg');
const addLeftBtn = document.getElementById('addLeftBtn');
const addRightBtn = document.getElementById('addRightBtn');
const deleteNodeBtn = document.getElementById('deleteNodeBtn');
const loadSample1Btn = document.getElementById('loadSample1Btn');
const loadSample2Btn = document.getElementById('loadSample2Btn');
const loadSample3Btn = document.getElementById('loadSample3Btn');
const loadSample4Btn = document.getElementById('loadSample4Btn');
const loadSample5Btn = document.getElementById('loadSample5Btn');
const clearTreeBtn = document.getElementById('clearTreeBtn');
const nodeDetailsContent = document.getElementById('nodeDetailsContent');
const treeHeight = document.getElementById('treeHeight');
const totalNodes = document.getElementById('totalNodes');
const leafNodes = document.getElementById('leafNodes');

/**
 * Initialize the tree with a root node
 */
function initializeTree() {
    if (tree.root === null) {
        tree.setRoot('Root');
        updateTreeVisualization();
        updateTreeProperties();
    }
}

/**
 * Calculate node positions for visualization
 * Uses a recursive approach to position nodes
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
 * Render the tree visualization
 */
function updateTreeVisualization() {
    // Clear SVG
    svg.innerHTML = '';

    if (!tree.root) {
        return;
    }

    // Calculate positions with better spacing for larger trees
    calculateNodePositions(tree.root, SVG_WIDTH / 2, 60, 250);

    // Draw edges first (so they appear behind nodes)
    drawEdges(tree.root);

    // Draw nodes
    drawNodes(tree.root);
}

/**
 * Draw edges between nodes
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
 * Draw nodes
 */
function drawNodes(node) {
    if (!node) return;

    const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    group.classList.add('tree-node');
    group.classList.add(`state-${node.state}`);
    if (node === selectedNode) {
        group.classList.add('selected');
    }

    // Circle
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', node.x);
    circle.setAttribute('cy', node.y);
    circle.setAttribute('r', NODE_RADIUS);
    group.appendChild(circle);

    // Text - wrap long text into multiple lines
    const words = node.value.split(' ');
    const maxCharsPerLine = 12;
    const lines = [];
    let currentLine = '';

    for (const word of words) {
        if ((currentLine + word).length > maxCharsPerLine && currentLine.length > 0) {
            lines.push(currentLine.trim());
            currentLine = word + ' ';
        } else {
            currentLine += word + ' ';
        }
    }
    if (currentLine.trim()) {
        lines.push(currentLine.trim());
    }

    // Center text vertically
    const lineHeight = 14;
    const totalHeight = lines.length * lineHeight;
    const startY = node.y - (totalHeight / 2) + (lineHeight / 2);

    lines.forEach((line, index) => {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', node.x);
        text.setAttribute('y', startY + (index * lineHeight) + 5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('dominant-baseline', 'middle');
        text.textContent = line;
        group.appendChild(text);
    });

    // Click handler
    group.style.cursor = 'pointer';
    group.addEventListener('click', () => selectNode(node));

    svg.appendChild(group);

    // Recursively draw children
    drawNodes(node.left);
    drawNodes(node.right);
}

/**
 * Select a node
 */
function selectNode(node) {
    selectedNode = node;
    tree.selectedNode = node;
    updateTreeVisualization();
    updateNodeDetails();
    updateButtons();
}

/**
 * Update node details panel
 */
function updateNodeDetails() {
    if (!selectedNode) {
        nodeDetailsContent.innerHTML = `
            <div class="empty-state" style="padding: var(--spacing-md); font-size: 0.75rem;">
                <p style="margin: 0; color: var(--color-text-secondary);">Select a node to view details</p>
            </div>
        `;
        return;
    }

    const depth = selectedNode.getDepth();
    const height = selectedNode.getHeight();
    const degree = selectedNode.getDegree();
    const isLeaf = selectedNode.isLeaf();

    nodeDetailsContent.innerHTML = `
        <div style="font-size: 0.75rem;">
            <div style="background: var(--color-primary); color: white; padding: var(--spacing-sm); border-radius: var(--radius-md); margin-bottom: var(--spacing-sm); text-align: center;">
                <div style="font-size: 1.1rem; font-weight: 700;">${selectedNode.value}</div>
            </div>
            
            <div style="margin-bottom: var(--spacing-sm);">
                <div style="color: var(--color-text-secondary); font-size: 0.65rem; text-transform: uppercase; margin-bottom: 2px;">Depth</div>
                <div style="font-weight: 600; font-size: 0.75rem;">${depth} <span style="font-weight: 400; color: var(--color-text-secondary); font-size: 0.7rem;">(levels from root)</span></div>
            </div>
            
            <div style="margin-bottom: var(--spacing-sm);">
                <div style="color: var(--color-text-secondary); font-size: 0.65rem; text-transform: uppercase; margin-bottom: 2px;">Height</div>
                <div style="font-weight: 600; font-size: 0.75rem;">${height} <span style="font-weight: 400; color: var(--color-text-secondary); font-size: 0.7rem;">(path to leaf)</span></div>
            </div>
            
            <div style="margin-bottom: var(--spacing-sm);">
                <div style="color: var(--color-text-secondary); font-size: 0.65rem; text-transform: uppercase; margin-bottom: 2px;">Degree</div>
                <div style="font-weight: 600; font-size: 0.75rem;">${degree} <span style="font-weight: 400; color: var(--color-text-secondary); font-size: 0.7rem;">(children)</span></div>
            </div>
            
            <div style="margin-bottom: var(--spacing-sm);">
                <div style="color: var(--color-text-secondary); font-size: 0.65rem; text-transform: uppercase; margin-bottom: 2px;">Type</div>
                <div>
                    ${isLeaf ?
            '<span class="badge badge-completed" style="font-size: 0.65rem; padding: 2px 8px;">Leaf</span>' :
            '<span class="badge badge-waiting" style="font-size: 0.65rem; padding: 2px 8px;">Internal</span>'}
                </div>
            </div>
            
            <div style="margin-top: var(--spacing-md); padding-top: var(--spacing-sm); border-top: 1px solid var(--color-border);">
                <div style="color: var(--color-text-secondary); font-size: 0.65rem; text-transform: uppercase; margin-bottom: 2px;">Children</div>
                <div style="font-size: 0.7rem;">
                    ${selectedNode.left ? `L: ${selectedNode.left.value}` : 'L: None'}<br>
                    ${selectedNode.right ? `R: ${selectedNode.right.value}` : 'R: None'}
                </div>
            </div>
        </div>
    `;
}

/**
 * Update tree properties display
 */
function updateTreeProperties() {
    const height = tree.getHeight();
    const nodeCount = tree.countNodes();
    const leafCount = tree.countLeaves();

    treeHeight.textContent = height >= 0 ? height : '-';
    totalNodes.textContent = nodeCount;
    leafNodes.textContent = leafCount;
}

/**
 * Update button states
 */
function updateButtons() {
    const hasSelection = selectedNode !== null;
    const canAddLeft = hasSelection && selectedNode.left === null;
    const canAddRight = hasSelection && selectedNode.right === null;

    addLeftBtn.disabled = !canAddLeft;
    addRightBtn.disabled = !canAddRight;
    deleteNodeBtn.disabled = !hasSelection;
}

/**
 * Add left child
 */
function addLeftChild() {
    if (!selectedNode) {
        alert('Please select a node first');
        return;
    }

    if (selectedNode.left) {
        alert('Left child already exists');
        return;
    }

    const newValue = prompt('Enter name for left child:', `Task-${nodeCounter}`);
    if (newValue && newValue.trim()) {
        const newNode = tree.insertLeft(selectedNode, newValue.trim());
        if (newNode) {
            nodeCounter++;
            updateTreeVisualization();
            updateTreeProperties();
            updateButtons();

            // Auto-select the new node
            selectNode(newNode);
        }
    }
}

/**
 * Add right child
 */
function addRightChild() {
    if (!selectedNode) {
        alert('Please select a node first');
        return;
    }

    if (selectedNode.right) {
        alert('Right child already exists');
        return;
    }

    const newValue = prompt('Enter name for right child:', `Task-${nodeCounter}`);
    if (newValue && newValue.trim()) {
        const newNode = tree.insertRight(selectedNode, newValue.trim());
        if (newNode) {
            nodeCounter++;
            updateTreeVisualization();
            updateTreeProperties();
            updateButtons();

            // Auto-select the new node
            selectNode(newNode);
        }
    }
}

/**
 * Delete subtree
 */
function deleteSubtree() {
    if (!selectedNode) {
        alert('Please select a node first');
        return;
    }

    const nodeName = selectedNode.value;
    const isRoot = selectedNode === tree.root;

    const confirmMsg = isRoot
        ? `Delete the ENTIRE tree? This will remove all nodes.`
        : `Delete "${nodeName}" and all its descendants?`;

    if (confirm(confirmMsg)) {
        tree.deleteSubtree(selectedNode);
        selectedNode = null;
        tree.selectedNode = null;
        updateTreeVisualization();
        updateTreeProperties();
        updateNodeDetails();
        updateButtons();
    }
}

/**
 * Load sample tree 1: Code Deployment
 */
function loadSample1() {
    tree = createCodeDeploymentWorkflow();
    selectedNode = tree.root;  // Auto-select root
    nodeCounter = 10;
    updateTreeVisualization();
    updateTreeProperties();
    updateNodeDetails();
    updateButtons();
    treePersistence.saveTree(tree);  // Save to localStorage
}

/**
 * Load sample tree 2: Simple Task
 */
function loadSample2() {
    tree = createSimpleTaskExample();
    selectedNode = tree.root;  // Auto-select root
    nodeCounter = 5;
    updateTreeVisualization();
    updateTreeProperties();
    updateNodeDetails();
    updateButtons();
    treePersistence.saveTree(tree);  // Save to localStorage
}

/**
 * Load sample tree 3: Build & Test
 */
function loadSample3() {
    tree = createBuildTestPipeline();
    selectedNode = tree.root;  // Auto-select root
    nodeCounter = 8;
    updateTreeVisualization();
    updateTreeProperties();
    updateNodeDetails();
    updateButtons();
    treePersistence.saveTree(tree);  // Save to localStorage
}

/**
 * Load sample tree 4: Hospital Treatment
 */
function loadSample4() {
    tree = createHospitalTreatmentWorkflow();
    selectedNode = tree.root;
    nodeCounter = 12;
    updateTreeVisualization();
    updateTreeProperties();
    updateNodeDetails();
    updateButtons();
    treePersistence.saveTree(tree);
}

/**
 * Load sample tree 5: Online Exam
 */
function loadSample5() {
    tree = createOnlineExamWorkflow();
    selectedNode = tree.root;
    nodeCounter = 11;
    updateTreeVisualization();
    updateTreeProperties();
    updateNodeDetails();
    updateButtons();
    treePersistence.saveTree(tree);
}

/**
 * Clear tree
 */
function clearTree() {
    if (confirm('Clear the entire tree and start fresh?')) {
        tree = new BinaryTree();
        selectedNode = null;
        nodeCounter = 1;

        // Ask if user wants to create a root node
        const createRoot = confirm('Create a root node to start building?');
        if (createRoot) {
            const rootValue = prompt('Enter root node value:', 'Root');
            if (rootValue && rootValue.trim()) {
                tree.setRoot(rootValue.trim());
                selectedNode = tree.root;
                nodeCounter++;
            }
        }

        updateTreeVisualization();
        updateTreeProperties();
        updateNodeDetails();
        updateButtons();
        treePersistence.saveTree(tree);  // Save to localStorage
    }
}

// Event listeners - save after each modification
addLeftBtn.addEventListener('click', () => {
    addLeftChild();
    treePersistence.saveTree(tree);
});

addRightBtn.addEventListener('click', () => {
    addRightChild();
    treePersistence.saveTree(tree);
});

deleteNodeBtn.addEventListener('click', () => {
    deleteSubtree();
    treePersistence.saveTree(tree);
});

loadSample1Btn.addEventListener('click', loadSample1);
loadSample2Btn.addEventListener('click', loadSample2);
loadSample3Btn.addEventListener('click', loadSample3);
loadSample4Btn.addEventListener('click', loadSample4);
loadSample5Btn.addEventListener('click', loadSample5);
clearTreeBtn.addEventListener('click', clearTree);

// Initialize - Load saved tree or default sample
const savedTree = treePersistence.loadTree();
if (savedTree && savedTree.root) {
    console.log('✅ Loaded saved tree from previous session');
    tree = savedTree;
    selectedNode = tree.root;
    updateTreeVisualization();
    updateTreeProperties();
    updateNodeDetails();
    updateButtons();
} else {
    console.log('📦 No saved tree found, loading default sample');
    loadSample1();
}

