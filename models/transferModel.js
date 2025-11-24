const { sql } = require('../config/db');

class TransferModel {
    /**
     * Lấy thông tin sách từ Server Nguồn
     * @param {object} pool - Connection pool của server nguồn
     * @param {number} bookId - ID sách cần chuyển
     */
    static async getSourceBook(pool, bookId) {
        // Lưu ý: SELECT * lấy tất cả các trường để phục vụ cho INSERT
        const result = await pool.request()
            .input('id', sql.Int, bookId)
            .query('SELECT * FROM Sach WHERE ID = @id');
        
        return result.recordset[0];
    }

    /**
     * Kiểm tra sách đã tồn tại ở Server Đích chưa (theo Tên sách)
     * @param {object} pool - Connection pool của server đích
     * @param {string} bookTitle - Tên sách
     */
    static async checkBookExists(pool, bookTitle) {
        const result = await pool.request()
            .input('TenSach', sql.NVarChar, bookTitle)
            // Dùng TOP 1 để tối ưu truy vấn
            .query('SELECT TOP 1 ID FROM Sach WHERE TenSach = @TenSach');
        
        return result.recordset.length > 0;
    }

    /**
     * Thêm sách mới vào Server Đích
     * @param {object} pool - Connection pool của server đích
     * @param {object} bookData - Dữ liệu sách (TenSach, TacGia, NamXB, SoLuong)
     */
    static async insertBook(pool, bookData) {
        // Giả định bảng Sach có các trường sau
        return pool.request()
            .input('TenSach', sql.NVarChar, bookData.TenSach)
            .input('TacGia', sql.NVarChar, bookData.TacGia)
            .input('NamXB', sql.Int, bookData.NamXB)
            .input('SoLuong', sql.Int, bookData.SoLuong)
            .query(`
                SET IDENTITY_INSERT Sach OFF; -- Đảm bảo ID được tự động tạo
                INSERT INTO Sach (TenSach, TacGia, NamXB, SoLuong)
                VALUES (@TenSach, @TacGia, @NamXB, @SoLuong)
            `);
    }
}

module.exports = TransferModel;