const { sql } = require('../config/db');

class QueryModel {
    static async execute(pool, procedureName, params = {}) {
        const request = pool.request();

        // Tự động gán tham số vào request
        // Driver mssql sẽ tự động thêm @ vào trước tên biến khi gọi SP
        if (params) {
            Object.keys(params).forEach(key => {
                // input(name, value)
                request.input(key, params[key]);
            });
        }

        try {
            // Thực thi Stored Procedure
            const result = await request.execute(procedureName);
            
            // Trả về recordset (dữ liệu) nếu có, ngược lại trả về số dòng bị ảnh hưởng
            // result.recordset là mảng các bản ghi trả về từ câu SELECT đầu tiên
            return result.recordset || { 
                message: "Thực thi thành công", 
                rowsAffected: result.rowsAffected 
            };
        } catch (err) {
            // Log lỗi tại Model để dễ debug nội bộ
            console.error(`[SQL Error] ${procedureName}:`, err.message);
            // Ném lỗi ra để Controller bắt và phản hồi cho Client
            throw err;
        }
    }
}

module.exports = QueryModel;