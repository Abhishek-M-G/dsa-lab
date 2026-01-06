/**
 * TreeNode Class
 * 
 * Represents a single task in the workflow binary tree.
 * Each node can have at most 2 children (dependencies).
 * 
 * IMPORTANT: In this system, a parent task depends on its children.
 * A task can only execute after BOTH its left and right children complete.
 */
class TreeNode {
    constructor(value) {
        this.value = value;           // Task name/identifier
        this.left = null;             // Left child (first dependency)
        this.right = null;            // Right child (second dependency)
        this.parent = null;           // Parent reference for tree navigation
        
        // Task execution state
        this.state = 'waiting';       // States: 'waiting', 'running', 'completed', 'failed'
        
        // Visual properties (for rendering)
        this.x = 0;
        this.y = 0;
    }
    
    /**
     * Check if this node is a leaf (has no dependencies)
     * Leaf nodes can execute immediately as they have no prerequisites
     */
    isLeaf() {
        return this.left === null && this.right === null;
    }
    
    /**
     * Get the degree of this node (number of children)
     * Degree can be 0, 1, or 2 in a binary tree
     */
    getDegree() {
        let degree = 0;
        if (this.left !== null) degree++;
        if (this.right !== null) degree++;
        return degree;
    }
    
    /**
     * Calculate the height of this node (longest path to any leaf)
     * Height is used to determine tree depth and complexity
     */
    getHeight() {
        if (this.isLeaf()) return 0;
        
        let leftHeight = this.left ? this.left.getHeight() : -1;
        let rightHeight = this.right ? this.right.getHeight() : -1;
        
        return 1 + Math.max(leftHeight, rightHeight);
    }
    
    /**
     * Calculate the depth of this node (distance from root)
     * Depth indicates how many dependency levels exist above this task
     */
    getDepth() {
        if (this.parent === null) return 0;
        return 1 + this.parent.getDepth();
    }
    
    /**
     * Reset the state of this node and all descendants
     * Used when restarting workflow execution
     */
    resetState() {
        this.state = 'waiting';
        if (this.left) this.left.resetState();
        if (this.right) this.right.resetState();
    }
    
    /**
     * Check if this node can execute (all dependencies completed)
     * A task can only run when both children are in 'completed' state
     */
    canExecute() {
        if (this.state !== 'waiting') return false;
        
        // Check left dependency
        if (this.left && this.left.state !== 'completed') return false;
        
        // Check right dependency
        if (this.right && this.right.state !== 'completed') return false;
        
        return true;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TreeNode;
}
