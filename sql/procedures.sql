-- Lưu ý: Chạy script này trên SQL Server (LibraryDB, LibrarySite1, LibrarySite2)

-- Q1: Đếm số đầu sách
CREATE OR ALTER PROCEDURE GetBookCountByPublisherIn1998
    @tennxb NVARCHAR(100)
AS
BEGIN
    SELECT COUNT(DISTINCT s.tensach) AS SoTuaSach
    FROM nhaxb n JOIN sach s ON n.manxb = s.manxb
    WHERE n.tennxb = @tennxb AND s.namxb = 1998;
END;
GO

-- Q2: Sách chưa ai mượn
CREATE OR ALTER PROCEDURE GetBooksNotBorrowedByAnyReader
    @tennxb NVARCHAR(100)
AS
BEGIN
    SELECT s.masach, s.tensach, s.namxb
    FROM nhaxb n JOIN sach s ON n.manxb = s.manxb
    LEFT JOIN muon m ON s.masach = m.masach
    WHERE n.tennxb = @tennxb AND m.masach IS NULL;
END;
GO

-- Q3: NXB có sách được mượn
CREATE OR ALTER PROCEDURE GetPublishersWithBooksBorrowed
AS
BEGIN
    SELECT DISTINCT n.manxb, n.tennxb, n.thanhpho
    FROM nhaxb n JOIN sach s ON n.manxb = s.manxb
    JOIN muon m ON s.masach = m.masach;
END;
GO

-- Q4: Sách mượn theo tác giả và thời gian
CREATE OR ALTER PROCEDURE GetBooksBorrowedByAuthorInRange
    @matg CHAR(5), 
    @dateFrom DATE, 
    @dateTo DATE
AS
BEGIN
    SELECT DISTINCT s.masach, s.tensach, m.ngaymuon
    FROM sach s JOIN muon m ON s.masach = m.masach
    WHERE s.matg = @matg AND m.ngaymuon BETWEEN @dateFrom AND @dateTo;
END;
GO

-- Q5: Cập nhật thành phố NXB
CREATE OR ALTER PROCEDURE UpdatePublisherCity
    @tennxb NVARCHAR(100)
AS
BEGIN
    UPDATE nhaxb SET thanhpho = 'T1' WHERE tennxb = @tennxb AND thanhpho = 'T2';
    SELECT @@ROWCOUNT as RowsAffected; -- Trả về số dòng đã sửa
END;
GO

-- Q6: NXB nhiều sách nhất
CREATE OR ALTER PROCEDURE GetPublishersWithMostBooks
AS
BEGIN
    WITH SoSachMoiNXB AS (
        SELECT n.manxb, n.tennxb, COUNT(s.masach) AS TongSoSach
        FROM nhaxb n JOIN sach s ON n.manxb = s.manxb
        GROUP BY n.manxb, n.tennxb
    )
    SELECT manxb, tennxb, TongSoSach
    FROM SoSachMoiNXB
    WHERE TongSoSach = (SELECT MAX(TongSoSach) FROM SoSachMoiNXB);
END;
GO

-- Q7: Tìm sách theo NXB và Tác giả
CREATE OR ALTER PROCEDURE GetBooksByAuthorAndPublisher
    @tennxb NVARCHAR(100),
    @matg CHAR(5)
AS
BEGIN
    SELECT s.masach, s.tensach, s.namxb
    FROM sach s JOIN nhaxb n ON s.manxb = n.manxb
    WHERE n.tennxb = @tennxb AND s.matg = @matg;
END;
GO