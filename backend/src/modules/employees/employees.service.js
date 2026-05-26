const { sql, connectDB } = require("../../config/db");

async function getAll() {
  const pool = await connectDB();

  const result = await pool.request().query(`
    SELECT 
      e.EmployeeId,
      u.FullName,
      e.Position,
      e.Specialization,
      e.ImageUrl,
      e.Status
    FROM Employees e
    JOIN Users u ON e.UserId = u.UserId
    WHERE e.Status = 'ACTIVE'
    ORDER BY e.EmployeeId ASC
  `);

  return result.recordset;
}

async function getById(id) {
  const pool = await connectDB();

  const result = await pool.request().input("EmployeeId", sql.Int, id).query(`
      SELECT 
        e.EmployeeId,
        u.FullName,
        e.Position,
        e.Specialization,
        e.ImageUrl,
        e.Status
      FROM Employees e
      JOIN Users u ON e.UserId = u.UserId
      WHERE e.EmployeeId = @EmployeeId
    `);

  return result.recordset[0];
}

module.exports = { getAll, getById };
