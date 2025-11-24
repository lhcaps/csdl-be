const { sql } = require('../config/db');

class TacgiaModel {
    // 1. Lấy danh sách tác giả
    static async getAll(pool) {
        const result = await pool.request().query('SELECT * FROM tacgia');
        return result.recordset;
    }

    // 2. Thêm tác giả mới
    static async create(pool, data) {
        const request = pool.request()
            .input('matg', sql.Char(5), data.matg)
            .input('tentg', sql.NVarChar(100), data.tentg)
            .input('chuyenmon', sql.NVarChar(10), data.chuyenmon);
            
        await request.query(`
            INSERT INTO tacgia (matg, tentg, chuyenmon) 
            VALUES (@matg, @tentg, @chuyenmon)
        `);
        return data;
    }

    // 3. Cập nhật tác giả
    static async update(pool, id, data) {
        const request = pool.request()
            .input('id', sql.Char(5), id)
            .input('tentg', sql.NVarChar(100), data.tentg)
            .input('chuyenmon', sql.NVarChar(10), data.chuyenmon);

        const query = `
            UPDATE tacgia 
            SET tentg = @tentg, chuyenmon = @chuyenmon 
            WHERE matg = @id
        `;
        
        const result = await request.query(query);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('Không tìm thấy Tác giả để cập nhật');
        }
        
        return { matg: id, ...data };
    }

    // 4. Xóa tác giả
    static async delete(pool, id) {
        const request = pool.request().input('id', sql.Char(5), id);
        
        // Kiểm tra ràng buộc: Tác giả này có sách nào không?
        const checkQuery = `SELECT COUNT(*) as count FROM sach WHERE matg = @id`;
        const checkResult = await request.query(checkQuery);
        
        if (checkResult.recordset[0].count > 0) {
            throw new Error('Không thể xóa tác giả này vì họ đang đứng tên sách trong hệ thống.');
        }

        // Thực hiện xóa
        const result = await request.query(`DELETE FROM tacgia WHERE matg = @id`);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('Không tìm thấy Tác giả để xóa');
        }
        
        return { message: 'Đã xóa thành công' };
    }
}

module.exports = TacgiaModel;