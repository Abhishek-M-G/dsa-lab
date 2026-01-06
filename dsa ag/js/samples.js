/**
 * Sample Tree Definitions
 * Provides predefined workflow trees for demonstration and testing
 */

/**
 * Sample 1: Code Deployment Workflow
 * Demonstrates a realistic CI/CD pipeline as a binary tree
 * 
 * Structure:
 *           Deploy
 *          /      \
 *       Test      Config
 *      /   \        /
 *   Build  Lint  Setup
 *     /
 * Compile
 * 
 * Execution Order (Postorder): Compile, Build, Lint, Test, Setup, Config, Deploy
 */
function createCodeDeploymentWorkflow() {
    const tree = new BinaryTree();

    // Create root: Deploy
    const deploy = tree.setRoot('Deploy');

    // Level 2
    const test = tree.insertLeft(deploy, 'Test');
    const config = tree.insertRight(deploy, 'Config');

    // Level 3
    const build = tree.insertLeft(test, 'Build');
    const lint = tree.insertRight(test, 'Lint');
    const setup = tree.insertLeft(config, 'Setup');

    // Level 4
    tree.insertLeft(build, 'Compile');

    return tree;
}

/**
 * Sample 2: Simple Task Example
 * A minimal 3-node tree for educational purposes
 * 
 * Structure:
 *      Task A
 *      /    \
 *  Task B  Task C
 * 
 * Execution Order (Postorder): Task B, Task C, Task A
 */
function createSimpleTaskExample() {
    const tree = new BinaryTree();

    // Create root: Task A
    const taskA = tree.setRoot('Task A');

    // Add dependencies
    tree.insertLeft(taskA, 'Task B');
    tree.insertRight(taskA, 'Task C');

    return tree;
}

/**
 * Sample 3: Build & Test Pipeline
 * Another practical example
 * 
 * Structure:
 *         Release
 *        /       \
 *    Package    Verify
 *    /    \       /
 * Build  Test  QA
 * 
 * Execution Order (Postorder): Build, Test, Package, QA, Verify, Release
 */
function createBuildTestPipeline() {
    const tree = new BinaryTree();

    // Create root
    const release = tree.setRoot('Release');

    // Level 2
    const package_ = tree.insertLeft(release, 'Package');
    const verify = tree.insertRight(release, 'Verify');

    // Level 3
    tree.insertLeft(package_, 'Build');
    tree.insertRight(package_, 'Test');
    tree.insertLeft(verify, 'QA');

    return tree;
}

/**
 * Sample 4: Hospital Treatment Workflow
 * Healthcare workflow showing patient discharge process
 * 
 * Execution Order (Postorder): Blood Test, X-Ray Test, Diagnosis Phase, Surgery Phase, 
 *                               Treatment Phase, Billing Process, Insurance Approval, 
 *                               Administrative Clearance, Patient Discharge
 */
function createHospitalTreatmentWorkflow() {
    const tree = new BinaryTree();

    // Create root: Patient Discharge
    const discharge = tree.setRoot('Patient Discharge');

    // Level 2
    const treatment = tree.insertLeft(discharge, 'Treatment Phase');
    const admin = tree.insertRight(discharge, 'Administrative Clearance');

    // Level 3 - Treatment side
    const diagnosis = tree.insertLeft(treatment, 'Diagnosis Phase');
    const surgery = tree.insertRight(treatment, 'Surgery Phase');

    // Level 3 - Administrative side
    const billing = tree.insertLeft(admin, 'Billing Process');
    const insurance = tree.insertRight(admin, 'Insurance Approval');

    // Level 4 - Diagnosis tests
    tree.insertLeft(diagnosis, 'Blood Test');
    tree.insertRight(diagnosis, 'X-Ray Test');

    return tree;
}

/**
 * Sample 5: Online Exam Evaluation Workflow
 * Educational workflow for exam grading process
 * 
 * Execution Order (Postorder): MCQ Part 1, MCQ Part 2, MCQ Evaluation, Coding Eval,
 *                               Section A Evaluation, Theory Eval, Viva Eval,
 *                               Section B Evaluation, Final Result
 */
function createOnlineExamWorkflow() {
    const tree = new BinaryTree();

    // Create root: Final Result
    const finalResult = tree.setRoot('Final Result');

    // Level 2
    const sectionA = tree.insertLeft(finalResult, 'Section A Evaluation');
    const sectionB = tree.insertRight(finalResult, 'Section B Evaluation');

    // Level 3 - Section A
    const mcqEval = tree.insertLeft(sectionA, 'MCQ Evaluation');
    const codingEval = tree.insertRight(sectionA, 'Coding Eval');

    // Level 3 - Section B
    const theoryEval = tree.insertLeft(sectionB, 'Theory Eval');
    const vivaEval = tree.insertRight(sectionB, 'Viva Eval');

    // Level 4 - MCQ parts
    tree.insertLeft(mcqEval, 'MCQ Part 1');
    tree.insertRight(mcqEval, 'MCQ Part 2');

    return tree;
}

// Export sample tree creators
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        createCodeDeploymentWorkflow,
        createSimpleTaskExample,
        createBuildTestPipeline,
        createHospitalTreatmentWorkflow,
        createOnlineExamWorkflow
    };
}
