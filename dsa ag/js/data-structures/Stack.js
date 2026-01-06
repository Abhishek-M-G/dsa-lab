/**
 * Stack Class (LIFO - Last In, First Out)
 * 
 * Used for rollback mechanism when workflow execution fails.
 * 
 * WHY STACK FOR ROLLBACK?
 * - LIFO principle ensures tasks are undone in REVERSE order of completion
 * - Most recently completed task is rolled back first
 * - Maintains dependency correctness during rollback
 * - Example: If execution order was B, C, A and A fails:
 *   Rollback order is A (failed), then C, then B
 * 
 * Implementation: Linked list for O(1) push and pop
 */

class StackNode {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class Stack {
    constructor() {
        this.top = null;    // Top of stack (push and pop here)
        this.length = 0;
    }

    /**
     * PUSH: Add element to the top of the stack
     * O(1) time complexity
     * 
     * In workflow context: Record a completed task for potential rollback
     */
    push(data) {
        const newNode = new StackNode(data);

        // New node points to current top
        newNode.next = this.top;

        // Update top to new node
        this.top = newNode;

        this.length++;
        return true;
    }

    /**
     * POP: Remove and return element from the top of the stack
     * O(1) time complexity
     * 
     * In workflow context: Rollback the most recently completed task
     */
    pop() {
        // If stack is empty, return null
        if (this.top === null) {
            return null;
        }

        // Get data from top node
        const data = this.top.data;

        // Move top pointer to next node
        this.top = this.top.next;

        this.length--;
        return data;
    }

    /**
     * PEEK: View the top element without removing it
     * Useful for showing "next task to rollback" in UI
     */
    peek() {
        if (this.top === null) {
            return null;
        }
        return this.top.data;
    }

    /**
     * Check if stack is empty
     */
    isEmpty() {
        return this.top === null;
    }

    /**
     * Get the current size of the stack
     */
    size() {
        return this.length;
    }

    /**
     * Clear all elements from the stack
     */
    clear() {
        this.top = null;
        this.length = 0;
    }

    /**
     * Convert stack to array for visualization
     * Does not modify the stack
     * Returns array with top element first
     */
    toArray() {
        const result = [];
        let current = this.top;

        while (current !== null) {
            result.push(current.data);
            current = current.next;
        }

        return result;
    }

    /**
     * Get string representation of stack
     * Format: Top -> [c, b, a] -> Bottom
     */
    toString() {
        if (this.isEmpty()) {
            return 'Stack: []';
        }

        const elements = this.toArray().map(node =>
            typeof node === 'object' && node.value ? node.value : node
        );

        return `Stack: Top -> [${elements.join(', ')}] -> Bottom`;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Stack;
}
