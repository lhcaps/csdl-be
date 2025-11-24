const NhaxbModel = require('../models/nhaxbModel');

// Lấy danh sách
exports.getNhaxb = async (req, res) => {
    try {
        const data = await NhaxbModel.getAll(req.db);
        res.json({ 
            ok: true, 
            data: data,
            server: req.serverName 
        });
    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Thêm mới
exports.createNhaxb = async (req, res) => {
    try {
        const { manxb, tennxb, thanhpho } = req.body;
        
        // Validate cơ bản
        if (!manxb || !tennxb) {
            return res.status(400).json({ ok: false, error: 'Thiếu mã hoặc tên nhà xuất bản' });
        }

        const data = await NhaxbModel.create(req.db, req.body);
        res.status(201).json({ 
            ok: true, 
            message: 'Thêm NXB thành công', 
            data: data 
        });
    } catch (error) {
        // Bắt lỗi trùng khóa chính
        if (error.message.includes('PRIMARY KEY')) {
            return res.status(400).json({ ok: false, error: 'Mã NXB đã tồn tại!' });
        }
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Cập nhật
exports.updateNhaxb = async (req, res) => {
    try {
        const { id } = req.params;
        const data = await NhaxbModel.update(req.db, id, req.body);
        res.json({ 
            ok: true, 
            message: 'Cập nhật thành công', 
            data: data 
        });
    } catch (error) {
        res.status(500).json({ ok: false, error: error.message });
    }
};

// Xóa
exports.deleteNhaxb = async (req, res) => {
    try {
        const { id } = req.params;
        await NhaxbModel.delete(req.db, id);
        res.json({ 
            ok: true, 
            message: 'Xóa thành công' 
        });
    } catch (error) {
        // Xử lý lỗi khóa ngoại SQL nếu có
        if (error.message.includes('REFERENCE constraint')) {
            return res.status(400).json({ ok: false, error: 'Không thể xóa vì dữ liệu đang được sử dụng.' });
        }
        res.status(500).json({ ok: false, error: error.message });
    }
};