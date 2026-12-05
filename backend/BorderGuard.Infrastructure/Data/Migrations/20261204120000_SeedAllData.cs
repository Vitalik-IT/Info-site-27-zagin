using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BorderGuard.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedAllData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // ============================================================
            // 0. CLEAN EXISTING DATA (in correct order for FK constraints)
            // ============================================================
            migrationBuilder.Sql(@"
                DELETE FROM ""DetentionResults"";
                DELETE FROM ""ActivityResults"";
                DELETE FROM ""InspectorVehicles"";
                DELETE FROM ""DriverLicenses"";
                DELETE FROM ""Inspectors"";
                DELETE FROM ""Staffings"";
                DELETE FROM ""Vehicles"";
                UPDATE ""Users"" SET ""SubdivisionId"" = NULL;
                DELETE FROM ""Subdivisions"";
                DELETE FROM ""Articles"";
                DELETE FROM ""Positions"";
            ");

            // ============================================================
            // 1. POSITIONS
            // ============================================================
            migrationBuilder.Sql(@"
                INSERT INTO ""Positions"" (""Id"", ""Title"", ""SortOrder"") VALUES
                (1, 'ІПС-1 категорії НГ', 1),
                (2, 'ІПС-1 категорії', 2),
                (3, 'ІПС-2 категорії', 3),
                (4, 'ІПС-1 категорії - водій', 4),
                (5, 'ІПС-2 категорії - водій', 5);
                SELECT setval('""Positions_Id_seq""', 5);
            ");

            // ============================================================
            // 2. ARTICLES (КУпАП)
            // ============================================================
            migrationBuilder.Sql(@"
                INSERT INTO ""Articles"" (""Id"", ""Code"", ""Description"", ""IsActive"") VALUES
                (1, 'ч.1 ст.204-1', 'ч.1 ст.204-1 КУпАП - Незаконне перетинання державного кордону', true),
                (2, 'ч.2 ст.204-1', 'ч.2 ст.204-1 КУпАП - Незаконне перетинання державного кордону (повторно)', true),
                (3, 'ч.1 ст.202', 'ч.1 ст.202 КУпАП - Порушення прикордонного режиму', true);
                SELECT setval('""Articles_Id_seq""', 3);
            ");

            // ============================================================
            // 3. SUBDIVISIONS - Parent VPS
            // ============================================================
            migrationBuilder.Sql(@"
                INSERT INTO ""Subdivisions"" (""Id"", ""Name"", ""Type"", ""SortOrder"", ""IsActive"", ""ParentId"") VALUES
                (1, 'ВПС «Лужанка»', 'А', 1, true, NULL),
                (2, 'ВПС «Дякове»', 'А', 2, true, NULL),
                (3, 'ВПС «Тячів»', 'А', 3, true, NULL),
                (4, 'ВПС «Ділове»', 'А', 4, true, NULL);
            ");

            // ============================================================
            // 4. SUBDIVISIONS - Child VIPS/PPR under each VPS
            // ============================================================

            // --- Under ВПС «Лужанка» (ParentId=1) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Subdivisions"" (""Id"", ""Name"", ""Type"", ""SortOrder"", ""IsActive"", ""ParentId"") VALUES
                (5,  'віпс «Горонглаб»',      'Б', 1, true, 1),
                (6,  'віпс «Косине»',          'Б', 2, true, 1),
                (7,  'віпс «Велика Бийгань»',  'Б', 3, true, 1),
                (8,  'віпс «Лужанка»',         'Б', 4, true, 1),
                (9,  'віпс «Бодалово»',        'Б', 5, true, 1),
                (10, 'ппр «Дзвінкове»',        'Б', 6, true, 1),
                (11, 'ппр «Косино»',           'Б', 7, true, 1),
                (12, 'ппр «Лужанка»',          'Б', 8, true, 1);
            ");

            // --- Under ВПС «Дякове» (ParentId=2) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Subdivisions"" (""Id"", ""Name"", ""Type"", ""SortOrder"", ""IsActive"", ""ParentId"") VALUES
                (13, 'віпс «Вилок»',           'Б', 1, true, 2),
                (14, 'віпс «Велика Паладь»',   'Б', 2, true, 2),
                (15, 'віпс «Дякове»',          'Б', 3, true, 2),
                (16, 'віпс «Дюла»',            'Б', 4, true, 2),
                (17, 'віпс «Хижа»',            'Б', 5, true, 2),
                (18, 'ппр «Вилок»',            'Б', 6, true, 2),
                (19, 'ппр «Велика Паладь»',    'Б', 7, true, 2),
                (20, 'ппр «Дякове»',           'Б', 8, true, 2);
            ");

            // --- Under ВПС «Тячів» (ParentId=3) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Subdivisions"" (""Id"", ""Name"", ""Type"", ""SortOrder"", ""IsActive"", ""ParentId"") VALUES
                (21, 'віпс «Велятино»',        'Б', 1, true, 3),
                (22, 'віпс «Ракош»',           'Б', 2, true, 3),
                (23, 'віпс «Яблунівка»',       'Б', 3, true, 3),
                (24, 'віпс «Тячів»',           'Б', 4, true, 3),
                (25, 'віпс «Грушево»',         'Б', 5, true, 3),
                (26, 'віпс «Солотвино»',       'Б', 6, true, 3),
                (27, 'ппр «Солотвино»',        'Б', 7, true, 3),
                (28, 'ппр «Біла Церква»',      'Б', 8, true, 3);
            ");

            // --- Under ВПС «Ділове» (ParentId=4) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Subdivisions"" (""Id"", ""Name"", ""Type"", ""SortOrder"", ""IsActive"", ""ParentId"") VALUES
                (29, 'віпс «Великий Бичків»',  'Б', 1, true, 4),
                (30, 'віпс «Ділове»',          'Б', 2, true, 4),
                (31, 'віпс «Богдан»',          'Б', 3, true, 4);
                SELECT setval('""Subdivisions_Id_seq""', 31);
            ");

            // ============================================================
            // 5. INSPECTORS
            // ============================================================

            // --- віпс «Горонглаб» (SubdivisionId=5) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (1,  5, 1, 'майстер-сержант',   'Капіч',      'А.',  'С.', '2026-03-27T00:00:00Z', false, NULL),
                (2,  5, 3, '',                   'Вакантна',   'посада', '',  NULL,                   true,  NULL),
                (3,  5, 3, 'молодший сержант',   'Корх',       'О.',  'А.', '2026-03-27T00:00:00Z', false, NULL),
                (4,  5, 5, 'молодший сержант',   'Ставицький', 'С.',  'А.', '2026-03-27T00:00:00Z', false, NULL);
            ");

            // --- віпс «Косине» (SubdivisionId=6) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (5,  6, 1, 'штаб-сержант',      'Ямко',       'Р.',  'М.', '2026-03-27T00:00:00Z', false, NULL),
                (6,  6, 2, 'майстер-сержант',   'Ірчак',      'В.',  'В.', '2026-03-27T00:00:00Z', false, NULL),
                (7,  6, 3, 'старший сержант',   'Матвійчук',  'В.',  'О.', '2026-05-04T00:00:00Z', false, NULL),
                (8,  6, 5, 'майстер-сержант',   'Пивовар',    'С.',  'М.', '2026-07-27T00:00:00Z', false, NULL);
            ");

            // --- віпс «Велика Бийгань» (SubdivisionId=7) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (9,  7, 1, 'старший сержант',   'Ващенко',    'Р.',  'В.', '2026-03-27T00:00:00Z', false, NULL),
                (10, 7, 3, '',                   'Вакантна',   'посада', '',  NULL,                   true,  NULL),
                (11, 7, 4, 'молодший сержант',   'Солнокі',    'Ф.',  'Ф.', '2026-03-27T00:00:00Z', false, NULL);
            ");

            // --- віпс «Лужанка» (SubdivisionId=8) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (12, 8, 1, 'майстер-сержант',   'Кизик',      'В.',  'Б.', '2026-04-01T00:00:00Z', false, NULL),
                (13, 8, 3, 'майстер-сержант',   'Щока',       'М.',  'В.', '2026-04-01T00:00:00Z', false, NULL),
                (14, 8, 4, '',                   'Вакантна',   'посада', '',  NULL,                   true,  NULL);
            ");

            // --- віпс «Солотвино» (SubdivisionId=26) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (15, 26, 1, '',                   'Вакантна',   'посада', '',  NULL,                   true,  NULL),
                (16, 26, 2, 'головний сержант',  'Кваша',      'Т.',  'П.', '2025-12-10T00:00:00Z', false, NULL),
                (17, 26, 2, 'головний сержант',  'Корсак',     'Т.',  'І.', '2026-02-06T00:00:00Z', false, NULL),
                (18, 26, 4, '',                   'Вакантна',   'посада', '',  NULL,                   true,  NULL);
            ");

            // --- віпс «Великий Бичків» (SubdivisionId=29) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (19, 29, 1, 'сержант',           'Маскалюк',   'І.',  'І.', '2025-02-28T00:00:00Z', false, NULL),
                (20, 29, 2, '',                   'Вакантна',   'посада', '',  NULL,                   true,  NULL),
                (21, 29, 2, '',                   'Вакантна',   'посада', '',  NULL,                   true,  NULL),
                (22, 29, 4, 'молодший сержант',   'Павлюк',     'В.',  'М.', '2025-03-03T00:00:00Z', false, NULL);
            ");

            // --- віпс «Ділове» (SubdivisionId=30) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (23, 30, 1, 'старший сержант',   'Кондратовець','Д.', 'Б.', '2023-02-16T00:00:00Z', false, NULL),
                (24, 30, 2, '',                   'Вакантна',   'посада', '',  NULL,                   true,  NULL),
                (25, 30, 2, 'сержант',           'Ковальчук',  'А.',  'В.', '2024-08-28T00:00:00Z', false, NULL),
                (26, 30, 4, 'старший сержант',   'Манівлець',  'М.',  'І.', '2023-07-20T00:00:00Z', false, NULL);
            ");

            // --- віпс «Богдан» (SubdivisionId=31) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (27, 31, 1, 'сержант',           'Кабаль',     'І.',  'Ю.', '2025-03-03T00:00:00Z', false, NULL),
                (28, 31, 2, 'сержант',           'Антал',      'М.',  'І.', '2025-02-20T00:00:00Z', false, NULL),
                (29, 31, 2, 'молодший сержант',   'Бочкор',     'П.',  'І.', '2026-03-26T00:00:00Z', false, NULL),
                (30, 31, 4, 'молодший сержант',   'Шарбак',     'Ю.',  'С.', '2026-08-08T00:00:00Z', false, NULL);
                SELECT setval('""Inspectors_Id_seq""', 30);
            ");

            // ============================================================
            // 6. STAFFING (о/с - personnel per VIPS subdivision)
            // ============================================================
            migrationBuilder.Sql(@"
                INSERT INTO ""Staffings"" (""Id"", ""SubdivisionId"", ""ResourceType"", ""Authorized"", ""Actual"") VALUES
                (1,  5,  'о/с', 4, 3),
                (2,  6,  'о/с', 4, 4),
                (3,  7,  'о/с', 3, 2),
                (4,  8,  'о/с', 3, 2),
                (5,  9,  'о/с', 4, 0),
                (6,  13, 'о/с', 4, 0),
                (7,  14, 'о/с', 4, 0),
                (8,  15, 'о/с', 4, 0),
                (9,  16, 'о/с', 4, 0),
                (10, 17, 'о/с', 4, 0),
                (11, 21, 'о/с', 4, 0),
                (12, 22, 'о/с', 4, 0),
                (13, 23, 'о/с', 4, 0),
                (14, 24, 'о/с', 4, 0),
                (15, 25, 'о/с', 4, 0),
                (16, 26, 'о/с', 4, 2),
                (17, 29, 'о/с', 4, 2),
                (18, 30, 'о/с', 4, 3),
                (19, 31, 'о/с', 4, 4);
                SELECT setval('""Staffings_Id_seq""', 19);
            ");

            // ============================================================
            // 7. ACTIVITY RESULTS - Quarterly data per inspector
            //    Q1: 2026-01-01 to 2026-03-31
            //    Q2: 2026-04-01 to 2026-06-30
            //    Q3: 2026-07-01 to 2026-09-30
            // ============================================================

            var now = "2026-12-04T00:00:00Z";

            // --- Капіч А.С. (InspectorId=1, SubdivisionId=5) Received=7, Realized=5 ---
            // Q1: 1 вип./1 особа (ст.204-1, ст.202)
            // Q2: 1 вип./2 особи (ст.204-1, ст.202)
            // Q3: 4 вип./5 осіб (ст.204-1, ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (1,  1, 5, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 1, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (2,  1, 5, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (3,  1, 5, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Корх О.А. (InspectorId=3, SubdivisionId=5) Received=5, Realized=5 ---
            // Q1: 1 вип./1 особа (ст.204-1, ст.202)
            // Q2: 1 вип./1 особа (ст.204-1, ст.202)
            // Q3: 3 вип./4 осіб (ст.204-1, ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (4,  3, 5, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 1, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (5,  3, 5, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 1, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (6,  3, 5, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 3, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Ставицький С.А. (InspectorId=4, SubdivisionId=5) Received=5, Realized=3 ---
            // Q1: - (no detentions)
            // Q2: 1 вип./1 особа (ст.204-1, ст.202)
            // Q3: 1 вип./1 особа (ст.204-1, ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (7,  4, 5, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 2, 0, 0, NULL, NULL, NULL, '{now}', '{now}'),
                (8,  4, 5, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (9,  4, 5, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 1, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Ямко Р.М. (InspectorId=5, SubdivisionId=6) Received=6, Realized=5 ---
            // Q1: 1 вип./2 особи (ст.204-1, ст.202)
            // Q2: 2 вип./2 особи (ст.204-1, ст.202)
            // Q3: 1 вип./1 особа (ст.204-1, ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (10, 5, 6, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (11, 5, 6, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 2, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (12, 5, 6, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Ірчак В.В. (InspectorId=6, SubdivisionId=6) Received=3, Realized=5 ---
            // Q1: 2 вип./2 особи (ст.204-1, ст.202)
            // Q2: 2 вип./2 особи (ст.204-1, ст.202)
            // Q3: 1 вип./1 особа (ст.204-1, ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (13, 6, 6, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 1, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (14, 6, 6, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 1, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (15, 6, 6, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 1, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Матвійчук В.О. (InspectorId=7, SubdivisionId=6) Received=4, Realized=2 ---
            // Q1: - (appointed 04.05.2026)
            // Q2: 1 вип./1 особа (ст.204-1)
            // Q3: 1 вип./1 особа (ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (16, 7, 6, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (17, 7, 6, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Пивовар С.М. (InspectorId=8, SubdivisionId=6) Received=3, Realized=2 ---
            // Q1: - (appointed 27.07.2026)
            // Q2: -
            // Q3: 2 вип./2 особи (ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (18, 8, 6, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Ващенко Р.В. (InspectorId=9, SubdivisionId=7) Received=15, Realized=9 ---
            // Q1: 1 вип./1 особа (ст.204-1)
            // Q2: 2 вип./2 осіб (ст.204-1)
            // Q3: 6 вип./11 осіб (ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (19, 9, 7, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (20, 9, 7, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 5, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (21, 9, 7, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 8, 0, 6, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Солнокі Ф.Ф. (InspectorId=11, SubdivisionId=7) Received=6, Realized=4 ---
            // Q1: -
            // Q2: 1 вип./2 особи (ч.2 ст.204-1)
            // Q3: 2 вип./2 особи (ч.1 ст.204-1) + 1 вип./2 особи (ч.2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (22, 11, 7, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 2, 0, 0, NULL, NULL, NULL, '{now}', '{now}'),
                (23, 11, 7, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (24, 11, 7, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Кизик В.Б. (InspectorId=12, SubdivisionId=8) Received=6, Realized=3 ---
            // Q1: - (appointed 01.04.2026)
            // Q2: 1 вип./1 особа (ст.204-1)
            // Q3: 3 вип./3 особи (ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (25, 12, 8, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (26, 12, 8, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Щока М.В. (InspectorId=13, SubdivisionId=8) Received=18, Realized=13 ---
            // Q1: 4 вип./7 осіб (ст.204-1)
            // Q2: 4 вип./6 осіб (ст.204-1)
            // Q3: 5 вип./8 осіб (ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (27, 13, 8, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 6, 0, 4, NULL, NULL, NULL, '{now}', '{now}'),
                (28, 13, 8, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 6, 0, 4, NULL, NULL, NULL, '{now}', '{now}'),
                (29, 13, 8, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 6, 0, 5, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Кваша Т.П. (InspectorId=16, SubdivisionId=26) Received=9, Realized=6 ---
            // Q1: 2 вип./3 особи (ч.1 ст.204-1)
            // Q2: 2 вип./2 особи (ч.2 ст.204-1)
            // Q3: 2 вип./3 особи (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (30, 16, 26, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (31, 16, 26, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (32, 16, 26, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Корсак Т.І. (InspectorId=17, SubdivisionId=26) Received=14, Realized=8 ---
            // Q1: 2 вип./2 особи (ч.1 ст.204-1)
            // Q2: 3 вип./4 особи (ч.2 ст.204-1)
            // Q3: 3 вип./3 особи (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (33, 17, 26, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 5, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (34, 17, 26, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 5, 0, 3, NULL, NULL, NULL, '{now}', '{now}'),
                (35, 17, 26, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Маскалюк І.І. (InspectorId=19, SubdivisionId=29) Received=12, Realized=8 ---
            // Q1: 2 вип./3 особи (ч.1 ст.204-1)
            // Q2: 2 вип./2 особи (ч.2 ст.204-1)
            // Q3: 2 вип./3 особи (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (36, 19, 29, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (37, 19, 29, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (38, 19, 29, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 4, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Павлюк В.М. (InspectorId=22, SubdivisionId=29) Received=9, Realized=6 ---
            // Q1: 2 вип./3 особи (ч.1 ст.204-1)
            // Q2: 2 вип./2 особи (ч.2 ст.204-1)
            // Q3: 2 вип./3 особи (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (39, 22, 29, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (40, 22, 29, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (41, 22, 29, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Кондратовець Д.Б. (InspectorId=23, SubdivisionId=30) Received=28, Realized=25 ---
            // Q1: 2 вип./2 особи (ч.1 ст.204-1)
            // Q2: 5 вип./7 осіб (ч.1 ст.204-1) + 1 вип./4 осіб (ч.2 ст.204-1)
            // Q3: 14 вип./17 осіб (ч.1 ст.204-1) + 3 вип./8 осіб (ч.2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (42, 23, 30, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (43, 23, 30, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 10, 0, 6, NULL, NULL, NULL, '{now}', '{now}'),
                (44, 23, 30, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 14, 0, 17, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Ковальчук А.В. (InspectorId=25, SubdivisionId=30) Received=19, Realized=15 ---
            // Q1: 2 вип./2 особи (ч.1 ст.204-1)
            // Q2: 5 вип./7 осіб (ч.1 ст.204-1) + 1 вип./4 осіб (ч.2 ст.204-1)
            // Q3: 4 вип./4 особи (ч.1 ст.204-1) + 3 вип./6 осіб (ч.2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (45, 25, 30, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (46, 25, 30, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 8, 0, 6, NULL, NULL, NULL, '{now}', '{now}'),
                (47, 25, 30, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 8, 0, 7, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Манівлець М.І. (InspectorId=26, SubdivisionId=30) Received=15, Realized=11 ---
            // Q1: 3 вип./4 особи (ч.2 ст.204-1)
            // Q2: 4 вип./5 осіб (ч.1 ст.204-1)
            // Q3: 4 вип./6 осіб (ч.2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (48, 26, 30, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 5, 0, 3, NULL, NULL, NULL, '{now}', '{now}'),
                (49, 26, 30, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 5, 0, 4, NULL, NULL, NULL, '{now}', '{now}'),
                (50, 26, 30, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 5, 0, 4, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Кабаль І.Ю. (InspectorId=27, SubdivisionId=31) Received=16, Realized=11 ---
            // Q1: 2 вип./3 особи (ч.2 ст.204-1)
            // Q2: 4 вип./5 осіб (ч.1 ст.204-1)
            // Q3: 3 вип./3 особи (ч.1 ст.204-1) + 2 вип./4 осіб (ч.2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (51, 27, 31, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (52, 27, 31, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 6, 0, 4, NULL, NULL, NULL, '{now}', '{now}'),
                (53, 27, 31, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 7, 0, 5, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Антал М.І. (InspectorId=28, SubdivisionId=31) Received=14, Realized=10 ---
            // Q1: 3 вип./5 осіб (ч.2 ст.204-1)
            // Q2: 3 вип./3 особи (ч.1 ст.204-1)
            // Q3: 2 вип./2 особи (ч.1 ст.204-1) + 2 вип./5 осіб (ч.2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (54, 28, 31, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 5, 0, 3, NULL, NULL, NULL, '{now}', '{now}'),
                (55, 28, 31, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 5, 0, 3, NULL, NULL, NULL, '{now}', '{now}'),
                (56, 28, 31, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 4, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Бочкор П.І. (InspectorId=29, SubdivisionId=31) Received=8, Realized=5 ---
            // Q1: - (appointed 26.03.2026)
            // Q2: 2 вип./2 особи (ч.1 ст.204-1)
            // Q3: 3 вип./6 осіб (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (57, 29, 31, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (58, 29, 31, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 5, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Шарбак Ю.С. (InspectorId=30, SubdivisionId=31) Received=6, Realized=3 ---
            // Q1: - (appointed 08.08.2026)
            // Q2: -
            // Q3: 1 вип./1 особа (ч.1 ст.204-1) + 2 вип./4 особи (ч.2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (59, 30, 31, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 6, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
                SELECT setval('""ActivityResults_Id_seq""', 59);
            ");

            // ============================================================
            // 8. DETENTION RESULTS - per ActivityResult
            // ============================================================

            // Капіч Q1 (AR=1): 1 особа ст.204-1, 1 особа ст.202
            // Капіч Q2 (AR=2): 2 особи ст.204-1, 2 особи ст.202
            // Капіч Q3 (AR=3): 5 осіб ст.204-1, 5 осіб ст.202
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (1,  1, 1, 1), (2,  1, 3, 1),
                (3,  2, 1, 2), (4,  2, 3, 2),
                (5,  3, 1, 5), (6,  3, 3, 5);
            ");

            // Корх Q1 (AR=4): 1 особа ст.204-1, 1 особа ст.202
            // Корх Q2 (AR=5): 1 особа ст.204-1, 1 особа ст.202
            // Корх Q3 (AR=6): 4 осіб ст.204-1, 4 осіб ст.202
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (7,  4, 1, 1), (8,  4, 3, 1),
                (9,  5, 1, 1), (10, 5, 3, 1),
                (11, 6, 1, 4), (12, 6, 3, 4);
            ");

            // Ставицький Q1 (AR=7): no detentions
            // Ставицький Q2 (AR=8): 1 особа ст.204-1, 1 особа ст.202
            // Ставицький Q3 (AR=9): 1 особа ст.204-1, 1 особа ст.202
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (13, 8, 1, 1), (14, 8, 3, 1),
                (15, 9, 1, 1), (16, 9, 3, 1);
            ");

            // Ямко Q1 (AR=10): 2 особи ст.204-1, 2 особи ст.202
            // Ямко Q2 (AR=11): 2 особи ст.204-1, 2 особи ст.202
            // Ямко Q3 (AR=12): 1 особа ст.204-1, 1 особа ст.202
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (17, 10, 1, 2), (18, 10, 3, 2),
                (19, 11, 1, 2), (20, 11, 3, 2),
                (21, 12, 1, 1), (22, 12, 3, 1);
            ");

            // Ірчак Q1 (AR=13): 2 особи ст.204-1, 2 особи ст.202
            // Ірчак Q2 (AR=14): 2 особи ст.204-1, 2 особи ст.202
            // Ірчак Q3 (AR=15): 1 особа ст.204-1, 1 особа ст.202
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (23, 13, 1, 2), (24, 13, 3, 2),
                (25, 14, 1, 2), (26, 14, 3, 2),
                (27, 15, 1, 1), (28, 15, 3, 1);
            ");

            // Матвійчук Q2 (AR=16): 1 особа ст.204-1
            // Матвійчук Q3 (AR=17): 1 особа ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (29, 16, 1, 1),
                (30, 17, 1, 1);
            ");

            // Пивовар Q3 (AR=18): 2 особи ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (31, 18, 1, 2);
            ");

            // Ващенко Q1 (AR=19): 1 особа ст.204-1
            // Ващенко Q2 (AR=20): 2 осіб ст.204-1
            // Ващенко Q3 (AR=21): 11 осіб ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (32, 19, 1, 1),
                (33, 20, 1, 2),
                (34, 21, 1, 11);
            ");

            // Солнокі Q1 (AR=22): no detentions
            // Солнокі Q2 (AR=23): 2 особи ч.2 ст.204-1
            // Солнокі Q3 (AR=24): 2 особи ч.1 ст.204-1 + 2 особи ч.2 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (35, 23, 2, 2),
                (36, 24, 1, 2),
                (37, 24, 2, 2);
            ");

            // Кизик Q2 (AR=25): 1 особа ст.204-1
            // Кизик Q3 (AR=26): 3 особи ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (38, 25, 1, 1),
                (39, 26, 1, 3);
            ");

            // Щока Q1 (AR=27): 7 осіб ст.204-1
            // Щока Q2 (AR=28): 6 осіб ст.204-1
            // Щока Q3 (AR=29): 8 осіб ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (40, 27, 1, 7),
                (41, 28, 1, 6),
                (42, 29, 1, 8);
            ");

            // Кваша Q1 (AR=30): 3 особи ч.1 ст.204-1
            // Кваша Q2 (AR=31): 2 особи ч.2 ст.204-1
            // Кваша Q3 (AR=32): 3 особи ч.1 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (43, 30, 1, 3),
                (44, 31, 2, 2),
                (45, 32, 1, 3);
            ");

            // Корсак Q1 (AR=33): 2 особи ч.1 ст.204-1
            // Корсак Q2 (AR=34): 4 особи ч.2 ст.204-1
            // Корсак Q3 (AR=35): 3 особи ч.1 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (46, 33, 1, 2),
                (47, 34, 2, 4),
                (48, 35, 1, 3);
            ");

            // Маскалюк Q1 (AR=36): 3 особи ч.1 ст.204-1
            // Маскалюк Q2 (AR=37): 2 особи ч.2 ст.204-1
            // Маскалюк Q3 (AR=38): 3 особи ч.1 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (49, 36, 1, 3),
                (50, 37, 2, 2),
                (51, 38, 1, 3);
            ");

            // Павлюк Q1 (AR=39): 3 особи ч.1 ст.204-1
            // Павлюк Q2 (AR=40): 2 особи ч.2 ст.204-1
            // Павлюк Q3 (AR=41): 3 особи ч.1 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (52, 39, 1, 3),
                (53, 40, 2, 2),
                (54, 41, 1, 3);
            ");

            // Кондратовець Q1 (AR=42): 2 особи ч.1 ст.204-1
            // Кондратовець Q2 (AR=43): 7 осіб ч.1 ст.204-1 + 4 осіб ч.2 ст.204-1
            // Кондратовець Q3 (AR=44): 17 осіб ч.1 ст.204-1 + 8 осіб ч.2 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (55, 42, 1, 2),
                (56, 43, 1, 7), (57, 43, 2, 4),
                (58, 44, 1, 17), (59, 44, 2, 8);
            ");

            // Ковальчук Q1 (AR=45): 2 особи ч.1 ст.204-1
            // Ковальчук Q2 (AR=46): 7 осіб ч.1 ст.204-1 + 4 осіб ч.2 ст.204-1
            // Ковальчук Q3 (AR=47): 4 особи ч.1 ст.204-1 + 6 осіб ч.2 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (60, 45, 1, 2),
                (61, 46, 1, 7), (62, 46, 2, 4),
                (63, 47, 1, 4), (64, 47, 2, 6);
            ");

            // Манівлець Q1 (AR=48): 4 особи ч.2 ст.204-1
            // Манівлець Q2 (AR=49): 5 осіб ч.1 ст.204-1
            // Манівлець Q3 (AR=50): 6 осіб ч.2 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (65, 48, 2, 4),
                (66, 49, 1, 5),
                (67, 50, 2, 6);
            ");

            // Кабаль Q1 (AR=51): 3 особи ч.2 ст.204-1
            // Кабаль Q2 (AR=52): 5 осіб ч.1 ст.204-1
            // Кабаль Q3 (AR=53): 3 особи ч.1 ст.204-1 + 4 осіб ч.2 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (68, 51, 2, 3),
                (69, 52, 1, 5),
                (70, 53, 1, 3), (71, 53, 2, 4);
            ");

            // Антал Q1 (AR=54): 5 осіб ч.2 ст.204-1
            // Антал Q2 (AR=55): 3 особи ч.1 ст.204-1
            // Антал Q3 (AR=56): 2 особи ч.1 ст.204-1 + 5 осіб ч.2 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (72, 54, 2, 5),
                (73, 55, 1, 3),
                (74, 56, 1, 2), (75, 56, 2, 5);
            ");

            // Бочкор Q2 (AR=57): 2 особи ч.1 ст.204-1
            // Бочкор Q3 (AR=58): 6 осіб ч.1 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (76, 57, 1, 2),
                (77, 58, 1, 6);
            ");

            // Шарбак Q3 (AR=59): 1 особа ч.1 ст.204-1 + 4 особи ч.2 ст.204-1
            migrationBuilder.Sql($@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                (78, 59, 1, 1), (79, 59, 2, 4);
                SELECT setval('""DetentionResults_Id_seq""', 79);
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                DELETE FROM ""DetentionResults"";
                DELETE FROM ""ActivityResults"";
                DELETE FROM ""Staffings"";
                DELETE FROM ""Inspectors"";
                DELETE FROM ""Subdivisions"";
                DELETE FROM ""Articles"";
                DELETE FROM ""Positions"";
            ");
        }
    }
}
