const { pool } = require('../db/pool');

/**
 * Generates a custom project code in the format: IDyyPFEnnn
 * Example: ID26PFE155 (for year 2026, project number 155)
 * 
 * @param {number} projectNumber - The sequential number for the project
 * @returns {string} The generated project code
 */
function generateProjectCode(projectNumber) {
  const currentYear = new Date().getFullYear();
  const lastTwoDigits = currentYear.toString().slice(-2);
  const paddedNumber = String(projectNumber).padStart(3, '0');
  return `ID${lastTwoDigits}PFE${paddedNumber}`;
}

/**
 * Generates a new project code by fetching current project count
 * @returns {Promise<string>} The generated project code
 */
async function generateNewProjectCode() {
  try {
    const [result] = await pool.execute('SELECT COUNT(*) as count FROM projects');
    const projectCount = result[0].count;
    const nextNumber = projectCount + 1;
    return generateProjectCode(nextNumber);
  } catch (err) {
    console.error('Error generating project code:', err);
    throw err;
  }
}

module.exports = {
  generateProjectCode,
  generateNewProjectCode
};
