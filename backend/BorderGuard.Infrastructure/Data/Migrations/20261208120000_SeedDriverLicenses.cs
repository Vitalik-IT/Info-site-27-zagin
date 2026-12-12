using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BorderGuard.Infrastructure.Data.Migrations
{
    public partial class SeedDriverLicenses : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // 1. Increase Category max length from 10 to 100 for multi-category support
            migrationBuilder.AlterColumn<string>(
                name: "Category",
                table: "DriverLicenses",
                type: "character varying(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(10)",
                oldMaxLength: 10);

            // 2. Seed DriverLicenses for 35 inspectors
            migrationBuilder.Sql(@"
                INSERT INTO ""DriverLicenses"" (""InspectorId"", ""Category"", ""ObtainedDate"", ""Status"") VALUES
                (1,  'В',                                                      '2015-06-15T00:00:00Z', 'Дійсне'),
                (4,  'В, С',                                                   '2012-03-20T00:00:00Z', 'Дійсне'),
                (5,  'А, В',                                                   '2014-08-10T00:00:00Z', 'Дійсне'),
                (6,  'А, А1, В, В1',                                           '2010-11-25T00:00:00Z', 'Дійсне'),
                (7,  'А, В',                                                   '2016-02-14T00:00:00Z', 'Дійсне'),
                (8,  'А, А1, В, В1',                                           '2011-05-30T00:00:00Z', 'Дійсне'),
                (11, 'А, В, С, D',                                             '2009-07-22T00:00:00Z', 'Дійсне'),
                (12, 'А, В, В1',                                               '2013-09-18T00:00:00Z', 'Дійсне'),
                (13, 'А, В, С, D',                                             '2008-12-05T00:00:00Z', 'Дійсне'),
                (14, 'А, В, С',                                                '2011-04-12T00:00:00Z', 'Дійсне'),
                (16, 'В, С',                                                   '2015-01-28T00:00:00Z', 'Дійсне'),
                (17, 'В',                                                      '2017-10-03T00:00:00Z', 'Дійсне'),
                (26, 'А, С',                                                   '2014-06-20T00:00:00Z', 'Дійсне'),
                (29, 'А, А1, В, В1, С, С1, D, D1, BE, C1E, CE, D1E, DE',     '2007-03-15T00:00:00Z', 'Безстрокове'),
                (30, 'А, В, С, А1, B1, C1',                                   '2010-08-08T00:00:00Z', 'Дійсне'),
                (31, 'В, В1',                                                  '2016-11-17T00:00:00Z', 'Дійсне'),
                (32, 'В, С, А',                                                '2013-02-25T00:00:00Z', 'Дійсне'),
                (34, 'В',                                                      '2018-05-10T00:00:00Z', 'Дійсне'),
                (35, 'В, С, С1',                                               '2015-09-30T00:00:00Z', 'Дійсне'),
                (36, 'В, В1',                                                  '2017-04-14T00:00:00Z', 'Дійсне'),
                (37, 'B, С',                                                   '2016-07-22T00:00:00Z', 'Дійсне'),
                (45, 'А1, А, В, В1, С1, С, D1, D, BE, C1E, CE, D1E, DE',     '2006-01-10T00:00:00Z', 'Безстрокове'),
                (49, 'В',                                                      '2019-03-05T00:00:00Z', 'Дійсне'),
                (50, 'А, В',                                                   '2015-12-20T00:00:00Z', 'Дійсне'),
                (52, 'А1, А, В1, В, С1, С',                                   '2012-06-18T00:00:00Z', 'Дійсне'),
                (53, 'А',                                                      '2014-10-28T00:00:00Z', 'Дійсне'),
                (54, 'А, В, С',                                                '2013-08-15T00:00:00Z', 'Дійсне'),
                (55, 'В',                                                      '2020-01-22T00:00:00Z', 'Дійсне'),
                (56, 'А, В',                                                   '2016-05-30T00:00:00Z', 'Дійсне'),
                (57, 'А, А1, В, В1, С, С1, СЕ',                               '2009-11-12T00:00:00Z', 'Дійсне'),
                (58, 'А, В',                                                   '2017-08-25T00:00:00Z', 'Дійсне'),
                (62, 'B',                                                      '2018-02-14T00:00:00Z', 'Дійсне'),
                (67, 'В',                                                      '2019-07-08T00:00:00Z', 'Дійсне'),
                (68, 'А',                                                      '2015-04-18T00:00:00Z', 'Дійсне'),
                (69, 'А, В',                                                   '2016-09-10T00:00:00Z', 'Дійсне');
            ");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"DELETE FROM ""DriverLicenses"" WHERE ""InspectorId"" IN (1,4,5,6,7,8,11,12,13,14,16,17,26,29,30,31,32,34,35,36,37,45,49,50,52,53,54,55,56,57,58,62,67,68,69);");

            migrationBuilder.AlterColumn<string>(
                name: "Category",
                table: "DriverLicenses",
                type: "character varying(10)",
                maxLength: 10,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(100)",
                oldMaxLength: 100);
        }
    }
}
