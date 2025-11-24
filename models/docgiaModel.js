const { sql } = require('../config/db');

class DocgiaModel {
    // 1. Lấy danh sách độc giả
    static async getAll(pool) {
        const result = await pool.request().query('SELECT * FROM docgia');
        return result.recordset;
    }

    // 2. Thêm độc giả mới
    static async create(pool, data) {
        const request = pool.request()
            .input('madg', sql.Char(5), data.madg)
            .input('tendg', sql.NVarChar(100), data.tendg)
            .input('doituong', sql.NVarChar(5), data.doituong); // HS, SV, GV...
            
        await request.query(`
            INSERT INTO docgia (madg, tendg, doituong) 
            VALUES (@madg, @tendg, @doituong)
        `);
        return data;
    }

    // 3. Cập nhật thông tin độc giả
    static async update(pool, id, data) {
        const request = pool.request()
            .input('id', sql.Char(5), id)
            .input('tendg', sql.NVarChar(100), data.tendg)
            .input('doituong', sql.NVarChar(5), data.doituong);

        const query = `
            UPDATE docgia 
            SET tendg = @tendg, doituong = @doituong
            WHERE madg = @id
        `;
        
        const result = await request.query(query);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('Không tìm thấy Độc giả để cập nhật');
        }
        
        return { madg: id, ...data };
    }

    // 4. Xóa độc giả
    static async delete(pool, id) {
        const request = pool.request().input('id', sql.Char(5), id);
        
        // Kiểm tra: Độc giả này có đang mượn sách không?
        const checkQuery = `SELECT COUNT(*) as count FROM muon WHERE madg = @id`;
        const checkResult = await request.query(checkQuery);
        
        if (checkResult.recordset[0].count > 0) {
            throw new Error('Không thể xóa độc giả này vì đang có dữ liệu mượn trả.');
        }

        // Thực hiện xóa
        const result = await request.query(`DELETE FROM docgia WHERE madg = @id`);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('Không tìm thấy Độc giả để xóa');
        }
        
        return { message: 'Đã xóa thành công' };
    }
}

module.exports = DocgiaModel;