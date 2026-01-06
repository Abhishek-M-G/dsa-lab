/**
 * BinaryTree Class
 * 
 * Manages the entire workflow dependency tree.
 * Enforces the constraint that each task can depend on at most 2 other tasks.
 * 
 * KEY CONCEPT: Postorder traversal ensures dependencies execute before dependents.
 * This is critical for correct workflow execution order.
 */
class BinaryTree {
    constructor() {
        this.root = null;
        this.selectedNode = null;  // Currently selected node in UI
    }

    /**
     * Insert a node as the left child of a parent
     * Left child represents the first dependency
     */
    insertLeft(parent, value) {
        if (!parent) {
            console.error('Parent node is required');
            return null;
        }

        if (parent.left !== null) {
            console.error('Left child already exists');
            return null;
        }

        const newNode = new TreeNode(value);
        parent.left = newNode;
        newNode.parent = parent;
        return newNode;
    }

    /**
     * Insert a node as the right child of a parent
     * Right child represents the second dependency
     */
    insertRight(parent, value) {
        if (!parent) {
            console.error('Parent node is required');
            return null;
        }

        if (parent.right !== null) {
            console.error('Right child already exists');
            return null;
        }

        const newNode = new TreeNode(value);
        parent.right = newNode;
        newNode.parent = parent;
        return newNode;
    }

    /**
     * Set or create the root node
     */
    setRoot(value) {
        if (this.root === null) {
            this.root = new TreeNode(value);
            return this.root;
        }
        return null;
    }

    /**
     * Delete an entire subtree rooted at the given node
     * This removes a task and all its dependencies
     */
    deleteSubtree(node) {
        if (!node) return;

        // If this is the root, clear the entire tree
        if (node === this.root) {
            this.root = null;
            this.selectedNode = null;
            return;
        }

        // Remove this node from its parent
        if (node.parent) {
            if (node.parent.left === node) {
                node.parent.left = null;
            } else if (node.parent.right === node) {
                node.parent.right = null;
            }
        }

        // Clear selection if deleted node was selected
        if (this.selectedNode === node) {
            this.selectedNode = null;
        }
    }

    /**
     * PREORDER TRAVERSAL: Root -> Left -> Right
     * Used for: Tree structure visualization
     */
    preorder(node = this.root, result = []) {
        if (node === null) return result;

        result.push(node);
        this.preorder(node.left, result);
        this.preorder(node.right, result);

        return result;
    }

    /**
     * INORDER TRAVERSAL: Left -> Root -> Right
     * Used for: Sorted order in binary search trees (not critically used here)
     */
    inorder(node = this.root, result = []) {
        if (node === null) return result;

        this.inorder(node.left, result);
        result.push(node);
        this.inorder(node.right, result);

        return result;
    }

    /**
     * POSTORDER TRAVERSAL: Left -> Right -> Root
     * 
     * ⭐ CRITICAL FOR WORKFLOW EXECUTION ⭐
     * 
     * WHY POSTORDER?
     * - Visits children BEFORE parent
     * - Ensures dependencies execute BEFORE the tasks that depend on them
     * - Guarantees correct execution order for dependency resolution
     * 
     * Example: If Task A depends on Tasks B and C:
     *     A
     *    / \
     *   B   C
     * 
     * Postorder gives: B, C, A
     * This means B and C execute first, then A can execute.
     */
    postorder(node = this.root, result = []) {
        if (node === null) return result;

        this.postorder(node.left, result);
        this.postorder(node.right, result);
        result.push(node);

        return result;
    }

    /**
     * Get the height of the entire tree
     */
    getHeight() {
        if (this.root === null) return -1;
        return this.root.getHeight();
    }

    /**
     * Count total number of nodes in the tree
     */
    countNodes(node = this.root) {
        if (node === null) return 0;
        return 1 + this.countNodes(node.left) + this.countNodes(node.right);
    }

    /**
     * Count leaf nodes (tasks with no dependencies)
     */
    countLeaves(node = this.root) {
        if (node === null) return 0;
        if (node.isLeaf()) return 1;
        return this.countLeaves(node.left) + this.countLeaves(node.right);
    }

    /**
     * Find a node by value
     */
    findNode(value, node = this.root) {
        if (node === null) return null;
        if (node.value === value) return node;

        let leftResult = this.findNode(value, node.left);
        if (leftResult) return leftResult;

        return this.findNode(value, node.right);
    }

    /**
     * Reset all node states to 'waiting'
     * Used when restarting workflow execution
     */
    resetAllStates() {
        if (this.root) {
            this.root.resetState();
        }
    }

    /**
     * Get all nodes as an array (using preorder)
     */
    getAllNodes() {
        return this.preorder();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = BinaryTree;
}
