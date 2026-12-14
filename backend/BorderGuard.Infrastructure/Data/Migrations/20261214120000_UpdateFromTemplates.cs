using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BorderGuard.Infrastructure.Data.Migrations
{
    public partial class UpdateFromTemplates : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // ============================================================
            // 1. ОНОВЛЕННЯ ПІБ (повні імена з Довідки ПМО)
            // ============================================================
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Артем',           ""Patronymic"" = 'Станіславович'  WHERE ""Id"" = 1;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Сергій',          ""Patronymic"" = 'Анатолійович'   WHERE ""Id"" = 4;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Роман',           ""Patronymic"" = 'Миронович'      WHERE ""Id"" = 5;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Василь',          ""Patronymic"" = 'Васильович'     WHERE ""Id"" = 6;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Віталій',         ""Patronymic"" = 'Олегович'       WHERE ""Id"" = 7;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Сергій',          ""Patronymic"" = 'Миколайович'    WHERE ""Id"" = 8;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Ференц',          ""Patronymic"" = 'Федорович'      WHERE ""Id"" = 11;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Володимир',       ""Patronymic"" = 'Богданович'     WHERE ""Id"" = 12;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Михайло',         ""Patronymic"" = 'Васильович'     WHERE ""Id"" = 13;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Сергій',          ""Patronymic"" = 'Юрійович'       WHERE ""Id"" = 14;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Тарас',           ""Patronymic"" = 'Петрович'       WHERE ""Id"" = 16;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Тимофій',         ""Patronymic"" = 'Іванович'       WHERE ""Id"" = 17;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Іван',            ""Patronymic"" = 'Іванович'       WHERE ""Id"" = 19;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Давид',           ""Patronymic"" = 'Богданович'     WHERE ""Id"" = 23;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Михайло',         ""Patronymic"" = 'Іванович'       WHERE ""Id"" = 26;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Іван',            ""Patronymic"" = 'Юрійович'       WHERE ""Id"" = 27;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Петро',           ""Patronymic"" = 'Іванович'       WHERE ""Id"" = 29;
                UPDATE ""Inspectors"" SET ""LastName""  = 'Шорбан', ""FirstName"" = 'Юрій', ""Patronymic"" = 'Семенович' WHERE ""Id"" = 30;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Олександр',       ""Patronymic"" = 'Олександрович'  WHERE ""Id"" = 31;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Назар',           ""Patronymic"" = 'Валерійович'    WHERE ""Id"" = 32;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Олександр',       ""Patronymic"" = 'Миколайович'    WHERE ""Id"" = 34;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Олександр',       ""Patronymic"" = 'Вікторович'     WHERE ""Id"" = 35;
                UPDATE ""Inspectors"" SET ""LastName""  = 'Костак', ""FirstName"" = 'Олег', ""Patronymic"" = 'Михайлович' WHERE ""Id"" = 36;
                UPDATE ""Inspectors"" SET ""LastName""  = 'Касимов', ""FirstName"" = 'Рустам', ""Patronymic"" = 'Адилжанович' WHERE ""Id"" = 37;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Євгеній',         ""Patronymic"" = 'Володимирович'  WHERE ""Id"" = 39;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Олександр',       ""Patronymic"" = 'Олександрович'  WHERE ""Id"" = 44;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Петро',           ""Patronymic"" = 'Миколайович'    WHERE ""Id"" = 45;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Юрій',            ""Patronymic"" = 'Васильович'     WHERE ""Id"" = 50;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Олег',            ""Patronymic"" = 'Миколайович'    WHERE ""Id"" = 52;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Василь',          ""Patronymic"" = 'Юрійович'       WHERE ""Id"" = 53;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Михайло',         ""Patronymic"" = 'Іванович'       WHERE ""Id"" = 54;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Віталій',         ""Patronymic"" = 'Іванович'       WHERE ""Id"" = 55;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Микола',          ""Patronymic"" = 'Іванович'       WHERE ""Id"" = 56;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Іван',            ""Patronymic"" = 'Васильович'     WHERE ""Id"" = 57;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Дмитро',          ""Patronymic"" = 'Миколайович'    WHERE ""Id"" = 58;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Тарас',           ""Patronymic"" = 'Анатолійович'   WHERE ""Id"" = 62;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'В''ячеслав',      ""Patronymic"" = 'Миколайович'    WHERE ""Id"" = 63;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Артем',           ""Patronymic"" = 'Володимирович'  WHERE ""Id"" = 66;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Ростислав-Іван',  ""Patronymic"" = 'Олегович'       WHERE ""Id"" = 67;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Дмитро',          ""Patronymic"" = 'Томович'        WHERE ""Id"" = 68;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Сергій',          ""Patronymic"" = 'Володимирович'  WHERE ""Id"" = 69;
            ");

            // ============================================================
            // 2. НОВІ / ОНОВЛЕНІ ІНСПЕКТОРИ
            // ============================================================

            // Кляп Іван Омелянович — замість вакантної Id=33 (Бодалово, Sub=9)
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET
                    ""PositionId""      = 5,
                    ""MilitaryRank""    = 'молодший сержант',
                    ""LastName""        = 'Кляп',
                    ""FirstName""       = 'Іван',
                    ""Patronymic""      = 'Омелянович',
                    ""AppointmentDate"" = '2026-11-14T00:00:00Z',
                    ""IsVacant""        = false
                WHERE ""Id"" = 33;
            ");

            // Сейпі Атілло Йосипович — замість Павлова Id=59 (Ракош, Sub=22)
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET
                    ""MilitaryRank""    = 'старший сержант',
                    ""LastName""        = 'Сейпі',
                    ""FirstName""       = 'Атілло',
                    ""Patronymic""      = 'Йосипович',
                    ""AppointmentDate"" = '2026-10-22T00:00:00Z'
                WHERE ""Id"" = 59;
            ");

            // ============================================================
            // 3. ЗАМІНА ВОДІЙСЬКИХ ПОСВІДЧЕНЬ
            // ============================================================
            migrationBuilder.Sql(@"DELETE FROM ""DriverLicenses"";");

            migrationBuilder.Sql(@"
                INSERT INTO ""DriverLicenses"" (""InspectorId"", ""Category"", ""ObtainedDate"", ""Status"") VALUES
                (1,  'В',                                                      '2014-04-22T00:00:00Z', 'Дійсне'),
                (4,  'В, С',                                                   '1995-10-31T00:00:00Z', 'Безстрокове'),
                (5,  'А, А1, В, В1',                                           '2015-04-28T00:00:00Z', 'Дійсне'),
                (6,  'А, А1, В, В1',                                           '2009-07-31T00:00:00Z', 'Безстрокове'),
                (7,  'А, А1, В, В1',                                           '2024-08-01T00:00:00Z', 'Дійсне'),
                (8,  'А, А1, В, В1',                                           '2011-11-11T00:00:00Z', 'Дійсне'),
                (11, 'А, В, С',                                                '2019-05-24T00:00:00Z', 'Дійсне'),
                (12, 'А, В, В1',                                               '2011-07-15T00:00:00Z', 'Дійсне'),
                (13, 'А1, А, В1, В, С1, С, D1, D',                            '2021-01-22T00:00:00Z', 'Дійсне'),
                (14, 'А, В, С',                                                '1994-03-21T00:00:00Z', 'Безстрокове'),
                (16, 'В, С',                                                   '2021-04-29T00:00:00Z', 'Дійсне'),
                (17, 'В',                                                      '1999-02-25T00:00:00Z', 'Безстрокове'),
                (26, 'А, В, С',                                                '2011-08-26T00:00:00Z', 'Дійсне'),
                (29, 'А, А1, В, В1, С, С1, D, D1, BE, C1E, CE, D1E, DE',     '2011-04-26T00:00:00Z', 'Дійсне'),
                (30, 'А, В, С, А1, B1, C1',                                   '2013-05-16T00:00:00Z', 'Дійсне'),
                (31, 'В, В1',                                                  '2016-12-30T00:00:00Z', 'Дійсне'),
                (32, 'В, С, А',                                                '2023-02-04T00:00:00Z', 'Дійсне'),
                (33, 'В',                                                      '1997-02-01T00:00:00Z', 'Безстрокове'),
                (34, 'В',                                                      '2013-06-19T00:00:00Z', 'Дійсне'),
                (35, 'В, С, С1',                                               '2010-07-07T00:00:00Z', 'Безстрокове'),
                (36, 'В, В1',                                                  '2017-09-28T00:00:00Z', 'Дійсне'),
                (37, 'В, С',                                                   '1994-07-08T00:00:00Z', 'Безстрокове'),
                (44, 'В',                                                      '2026-06-02T00:00:00Z', 'Дійсне'),
                (45, 'А1, А, В1, В, С1, С, D1, D, ВЕ, С1Е, СЕ, D1E, DE',    '2017-12-28T00:00:00Z', 'Дійсне'),
                (50, 'А, В',                                                   '2007-05-11T00:00:00Z', 'Безстрокове'),
                (52, 'А, В',                                                   '2002-05-22T00:00:00Z', 'Дійсне'),
                (53, 'А, В',                                                   '2003-01-01T00:00:00Z', 'Безстрокове'),
                (54, 'А, В, С',                                                '2011-04-14T00:00:00Z', 'Дійсне'),
                (55, 'В',                                                      '1998-05-16T00:00:00Z', 'Безстрокове'),
                (56, 'В',                                                      '2009-04-03T00:00:00Z', 'Безстрокове'),
                (57, 'А1, А, В, В1, С, С1, СЕ',                               '2023-05-26T00:00:00Z', 'Дійсне'),
                (58, 'В',                                                      '2021-08-20T00:00:00Z', 'Дійсне'),
                (59, 'А, В',                                                   '2009-08-07T00:00:00Z', 'Безстрокове'),
                (62, 'А, B1, В',                                               '2017-11-14T00:00:00Z', 'Дійсне'),
                (67, 'В',                                                      '2023-10-03T00:00:00Z', 'Дійсне'),
                (68, 'А',                                                      '1994-02-25T00:00:00Z', 'Безстрокове'),
                (69, 'А, В',                                                   '2020-10-22T00:00:00Z', 'Дійсне');
            ");

            // ============================================================
            // 4. ЗАМІНА ТРАНСПОРТНИХ ЗАСОБІВ
            // ============================================================

            // Очистити закріплення та ТЗ
            migrationBuilder.Sql(@"
                DELETE FROM ""InspectorVehicles"";
                DELETE FROM ""Vehicles"";
            ");

            // Вставити ТЗ тільки ті що є в довідці
            migrationBuilder.Sql(@"
                INSERT INTO ""Vehicles"" (""Id"", ""SubdivisionId"", ""VehicleTypeId"", ""Brand"", ""Model"", ""RegistrationNumber"", ""Color"", ""Year"") VALUES
                -- віпс «Горонглаб» (Sub=5)
                (1,  5,  1, 'Renault',    'Duster',                 'АО 131 В', '', NULL),
                -- віпс «Косине» (Sub=6)
                (2,  6,  5, 'ММВЗ',      'С4 125',                 'АО 706 В', '', NULL),
                (3,  6,  5, 'FORTE',     'CROSS 250',              'АО 716 В', '', NULL),
                (4,  6,  1, 'Renault',    'Duster',                 'АО 360 В', '', NULL),
                -- віпс «Велика Бийгань» (Sub=7)
                (5,  7,  5, 'ММВЗ',      'С4 125',                 'АО 707 В', '', NULL),
                (6,  7,  1, 'Renault',    'Duster',                 'АО 158 В', '', NULL),
                -- віпс «Лужанка» (Sub=8)
                (7,  8,  5, 'ММВЗ',      'С4 125',                 'АО 701 В', '', NULL),
                (8,  8,  5, 'ММВЗ',      'С4 125',                 'АО 700 В', '', NULL),
                (9,  8,  1, 'Renault',    'Duster',                 'АО 187 В', '', NULL),
                -- віпс «Бодалово» (Sub=9)
                (10, 9,  5, 'ММВЗ',      'С4 125',                 'АО 720 В', '', NULL),
                (11, 9,  5, 'ММВЗ',      'С4 125',                 'АО 711 В', '', NULL),
                (12, 9,  1, 'УАЗ',       '31519',                  'АО 060 В', '', NULL),
                -- віпс «Вилок» (Sub=13)
                (13, 13, 1, 'Renault',    'Duster',                 'АО 066 В', '', NULL),
                -- віпс «Велика Паладь» (Sub=14)
                (14, 14, 5, 'ММВЗ',      'С4 125',                 'АО 731 В', '', NULL),
                (15, 14, 1, 'Renault',    'Duster',                 'АО 089 В', '', NULL),
                -- віпс «Дюла» (Sub=16)
                (16, 16, 5, 'ММВЗ',      '3.119 (М 125)',          'АО 745 В', '', NULL),
                (17, 16, 1, 'Ford',       'Ranger',                 'АО 364 В', '', NULL),
                -- віпс «Хижа» (Sub=17)
                (18, 17, 5, 'Husqvarna',  'TE450',                  'АО 728 В', '', NULL),
                (19, 17, 1, 'Ford',       'Focus',                  'АО 143 В', '', NULL),
                -- віпс «Яблунівка» (Sub=23)
                (20, 23, 5, 'ММВЗ',      'С4 125',                 'АО 714 В', '', NULL),
                -- віпс «Ракош» (Sub=22)
                (21, 22, 5, 'ММВЗ',      '3.119 (М 125)',          'АО 756 В', '', NULL),
                -- віпс «Велятино» (Sub=21)
                (22, 21, 5, 'ММВЗ',      '3.119 (М 125)',          'АО 751 В', '', NULL),
                (23, 21, 1, 'Ford',       'Focus',                  'АО 161 В', '', NULL),
                -- віпс «Тячів» (Sub=24)
                (24, 24, 5, 'ММВЗ',      'С4 125',                 'АО 752 В', '', NULL),
                (25, 24, 1, 'Ford',       'Focus',                  'АО 123 В', '', NULL),
                (26, 24, 5, 'ММВЗ',      'С4 125',                 'АО 765 В', '', NULL),
                -- віпс «Солотвино» (Sub=26)
                (27, 26, 1, 'Renault',    'Duster',                 'АО 074 В', '', NULL),
                (28, 26, 1, 'Renault',    'Duster',                 'АО 078 В', '', NULL),
                -- віпс «Ділове» (Sub=30)
                (29, 30, 5, 'ММВЗ',      'С4 125',                 'АО 787 В', '', NULL),
                -- віпс «Богдан» (Sub=31)
                (30, 31, 5, 'ENDURO',    '',                        'АО 730 В', '', NULL),
                (31, 31, 1, 'Renault',    'Duster',                 'АО 058 В', '', NULL),
                (32, 31, 5, 'KTM',       '',                        'АО 781 В', '', NULL);
                SELECT setval('""Vehicles_Id_seq""', 32);
            ");

            // ============================================================
            // 5. ЗАКРІПЛЕННЯ ТЕХНІКИ (індивідуальне)
            // ============================================================
            migrationBuilder.Sql(@"
                INSERT INTO ""InspectorVehicles"" (""Id"", ""InspectorId"", ""VehicleId"") VALUES
                -- Ставицький → Дастер АО 131 В
                (1,  4,  1),
                -- Ірчак → Мотоцикл Мінськ АО 706 В
                (2,  6,  2),
                -- Матвійчук → Мотоцикл Форте АО 716 В
                (3,  7,  3),
                -- Пивовар → Дастер АО 360 В
                (4,  8,  4),
                -- Солнокі → Мотоцикл Мінськ АО 707 В + Дастер АО 158 В
                (5,  11, 5),
                (6,  11, 6),
                -- Щока → Мотоцикл Мінськ АО 701 В
                (7,  13, 7),
                -- Яндола → Мотоцикл Мінськ АО 700 В
                (8,  14, 8),
                -- Лупша → Дастер АО 187 В
                (9,  31, 9),
                -- Донченко → Мотоцикл Мінськ АО 720 В + АО 711 В
                (10, 32, 10),
                (11, 32, 11),
                -- Кляп → УАЗ АО 060 В
                (12, 33, 12),
                -- Касимов → Рено Дастер АО 066 В
                (13, 37, 13),
                -- Лисенко → Мотоцикл Мінськ АО 731 В + Renault Duster АО 089 В
                (14, 45, 14),
                (15, 45, 15),
                -- Бігун → Мотоцикл Мінськ АО 745 В
                (16, 50, 16),
                -- Третяк → Форд АО 364 В
                (17, 52, 17),
                -- Мушка → Мотоцикл Husqvarna АО 728 В
                (18, 53, 18),
                -- Шкурган → Мотоцикл Husqvarna АО 728 В (спільне)
                (19, 54, 18),
                -- Плиска → Форд Фокус АО 143 В
                (20, 55, 19),
                -- Андреїв → Мотоцикл Мінськ АО 714 В
                (21, 62, 20),
                -- Сейпі → Мотоцикл Мінськ АО 756 В
                (22, 59, 21),
                -- Кондраш → Мотоцикл Мінськ АО 751 В
                (23, 57, 22),
                -- Станківський → Форд Фокус АО 161 В
                (24, 58, 23),
                -- Горєнков → Мотоцикл Мінськ АО 752 В
                (25, 68, 24),
                -- Ковальчук С. → Ford Focus АО 123 В + Мотоцикл Мінськ АО 765 В
                (26, 69, 25),
                (27, 69, 26),
                -- Корсак → Дастер АО 074 В + АО 078 В
                (28, 17, 27),
                (29, 17, 28),
                -- Манівлець → Мотоцикл Мінськ АО 787 В
                (30, 26, 29),
                -- Бочкор → ENDURO АО 730 В
                (31, 29, 30),
                -- Шорбан → Дастер АО 058 В + KTM АО 781 В
                (32, 30, 31),
                (33, 30, 32);
                SELECT setval('""InspectorVehicles_Id_seq""', 33);
            ");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Revert names to abbreviated (partial rollback)
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET ""FirstName"" = 'А.', ""Patronymic"" = 'С.' WHERE ""Id"" = 1;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'С.', ""Patronymic"" = 'А.' WHERE ""Id"" = 4;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'Р.', ""Patronymic"" = 'М.' WHERE ""Id"" = 5;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'В.', ""Patronymic"" = 'В.' WHERE ""Id"" = 6;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'В.', ""Patronymic"" = 'О.' WHERE ""Id"" = 7;
                UPDATE ""Inspectors"" SET ""FirstName"" = 'С.', ""Patronymic"" = 'М.' WHERE ""Id"" = 8;
                UPDATE ""Inspectors"" SET ""LastName"" = 'Шарбак', ""FirstName"" = 'Ю.', ""Patronymic"" = 'С.' WHERE ""Id"" = 30;
                UPDATE ""Inspectors"" SET ""LastName"" = 'Костак', ""FirstName"" = 'А.', ""Patronymic"" = 'М.' WHERE ""Id"" = 36;
                UPDATE ""Inspectors"" SET ""LastName"" = 'Касумов', ""FirstName"" = 'Р.', ""Patronymic"" = 'А.' WHERE ""Id"" = 37;
            ");

            // Revert Кляп back to vacant
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET
                    ""PositionId"" = 3, ""MilitaryRank"" = '', ""LastName"" = 'Вакантна',
                    ""FirstName"" = 'посада', ""Patronymic"" = '', ""AppointmentDate"" = NULL, ""IsVacant"" = true
                WHERE ""Id"" = 33;
            ");

            // Revert Сейпі back to Павлов
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET
                    ""MilitaryRank"" = 'штаб-сержант', ""LastName"" = 'Павлов',
                    ""FirstName"" = 'О.', ""Patronymic"" = 'В.',
                    ""AppointmentDate"" = '2024-10-21T00:00:00Z'
                WHERE ""Id"" = 59;
            ");
        }
    }
}
