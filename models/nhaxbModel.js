const { sql } = require('../config/db');

class NhaxbModel {
    // 1. Lấy danh sách NXB
    static async getAll(pool) {
        const request = pool.request();
        const result = await request.query('SELECT * FROM nhaxb');
        return result.recordset;
    }

    // 2. Thêm mới NXB
    static async create(pool, data) {
        const request = pool.request()
            // QUAN TRỌNG: Đổi thành VarChar(20) để khớp với DB mới
            .input('manxb', sql.VarChar(20), data.manxb)
            .input('tennxb', sql.NVarChar(100), data.tennxb)
            // Tăng lên 50 cho an toàn, nếu DB là 10 thì DB sẽ báo lỗi Truncate sau
            .input('thanhpho', sql.NVarChar(50), data.thanhpho); 
            
        await request.query(`
            INSERT INTO nhaxb (manxb, tennxb, thanhpho) 
            VALUES (@manxb, @tennxb, @thanhpho)
        `);
        return data;
    }

    // 3. Cập nhật thông tin NXB
    static async update(pool, id, data) {
        const request = pool.request()
            .input('id', sql.VarChar(20), id)
            .input('tennxb', sql.NVarChar(100), data.tennxb)
            .input('thanhpho', sql.NVarChar(50), data.thanhpho);

        const query = `
            UPDATE nhaxb 
            SET tennxb = @tennxb, thanhpho = @thanhpho 
            WHERE manxb = @id
        `;
        
        const result = await request.query(query);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('NOT_FOUND');
        }
        
        return { manxb: id, ...data };
    }

    // 4. Xóa NXB
    static async delete(pool, id) {
        const request = pool.request().input('id', sql.VarChar(20), id);
        
        // Kiểm tra ràng buộc: NXB này có sách nào không?
        const checkQuery = `SELECT COUNT(*) as count FROM sach WHERE manxb = @id`;
        const checkResult = await request.query(checkQuery);
        
        if (checkResult.recordset[0].count > 0) {
            throw new Error('HAS_REFERENCE'); // Ném code lỗi để Controller xử lý
        }

        // Thực hiện xóa nếu không có ràng buộc
        const result = await request.query(`DELETE FROM nhaxb WHERE manxb = @id`);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('NOT_FOUND');
        }
        
        return { message: 'Đã xóa thành công' };
    }
}

module.exports = NhaxbModel;