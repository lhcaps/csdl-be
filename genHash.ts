import bcrypt from 'bcrypt'; // hoặc 'bcryptjs'

const createHash = async (password: string) => {
    try {
        const saltRounds = 10; // Độ phức tạp (thường là 10)
        const hash = await bcrypt.hash(password, saltRounds);
        
        console.log('--- KẾT QUẢ HASH ---');
        console.log(`Password gốc: ${password}`);
        console.log(`Chuỗi Hash:   ${hash}`);
        console.log('--------------------');
    } catch (error) {
        console.error(error);
    }
};

createHash('123456');