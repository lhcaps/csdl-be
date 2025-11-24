const QueryModel = require('../models/queryModel');

// Bản đồ ánh xạ ID từ Frontend -> Tên Procedure trong Database
const QUERY_MAP = {
    'q1': 'GetBookCountByPublisherIn1998',
    'q2': 'GetBooksNotBorrowedByAnyReader',
    'q3': 'GetPublishersWithBooksBorrowed',
    'q4': 'GetBooksBorrowedByAuthorInRange',
    'q5': 'UpdatePublisherCity',
    'q6': 'GetPublishersWithMostBooks',
    'q7': 'GetBooksByAuthorAndPublisher'
};

exports.executeQuery = async (req, res) => {
    try {
        // Frontend gửi: { queryName: "q1", params: { ... } }
        const { queryName, params } = req.body;

        // 1. Kiểm tra xem ID có hợp lệ không
        const procedureName = QUERY_MAP[queryName];
        if (!procedureName) {
            return res.status(400).json({ 
                ok: false, 
                error: `Truy vấn '${queryName}' không tồn tại hoặc không được phép.` 
            });
        }

        // Log kiểm tra (tuỳ chọn)
        console.log(`[Query] Executing ${procedureName} with params:`, params);

        // 2. Gọi Model thực thi
        // req.db là connection pool được middleware gán vào trước đó
        const data = await QueryModel.execute(req.db, procedureName, params);

        res.json({
            ok: true,
            server: req.serverName, // Trả về server nào đã thực thi (Main/Site1/Site2)
            procedure: procedureName,
            data: data
        });

    } catch (error) {
        console.error("Query Error:", error);
        res.status(500).json({ 
            ok: false, 
            error: error.message || "Lỗi Server khi thực thi truy vấn" 
        });
    }
};