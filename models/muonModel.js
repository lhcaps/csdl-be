const { sql } = require('../config/db');

class MuonModel {
    // 1. Lấy danh sách phiếu mượn (Kèm tên Độc giả và Tên Sách)
    static async getAll(pool) {
        const query = `
            SELECT 
                m.madg, m.masach, m.ngaymuon, m.ngaytra,
                d.tendg, s.tensach
            FROM muon m
            JOIN docgia d ON m.madg = d.madg
            JOIN sach s ON m.masach = s.masach
            ORDER BY m.ngaymuon DESC
        `;
        const result = await pool.request().query(query);
        return result.recordset;
    }

    // 2. Tạo phiếu mượn mới
    static async create(pool, data) {
        // KIỂM TRA NGHIỆP VỤ: Sách này có đang được ai mượn không?
        // (Sách đã mượn nhưng chưa trả => ngaytra IS NULL)
        const checkQuery = `
            SELECT COUNT(*) as count 
            FROM muon 
            WHERE masach = @masach AND ngaytra IS NULL
        `;
        
        const checkRequest = pool.request().input('masach', sql.Char(5), data.masach);
        const checkResult = await checkRequest.query(checkQuery);

        if (checkResult.recordset[0].count > 0) {
            throw new Error('Cuốn sách này đang được mượn, chưa trả!');
        }

        // Nếu sách rảnh, tiến hành cho mượn
        const request = pool.request()
            .input('madg', sql.Char(5), data.madg)
            .input('masach', sql.Char(5), data.masach)
            .input('ngaymuon', sql.Date, data.ngaymuon)
            .input('ngaytra', sql.Date, data.ngaytra || null); // Cho phép null

        await request.query(`
            INSERT INTO muon (madg, masach, ngaymuon, ngaytra) 
            VALUES (@madg, @masach, @ngaymuon, @ngaytra)
        `);
        
        return data;
    }

    // 3. Cập nhật (Chủ yếu là Trả sách)
    static async update(pool, madg, masach, data) {
        const request = pool.request()
            .input('madg', sql.Char(5), madg)
            .input('masach', sql.Char(5), masach)
            .input('ngaytra', sql.Date, data.ngaytra);

        // Cập nhật ngày trả cho đúng cặp Độc giả - Sách
        const query = `
            UPDATE muon 
            SET ngaytra = @ngaytra
            WHERE madg = @madg AND masach = @masach
        `;
        
        const result = await request.query(query);
        
        if (result.rowsAffected[0] === 0) {
            throw new Error('Không tìm thấy phiếu mượn hợp lệ để cập nhật.');
        }
        
        return { madg, masach, ...data };
    }
}

module.exports = MuonModel;