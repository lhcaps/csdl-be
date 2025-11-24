const { sql } = require('../config/db');

class SachModel {
    // 1. Lấy danh sách sách (Kèm tên NXB và Tên Tác giả)
    static async getAll(pool) {
        const query = `
            SELECT 
                s.masach, s.tensach, s.namxb, s.manxb, s.matg,
                n.tennxb, t.tentg
            FROM sach s
            LEFT JOIN nhaxb n ON s.manxb = n.manxb
            LEFT JOIN tacgia t ON s.matg = t.matg
        `;
        const result = await pool.request().query(query);
        return result.recordset;
    }

    // 2. Thêm sách mới
    static async create(pool, data) {
        const request = pool.request()
            // QUAN TRỌNG: Đổi thành VarChar(20) hết
            .input('masach', sql.VarChar(20), data.masach)
            .input('tensach', sql.NVarChar(200), data.tensach)
            .input('namxb', sql.Int, data.namxb)
            .input('manxb', sql.VarChar(20), data.manxb)
            .input('matg', sql.VarChar(20), data.matg);
            
        await request.query(`
            INSERT INTO sach (masach, tensach, namxb, manxb, matg) 
            VALUES (@masach, @tensach, @namxb, @manxb, @matg)
        `);
        return data;
    }

    // 3. Cập nhật thông tin sách
    static async update(pool, id, data) {
        const request = pool.request()
            .input('id', sql.VarChar(20), id)
            .input('tensach', sql.NVarChar(200), data.tensach)
            .input('namxb', sql.Int, data.namxb)
            .input('manxb', sql.VarChar(20), data.manxb)
            .input('matg', sql.VarChar(20), data.matg);

        const query = `
            UPDATE sach 
            SET tensach = @tensach, namxb = @namxb, manxb = @manxb, matg = @matg
            WHERE masach = @id
        `;
        
        const result = await request.query(query);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('NOT_FOUND');
        }
        
        return { masach: id, ...data };
    }

    // 4. Xóa sách
    static async delete(pool, id) {
        const request = pool.request().input('id', sql.VarChar(20), id);
        
        // Kiểm tra: Sách này có đang nằm trong phiếu mượn nào không?
        const checkQuery = `SELECT COUNT(*) as count FROM muon WHERE masach = @id`;
        const checkResult = await request.query(checkQuery);
        
        if (checkResult.recordset[0].count > 0) {
            throw new Error('HAS_REFERENCE'); // Ném mã lỗi để Controller xử lý
        }

        // Thực hiện xóa
        const result = await request.query(`DELETE FROM sach WHERE masach = @id`);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('NOT_FOUND');
        }
        
        return { message: 'Đã xóa thành công' };
    }
}

module.exports = SachModel;