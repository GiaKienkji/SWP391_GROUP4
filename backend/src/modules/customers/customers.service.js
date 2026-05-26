const { sql, connectDB } = require('../../config/db');

async function getAll() {
  const pool = await connectDB();
  const result = await pool.request().query(`
    SELECT
      c.CustomerId,
      u.UserId,
      u.FullName,
      u.Email,
      u.Phone,
      u.AvatarUrl,
      c.Gender,
      c.DateOfBirth,
      c.Address,
      c.LoyaltyPoints,
      c.MembershipLevel
    FROM Customers c
    JOIN Users u ON c.UserId = u.UserId
    ORDER BY c.CustomerId DESC
  `);
  return result.recordset;
}

async function getById(id) {
  const pool = await connectDB();
  const result = await pool
    .request()
    .input('CustomerId', sql.Int, id)
    .query(`
      SELECT
        c.CustomerId,
        u.UserId,
        u.FullName,
        u.Email,
        u.Phone,
        u.AvatarUrl,
        c.Gender,
        c.DateOfBirth,
        c.Address,
        c.LoyaltyPoints,
        c.MembershipLevel
      FROM Customers c
      JOIN Users u ON c.UserId = u.UserId
      WHERE c.CustomerId = @CustomerId
    `);

  if (result.recordset.length === 0) throw new Error('Không tìm thấy khách hàng');
  return result.recordset[0];
}

async function getMyProfile(userId) {
  const pool = await connectDB();
  const result = await pool
    .request()
    .input('UserId', sql.Int, userId)
    .query(`
      SELECT
        u.UserId,
        u.FullName,
        u.Email,
        u.Phone,
        u.AvatarUrl,
        u.RoleId,
        u.Status,
        u.IsVerified,
        r.RoleName,
        c.CustomerId,
        c.Gender,
        c.DateOfBirth,
        c.Address,
        c.LoyaltyPoints,
        c.MembershipLevel
      FROM Users u
      JOIN Roles r ON u.RoleId = r.RoleId
      LEFT JOIN Customers c ON u.UserId = c.UserId
      WHERE u.UserId = @UserId
    `);

  if (result.recordset.length === 0) throw new Error('Không tìm thấy hồ sơ người dùng');
  return result.recordset[0];
}

async function updateMyProfile(userId, data) {
  const pool = await connectDB();

  const fullName = data.fullName?.trim();
  const phone = data.phone?.trim() || null;
  const gender = data.gender?.trim() || null;
  const dateOfBirth = data.dateOfBirth || null;
  const address = data.address?.trim() || null;

  if (!fullName) throw new Error('Họ tên không được để trống');

  const transaction = new sql.Transaction(pool);
  try {
    await transaction.begin();

    await new sql.Request(transaction)
      .input('UserId', sql.Int, userId)
      .input('FullName', sql.NVarChar, fullName)
      .input('Phone', sql.NVarChar, phone)
      .query(`
        UPDATE Users
        SET FullName = @FullName,
            Phone = @Phone,
            UpdatedAt = GETDATE()
        WHERE UserId = @UserId
      `);

    const customerResult = await new sql.Request(transaction)
      .input('UserId', sql.Int, userId)
      .query('SELECT CustomerId FROM Customers WHERE UserId = @UserId');

    if (customerResult.recordset.length === 0) {
      await new sql.Request(transaction)
        .input('UserId', sql.Int, userId)
        .input('Gender', sql.NVarChar, gender)
        .input('DateOfBirth', sql.Date, dateOfBirth)
        .input('Address', sql.NVarChar, address)
        .query(`
          INSERT INTO Customers (UserId, Gender, DateOfBirth, Address, LoyaltyPoints, MembershipLevel)
          VALUES (@UserId, @Gender, @DateOfBirth, @Address, 0, N'Normal')
        `);
    } else {
      await new sql.Request(transaction)
        .input('UserId', sql.Int, userId)
        .input('Gender', sql.NVarChar, gender)
        .input('DateOfBirth', sql.Date, dateOfBirth)
        .input('Address', sql.NVarChar, address)
        .query(`
          UPDATE Customers
          SET Gender = @Gender,
              DateOfBirth = @DateOfBirth,
              Address = @Address
          WHERE UserId = @UserId
        `);
    }

    await transaction.commit();
    return getMyProfile(userId);
  } catch (err) {
    try { await transaction.rollback(); } catch (_) {}
    if (err.message && err.message.includes('UNIQUE')) throw new Error('Số điện thoại đã tồn tại');
    throw err;
  }
}

async function updateMyAvatar(userId, avatarUrl) {
  const pool = await connectDB();
  await pool
    .request()
    .input('UserId', sql.Int, userId)
    .input('AvatarUrl', sql.NVarChar, avatarUrl)
    .query(`
      UPDATE Users
      SET AvatarUrl = @AvatarUrl,
          UpdatedAt = GETDATE()
      WHERE UserId = @UserId
    `);
  return getMyProfile(userId);
}

async function create(data) {
  const pool = await connectDB();
  const result = await pool
    .request()
    .input('UserId', sql.Int, data.userId)
    .input('Gender', sql.NVarChar, data.gender || null)
    .input('DateOfBirth', sql.Date, data.dateOfBirth || null)
    .input('Address', sql.NVarChar, data.address || null)
    .query(`
      INSERT INTO Customers (UserId, Gender, DateOfBirth, Address)
      OUTPUT INSERTED.*
      VALUES (@UserId, @Gender, @DateOfBirth, @Address)
    `);
  return result.recordset[0];
}

async function update(id, data) {
  const pool = await connectDB();
  const result = await pool
    .request()
    .input('CustomerId', sql.Int, id)
    .input('Gender', sql.NVarChar, data.gender || null)
    .input('DateOfBirth', sql.Date, data.dateOfBirth || null)
    .input('Address', sql.NVarChar, data.address || null)
    .query(`
      UPDATE Customers
      SET Gender = @Gender,
          DateOfBirth = @DateOfBirth,
          Address = @Address
      OUTPUT INSERTED.*
      WHERE CustomerId = @CustomerId
    `);

  if (result.recordset.length === 0) throw new Error('Không tìm thấy khách hàng');
  return result.recordset[0];
}

async function remove(id) {
  const pool = await connectDB();
  await pool.request().input('CustomerId', sql.Int, id).query('DELETE FROM Customers WHERE CustomerId = @CustomerId');
  return { id };
}

module.exports = {
  getAll,
  getById,
  getMyProfile,
  updateMyProfile,
  updateMyAvatar,
  create,
  update,
  remove,
};
