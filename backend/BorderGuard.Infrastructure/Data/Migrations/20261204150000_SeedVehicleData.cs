using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BorderGuard.Infrastructure.Data.Migrations
{
    public partial class SeedVehicleData : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Clean existing data (respect FK order)
            migrationBuilder.Sql(@"
                DELETE FROM ""InspectorVehicles"";
                DELETE FROM ""Vehicles"";
                DELETE FROM ""VehicleTypes"";
            ");

            // 1. Seed VehicleTypes (7 types)
            migrationBuilder.Sql(@"
                INSERT INTO ""VehicleTypes"" (""Id"", ""Name"") VALUES
                (1, 'ТЗСП'),
                (2, 'вантажний'),
                (3, 'мікроавтобус'),
                (4, 'автобус'),
                (5, 'мотоцикл'),
                (6, 'квадроцикл'),
                (7, 'снігохід');
                SELECT setval('""VehicleTypes_Id_seq""', 7);
            ");

            // 2. Seed Vehicles (70 records)
            // SubdivisionId mapping:
            //   Ставицький → 5 (Горонглаб)
            //   Пивовар → 6 (Косине)
            //   Ващенко, Солнокі → 7 (Велика Бийгань)
            //   Донченко → 9 (Бодалово)
            //   Лисенко → 14 (Велика Паладь)
            //   Кляп → 15 (Дякове)
            //   Третяк → 16 (Дюла)
            //   Ігнатюк → 21 (Велятино)
            //   Ковальчук С. → 24 (Тячів)
            //   Павлюк → 29 (Великий Бичків)
            migrationBuilder.Sql(@"
                INSERT INTO ""Vehicles"" (""Id"", ""SubdivisionId"", ""VehicleTypeId"", ""Brand"", ""Model"", ""RegistrationNumber"", ""Color"", ""Year"") VALUES
                -- Ставицький (SubdivisionId=5)
                (1,  5, 1, 'ВАЗ',          '21230',                  'АО 022 В', '', NULL),
                (2,  5, 1, 'Land Rover',    'Defender 110',           'АО 030 В', '', NULL),
                (3,  5, 1, 'Renault',       'Duster',                 'АО 131 В', '', NULL),
                (4,  5, 2, 'УАЗ',          '3303',                   'АО 149 В', '', NULL),
                (5,  5, 1, 'УАЗ',          '31519-095',              'АО 156 В', '', NULL),
                (6,  5, 6, 'CF-MOTO',      '400AU-L',                'АО 755 В', '', NULL),
                -- Пивовар (SubdivisionId=6)
                (7,  6, 1, 'УАЗ',          '315195-030',             'АО 023 В', '', NULL),
                (8,  6, 1, 'KIA',          'SORENTO',                'АО 037 В', '', NULL),
                (9,  6, 1, 'Renault',       'Duster',                 'АО 360 В', '', NULL),
                (10, 6, 5, 'FORTE',        'CROSS 250',              'АО 716 В', '', NULL),
                (11, 6, 6, 'POLARIS',      'TOURING SPORTSMAN 500HO','АО 884 В', '', NULL),
                -- Ващенко (SubdivisionId=7)
                (12, 7, 1, 'Renault',       'Duster',                 'АО 025 В', '', NULL),
                (13, 7, 1, 'Mitsubishi',   'L200 2.4 TD',            'АО 108 В', '', NULL),
                -- Солнокі (SubdivisionId=7)
                (14, 7, 1, 'УАЗ',          '31514',                  'АО 042 В', '', NULL),
                (15, 7, 1, 'HYUNDAI',      'SANTA FE',               'АО 044 В', '', NULL),
                (16, 7, 2, 'ГАЗ',          '330232-414',             'АО 045 В', '', NULL),
                (17, 7, 1, 'Renault',       'Duster',                 'АО 158 В', '', NULL),
                (18, 7, 5, 'ММВЗ',         'С4 125',                 'АО 707 В', '', NULL),
                (19, 7, 5, 'ММВЗ',         'С4 125',                 'АО 711 В', '', NULL),
                -- Донченко (SubdivisionId=9)
                (20, 9, 1, 'УАЗ',          '31512',                  'АО 059 В', '', NULL),
                (21, 9, 1, 'УАЗ',          '31519',                  'АО 060 В', '', NULL),
                (22, 9, 2, 'УАЗ',          '452Д',                   'АО 061 В', '', NULL),
                (23, 9, 1, 'Renault',       'Duster',                 'АО 140 В', '', NULL),
                -- Лисенко П. (SubdivisionId=14)
                (24, 14, 2, 'Mercedes Benz','Unimog U4000',           'АО 071 В', '', NULL),
                (25, 14, 1, 'Renault',      'Duster',                 'АО 089 В', '', NULL),
                (26, 14, 3, 'ГАЗ',         '32213',                  'АО 103 В', '', NULL),
                (27, 14, 1, 'Mitsubishi',   'L200 2.4 TD',            'АО 125 В', '', NULL),
                (28, 14, 1, 'Renault',      'Duster',                 'АО 130 В', '', NULL),
                (29, 14, 1, 'ISUZU',       'D-MAX',                  'АО 137 В', '', NULL),
                (30, 14, 1, 'Skoda',       'OCTAVIA Classic',        'АО 188 В', '', NULL),
                (31, 14, 1, 'УАЗ',         '31519',                  'АО 355 В', '', NULL),
                (32, 14, 2, 'Volkswagen',  'Transporter',            'АО 424 В', '', NULL),
                (33, 14, 5, 'ММВЗ',        'С4 125',                 'АО 731 В', '', NULL),
                (34, 14, 5, 'ММВЗ',        '3.119 (М 125)',          'АО 732 В', '', NULL),
                (35, 14, 5, 'ММВЗ',        'С4 125',                 'АО 733 В', '', NULL),
                (36, 14, 7, 'POLARIS',     'TURBO IQ LXT',           'АО 735 В', '', NULL),
                (37, 14, 5, 'ММВЗ',        '3.119 (М 125)',          'АО 756 В', '', NULL),
                (38, 14, 5, 'ММВЗ',        '3.119 (М 125)',          'АО 757 В', '', NULL),
                -- Кляп (SubdivisionId=15)
                (39, 15, 1, 'Renault',      'Duster',                 'АО 083 В', '', NULL),
                (40, 15, 1, 'Renault',      'Duster',                 'АО 085 В', '', NULL),
                -- Третяк (SubdivisionId=16)
                (41, 16, 1, 'Renault',      'Duster',                 'АО 074 В', '', NULL),
                (42, 16, 1, 'ВАЗ',         '21230',                  'АО 094 В', '', NULL),
                (43, 16, 2, 'УАЗ',         '3303',                   'АО 106 В', '', NULL),
                (44, 16, 4, 'Mercedes Benz','Unimog U4000',           'АО 119 В', '', NULL),
                (45, 16, 1, 'Ford',        'Ranger',                 'АО 364 В', '', NULL),
                (46, 16, 1, 'Dacia',       'Duster',                 'АО 377 В', '', NULL),
                (47, 16, 6, 'Polaris',     'Sportsman Touring 500 HO','АО 739 В', '', NULL),
                (48, 16, 5, 'ММВЗ',        '3.119 (М 125)',          'АО 745 В', '', NULL),
                (49, 16, 6, 'CAN AM',      'Bombardier Renegade',    'АО 788 В', '', NULL),
                -- Ігнатюк (SubdivisionId=21)
                (50, 21, 2, 'ГАЗ',         '33023',                  'АО 041 В', '', NULL),
                (51, 21, 1, 'Jeep',        'Grand Cherokee',         'АО 067 В', '', NULL),
                (52, 21, 1, 'Mitsubishi',  'Pajero',                 'АО 100 В', '', NULL),
                (53, 21, 1, 'УАЗ',         '31519',                  'АО 101 В', '', NULL),
                (54, 21, 5, 'ММВЗ',        '3.119 (М 125)',          'АО 751 В', '', NULL),
                (55, 21, 5, 'ММВЗ',        '3.119 (М 125)',          'АО 753 В', '', NULL),
                -- Ковальчук С. (SubdivisionId=24)
                (56, 24, 1, 'Kia',         'Sportage',               'АО 006 В', '', NULL),
                (57, 24, 1, 'Volkswagen',  'Amarok',                 'АО 114 В', '', NULL),
                (58, 24, 1, 'ВАЗ',         '21213',                  'АО 117 В', '', NULL),
                (59, 24, 1, 'Mercedes Benz','Vito 112',               'АО 118 В', '', NULL),
                (60, 24, 1, 'Renault',      'Duster',                 'АО 120 В', '', NULL),
                (61, 24, 2, 'УАЗ',         '3303',                   'АО 121 В', '', NULL),
                (62, 24, 1, 'BMW',         'X3',                     'АО 124 В', '', NULL),
                (63, 24, 1, 'ВАЗ',         '21230',                  'АО 129 В', '', NULL),
                (64, 24, 1, 'NISSAN',      'X-TRAIL',                'АО 139 В', '', NULL),
                -- Павлюк (SubdivisionId=29)
                (65, 29, 1, 'ВАЗ',         '21230',                  'АО 021 В', '', NULL),
                (66, 29, 1, 'Renault',      'Duster',                 'АО 091 В', '', NULL),
                (67, 29, 1, 'Mitsubishi',  'L200 2.4 TD',            'АО 159 В', '', NULL),
                (68, 29, 2, 'ГАЗ',         '33021',                  'АО 411 В', '', NULL),
                (69, 29, 1, 'Opel',        'Mokka',                  'АО 416 В', '', NULL),
                (70, 29, 1, 'Jeep',        'Commander',              'АО 420 В', '', NULL);
                SELECT setval('""Vehicles_Id_seq""', 70);
            ");

            // 3. Seed InspectorVehicles (70 records)
            migrationBuilder.Sql(@"
                INSERT INTO ""InspectorVehicles"" (""Id"", ""InspectorId"", ""VehicleId"") VALUES
                -- Ставицький (InspectorId=4)
                (1,  4, 1),
                (2,  4, 2),
                (3,  4, 3),
                (4,  4, 4),
                (5,  4, 5),
                (6,  4, 6),
                -- Пивовар (InspectorId=8)
                (7,  8, 7),
                (8,  8, 8),
                (9,  8, 9),
                (10, 8, 10),
                (11, 8, 11),
                -- Ващенко (InspectorId=9)
                (12, 9, 12),
                (13, 9, 13),
                -- Солнокі (InspectorId=11)
                (14, 11, 14),
                (15, 11, 15),
                (16, 11, 16),
                (17, 11, 17),
                (18, 11, 18),
                (19, 11, 19),
                -- Донченко (InspectorId=32)
                (20, 32, 20),
                (21, 32, 21),
                (22, 32, 22),
                (23, 32, 23),
                -- Лисенко П. (InspectorId=45)
                (24, 45, 24),
                (25, 45, 25),
                (26, 45, 26),
                (27, 45, 27),
                (28, 45, 28),
                (29, 45, 29),
                (30, 45, 30),
                (31, 45, 31),
                (32, 45, 32),
                (33, 45, 33),
                (34, 45, 34),
                (35, 45, 35),
                (36, 45, 36),
                (37, 45, 37),
                (38, 45, 38),
                -- Кляп (InspectorId=49)
                (39, 49, 39),
                (40, 49, 40),
                -- Третяк (InspectorId=52)
                (41, 52, 41),
                (42, 52, 42),
                (43, 52, 43),
                (44, 52, 44),
                (45, 52, 45),
                (46, 52, 46),
                (47, 52, 47),
                (48, 52, 48),
                (49, 52, 49),
                -- Ігнатюк (InspectorId=56)
                (50, 56, 50),
                (51, 56, 51),
                (52, 56, 52),
                (53, 56, 53),
                (54, 56, 54),
                (55, 56, 55),
                -- Ковальчук С. (InspectorId=69)
                (56, 69, 56),
                (57, 69, 57),
                (58, 69, 58),
                (59, 69, 59),
                (60, 69, 60),
                (61, 69, 61),
                (62, 69, 62),
                (63, 69, 63),
                (64, 69, 64),
                -- Павлюк (InspectorId=22)
                (65, 22, 65),
                (66, 22, 66),
                (67, 22, 67),
                (68, 22, 68),
                (69, 22, 69),
                (70, 22, 70);
                SELECT setval('""InspectorVehicles_Id_seq""', 70);
            ");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                DELETE FROM ""InspectorVehicles"";
                DELETE FROM ""Vehicles"";
                DELETE FROM ""VehicleTypes"";
            ");
        }
    }
}
