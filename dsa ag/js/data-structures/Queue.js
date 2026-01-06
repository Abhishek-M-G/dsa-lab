/**
 * Queue Class (FIFO - First In, First Out)
 * 
 * Used for scheduling task execution in correct dependency order.
 * 
 * WHY QUEUE FOR WORKFLOW EXECUTION?
 * - FIFO principle ensures tasks execute in the order they're scheduled
 * - After postorder traversal determines execution order, queue maintains it
 * - First task added (first dependency) executes first
 * - Prevents out-of-order execution that could violate dependencies
 * 
 * Implementation: Linked list for O(1) enqueue and dequeue
 */

class QueueNode {
    constructor(data) {
        this.data = data;
        this.next = null;
    }
}

class Queue {
    constructor() {
        this.front = null;  // Front of queue (dequeue from here)
        this.rear = null;   // Rear of queue (enqueue here)
        this.length = 0;
    }

    /**
     * ENQUEUE: Add element to the rear of the queue
     * O(1) time complexity
     * 
     * In workflow context: Schedule a task for execution
     */
    enqueue(data) {
        const newNode = new QueueNode(data);

        // If queue is empty, both front and rear point to new node
        if (this.rear === null) {
            this.front = newNode;
            this.rear = newNode;
        } else {
            // Add to rear and update rear pointer
            this.rear.next = newNode;
            this.rear = newNode;
        }

        this.length++;
        return true;
    }

    /**
     * DEQUEUE: Remove and return element from the front of the queue
     * O(1) time complexity
     * 
     * In workflow context: Execute the next scheduled task
     */
    dequeue() {
        // If queue is empty, return null
        if (this.front === null) {
            return null;
        }

        // Get data from front node
        const data = this.front.data;

        // Move front pointer to next node
        this.front = this.front.next;

        // If front becomes null, rear should also be null
        if (this.front === null) {
            this.rear = null;
        }

        this.length--;
        return data;
    }

    /**
     * PEEK: View the front element without removing it
     * Useful for showing "next task to execute" in UI
     */
    peek() {
        if (this.front === null) {
            return null;
        }
        return this.front.data;
    }

    /**
     * Check if queue is empty
     */
    isEmpty() {
        return this.front === null;
    }

    /**
     * Get the current size of the queue
     */
    size() {
        return this.length;
    }

    /**
     * Clear all elements from the queue
     */
    clear() {
        this.front = null;
        this.rear = null;
        this.length = 0;
    }

    /**
     * Convert queue to array for visualization
     * Does not modify the queue
     */
    toArray() {
        const result = [];
        let current = this.front;

        while (current !== null) {
            result.push(current.data);
            current = current.next;
        }

        return result;
    }

    /**
     * Get string representation of queue
     * Format: Front -> [a, b, c] -> Rear
     */
    toString() {
        if (this.isEmpty()) {
            return 'Queue: []';
        }

        const elements = this.toArray().map(node =>
            typeof node === 'object' && node.value ? node.value : node
        );

        return `Queue: Front -> [${elements.join(', ')}] -> Rear`;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Queue;
}
