// models/userModel.js
const sql = require('mssql');

class UserModel {
    // Tìm user theo username (Chỉ tìm, chưa check pass)
    static async findByUsername(pool, username) {
        try {
            const result = await pool.request()
                .input('u', sql.VarChar, username)
                .query('SELECT * FROM TaiKhoan WHERE Username = @u');
            
            return result.recordset[0]; // Trả về user hoặc undefined
        } catch (error) {
            throw error;
        }
    }

    // Tạo user mới (Dùng cho chức năng Register)
    static async createUser(pool, data) {
        try {
            const result = await pool.request()
                .input('u', sql.VarChar, data.username)
                .input('p', sql.VarChar, data.passwordHash) // Pass đã hash
                .input('n', sql.NVarChar, data.fullName)
                .input('r', sql.VarChar, data.role || 'user')
                .query(`
                    INSERT INTO TaiKhoan (Username, PasswordHash, HoTen, Role)
                    VALUES (@u, @p, @n, @r)
                `);
            return result;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = UserModel;