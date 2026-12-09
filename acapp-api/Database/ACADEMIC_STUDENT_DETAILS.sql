ALTER TABLE Users ADD
    StudentStatus nvarchar(20) NOT NULL CONSTRAINT DF_Users_StudentStatus DEFAULT N'Regular',
    YearLevel int NULL,
    Department nvarchar(100) NOT NULL CONSTRAINT DF_Users_Department DEFAULT N'',
    AcademicDetailsConfirmedYear int NULL,
    ProfileImage varbinary(max) NULL,
    ProfileImageContentType nvarchar(100) NULL;

ALTER TABLE Classes ADD
    YearLevel int NOT NULL CONSTRAINT DF_Classes_YearLevel DEFAULT 1,
    Department nvarchar(100) NOT NULL CONSTRAINT DF_Classes_Department DEFAULT N'',
    IsMinor bit NOT NULL CONSTRAINT DF_Classes_IsMinor DEFAULT 0;
