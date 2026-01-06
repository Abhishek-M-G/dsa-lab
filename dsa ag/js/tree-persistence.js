/**
 * Tree Persistence Manager
 * Handles saving and loading tree state across all pages
 */

class TreePersistence {
    constructor() {
        this.storageKey = 'binaryTreeWorkflow_currentTree';
    }

    /**
     * Serialize a tree to JSON format
     */
    serializeNode(node) {
        if (!node) return null;

        return {
            value: node.value,
            state: node.state,
            left: this.serializeNode(node.left),
            right: this.serializeNode(node.right)
        };
    }

    /**
     * Deserialize JSON to tree nodes
     */
    deserializeNode(data, parent = null) {
        if (!data) return null;

        const node = new TreeNode(data.value);
        node.state = data.state || 'waiting';
        node.parent = parent;

        if (data.left) {
            node.left = this.deserializeNode(data.left, node);
        }
        if (data.right) {
            node.right = this.deserializeNode(data.right, node);
        }

        return node;
    }

    /**
     * Save current tree to localStorage
     */
    saveTree(tree) {
        if (!tree || !tree.root) {
            localStorage.removeItem(this.storageKey);
            return;
        }

        const treeData = {
            root: this.serializeNode(tree.root),
            timestamp: new Date().toISOString()
        };

        localStorage.setItem(this.storageKey, JSON.stringify(treeData));
        console.log('Tree saved to localStorage');
    }

    /**
     * Load tree from localStorage
     */
    loadTree() {
        const savedData = localStorage.getItem(this.storageKey);

        if (!savedData) {
            return null;
        }

        try {
            const treeData = JSON.parse(savedData);
            const tree = new BinaryTree();

            if (treeData.root) {
                tree.root = this.deserializeNode(treeData.root);
            }

            console.log('Tree loaded from localStorage');
            return tree;
        } catch (error) {
            console.error('Failed to load tree:', error);
            return null;
        }
    }

    /**
     * Clear saved tree
     */
    clearTree() {
        localStorage.removeItem(this.storageKey);
        console.log('Saved tree cleared');
    }

    /**
     * Check if a saved tree exists
     */
    hasSavedTree() {
        return localStorage.getItem(this.storageKey) !== null;
    }
}

// Create global instance
const treePersistence = new TreePersistence();
