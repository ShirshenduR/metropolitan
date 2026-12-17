IF OBJECT_ID(N'dbo.Metropolitan_SiteDocument', N'U') IS NULL
BEGIN
  CREATE TABLE dbo.Metropolitan_SiteDocument (
    sno bigint IDENTITY(1,1) NOT NULL CONSTRAINT PK_Metropolitan_SiteDocument PRIMARY KEY,
    display_title nvarchar(500) NOT NULL,
    description nvarchar(max) NULL,
    attachment nvarchar(1000) NULL,
    [date] datetime2 NOT NULL CONSTRAINT DF_Metropolitan_SiteDocument_Date DEFAULT SYSUTCDATETIME(),
    useridupl nvarchar(100) NULL,
    active bit NOT NULL CONSTRAINT DF_Metropolitan_SiteDocument_Active DEFAULT 1,
    del char(1) NOT NULL CONSTRAINT DF_Metropolitan_SiteDocument_Del DEFAULT 's'
  );
END;
IF OBJECT_ID(N'dbo.Metropolitan_admin_menu', N'U') IS NULL
BEGIN
 CREATE TABLE dbo.Metropolitan_admin_menu(user_id varchar(20) NOT NULL,menu_key varchar(20) NOT NULL,is_active bit NOT NULL CONSTRAINT DF_MetAdminMenuActive DEFAULT 1,CONSTRAINT PK_Metropolitan_admin_menu PRIMARY KEY(user_id,menu_key),CONSTRAINT FK_Metropolitan_admin_menu_user FOREIGN KEY(user_id) REFERENCES dbo.Metropolitan_admin_detail(user_id));
END;
