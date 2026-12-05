using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BorderGuard.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class SeedMissingData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            var now = "2026-12-04T00:00:00Z";

            // ============================================================
            // 1. ADD MISSING ARTICLES
            // ============================================================
            migrationBuilder.Sql(@"
                INSERT INTO ""Articles"" (""Id"", ""Code"", ""Description"", ""IsActive"") VALUES
                (4, 'ч.1 ст.185-10', 'ч.1 ст.185-10 КУпАП - Незаконне перевезення осіб через державний кордон', true),
                (5, 'ч.2 ст.185-10', 'ч.2 ст.185-10 КУпАП - Незаконне перевезення осіб через державний кордон (повторно)', true);
                SELECT setval('""Articles_Id_seq""', 5);
            ");

            // ============================================================
            // 2. FIX віпс «Лужанка» (SubdivisionId=8)
            //    Was: Кизик(12), Щока(13), Вакантна(14)
            //    Should be: Кизик(12), Щока(13), Яндола, Лупша
            // ============================================================
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET
                    ""PositionId"" = 3,
                    ""MilitaryRank"" = 'сержант',
                    ""LastName"" = 'Яндола',
                    ""FirstName"" = 'С.',
                    ""Patronymic"" = 'Ю.',
                    ""AppointmentDate"" = '2026-08-05T00:00:00Z',
                    ""IsVacant"" = false
                WHERE ""Id"" = 14;
            ");

            // ============================================================
            // 3. ADD ALL MISSING INSPECTORS
            // ============================================================

            // --- Лупша О.О. - віпс «Лужанка» (SubdivisionId=8) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (31, 8, 5, 'сержант', 'Лупша', 'О.', 'О.', '2026-08-05T00:00:00Z', false, NULL);
            ");

            // --- віпс «Бодалово» (SubdivisionId=9) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (32, 9, 1, 'старший сержант',  'Донченко',    'Н.', 'В.', '2026-03-27T00:00:00Z', false, NULL),
                (33, 9, 3, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (34, 9, 3, 'штаб-сержант',      'Роговий',     'О.', 'М.', '2026-04-20T00:00:00Z', false, NULL),
                (35, 9, 5, 'молодший сержант',  'Володченко',  'О.', 'В.', '2026-09-22T00:00:00Z', false, NULL);
            ");

            // --- віпс «Вилок» (SubdivisionId=13) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (36, 13, 1, 'штаб-сержант',     'Костак',      'А.', 'М.', '2026-09-15T00:00:00Z', false, NULL),
                (37, 13, 2, 'молодший сержант', 'Касумов',     'Р.', 'А.', '2026-09-10T00:00:00Z', false, NULL),
                (38, 13, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (39, 13, 4, 'сержант',           'Полянський',  'Є.', 'В.', '2026-08-10T00:00:00Z', false, NULL);
            ");

            // --- віпс «Велика Паладь» (SubdivisionId=14) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (40, 14, 1, 'старший сержант',  'Шило',        'М.', 'О.', '2026-05-01T00:00:00Z', false, NULL),
                (41, 14, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (42, 14, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (43, 14, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (44, 14, 2, 'сержант',           'Тюк',         'О.', 'О.', '2026-08-10T00:00:00Z', false, NULL),
                (45, 14, 4, 'сержант',           'Лисенко',     'П.', 'М.', '2025-10-29T00:00:00Z', false, NULL);
            ");

            // --- віпс «Дякове» (SubdivisionId=15) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (46, 15, 1, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (47, 15, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (48, 15, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (49, 15, 4, 'старший сержант',   'Кляп',        'Володимир', 'Васильович', '2026-02-27T00:00:00Z', false, NULL);
            ");

            // --- віпс «Дюла» (SubdivisionId=16) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (50, 16, 1, 'майстер-сержант',  'Бігун',       'Ю.', 'В.', '2025-11-03T00:00:00Z', false, NULL),
                (51, 16, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (52, 16, 4, 'старший сержант',   'Третяк',      'О.', 'М.', '2024-10-28T00:00:00Z', false, NULL);
            ");

            // --- віпс «Хижа» (SubdivisionId=17) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (53, 17, 1, 'майстер-сержант',  'Мушка',       'В.', 'Ю.', '2026-08-10T00:00:00Z', false, NULL),
                (54, 17, 2, 'старший сержант',   'Шкурган',     'М.', 'І.', '2026-04-15T00:00:00Z', false, NULL),
                (55, 17, 4, 'молодший сержант',  'Плиска',      'В.', 'І.', '2026-04-06T00:00:00Z', false, NULL);
            ");

            // --- віпс «Велятино» (SubdivisionId=21) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (56, 21, 1, 'штаб-сержант',     'Ігнатюк',     'М.', 'І.', '2021-10-25T00:00:00Z', false, NULL),
                (57, 21, 2, 'майстер-сержант',  'Кондраш',     'І.', 'В.', '2026-06-15T00:00:00Z', false, NULL),
                (58, 21, 4, 'молодший сержант',  'Станківський','Д.', 'М.', '2026-08-19T00:00:00Z', false, NULL);
            ");

            // --- віпс «Ракош» (SubdivisionId=22) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (59, 22, 1, 'штаб-сержант',     'Павлов',      'О.', 'В.', '2024-10-21T00:00:00Z', false, NULL),
                (60, 22, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (61, 22, 4, 'сержант',           'Калюжний',    'В.', 'В.', '2026-02-27T00:00:00Z', false, NULL);
            ");

            // --- віпс «Яблунівка» (SubdivisionId=23) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (62, 23, 1, 'сержант',           'Андреїв',     'Т.', 'А.', '2026-01-09T00:00:00Z', false, NULL),
                (63, 23, 2, 'молодший сержант',  'Весна',       'В.', 'М.', '2026-04-28T00:00:00Z', false, NULL),
                (64, 23, 2, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (65, 23, 4, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL);
            ");

            // --- віпс «Тячів» (SubdivisionId=24) ---
            migrationBuilder.Sql(@"
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (66, 24, 1, 'сержант',           'Рожков',      'А.', 'В.', '2026-09-30T00:00:00Z', false, NULL),
                (67, 24, 2, 'молодший сержант',  'Якимів',      'Р.', 'О.', '2026-06-10T00:00:00Z', false, NULL),
                (68, 24, 2, 'головний сержант',  'Горєнков',    'Д.', 'Т.', '2025-12-10T00:00:00Z', false, NULL),
                (69, 24, 4, 'сержант',           'Ковальчук',   'С.', 'В.', '2026-05-25T00:00:00Z', false, NULL);
            ");

            // --- віпс «Грушево» (SubdivisionId=25) ---
            migrationBuilder.Sql(@"
                UPDATE ""Subdivisions"" SET ""Name"" = 'віпс «Грушово»' WHERE ""Id"" = 25;
                INSERT INTO ""Inspectors"" (""Id"", ""SubdivisionId"", ""PositionId"", ""MilitaryRank"", ""LastName"", ""FirstName"", ""Patronymic"", ""AppointmentDate"", ""IsVacant"", ""UserId"") VALUES
                (70, 25, 1, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL),
                (71, 25, 2, 'молодший сержант',  'Фісак',       'К.', 'О.', '2025-12-10T00:00:00Z', false, NULL),
                (72, 25, 4, '',                  'Вакантна',    'посада', '', NULL,                   true,  NULL);
                SELECT setval('""Inspectors_Id_seq""', 72);
            ");

            // ============================================================
            // 4. ADD MISSING ACTIVITY RESULTS
            // ============================================================

            // --- Яндола С.Ю. (InspectorId=14, SubdivisionId=8) Received=5, Realized=2 ---
            // Q3: 2 вип./3 особи (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (60, 14, 8, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 5, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Лупша О.О. (InspectorId=31, SubdivisionId=8) Received=4, Realized=2 ---
            // Q3: 2 вип./2 особи (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (61, 31, 8, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Донченко Н.В. (InspectorId=32, SubdivisionId=9) Received=3, Realized=1 ---
            // Q1: -  Q2: 1/1 (ч.1 ст.204-1)  Q3: 3/4 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (62, 32, 9, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 1, 0, 0, NULL, NULL, NULL, '{now}', '{now}'),
                (63, 32, 9, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Роговий О.М. (InspectorId=34, SubdivisionId=9) Received=3, Realized=1 ---
            // Q1: -  Q2: 1/1 (ч.1 ст.204-1)  Q3: 1/1 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (64, 34, 9, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 1, 0, 0, NULL, NULL, NULL, '{now}', '{now}'),
                (65, 34, 9, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Костак А.М. (InspectorId=36, SubdivisionId=13) Received=3, Realized=1 ---
            // Q3: 1 вип./2 особи (ч.2 ст.204-1, ч.2 ст.185-10, ч.1 ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (66, 36, 13, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 3, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Касумов Р.А. (InspectorId=37, SubdivisionId=13) ---
            // Q3: 1 вип./1 особа (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (67, 37, 13, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 1, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Полянський Є.В. (InspectorId=39, SubdivisionId=13) Received=2, Realized=1 ---
            // Q3: 1 вип./1 особа (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (68, 39, 13, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Шило М.О. (InspectorId=40, SubdivisionId=14) Received=3, Realized=1 ---
            // Q2: 1/1 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (69, 40, 14, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Тюк О.О. (InspectorId=44, SubdivisionId=14) Received=2, Realized=1 ---
            // Q3: 1/1 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (70, 44, 14, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Лисенко П.М. (InspectorId=45, SubdivisionId=14) Received=8, Realized=4 ---
            // Q1: 1/1 (ч.1 ст.204-1)  Q2: 2/4 (ч.1 ст.204-1)  Q3: 1/1 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (71, 45, 14, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (72, 45, 14, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (73, 45, 14, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Кляп В.В. (InspectorId=49, SubdivisionId=15) Received=8, Realized=3 ---
            // Q1: 1/1 (ч.1 ст.204-1)  Q2: -  Q3: 2/2 (ч.1 ст.204-1, ч.1 ст.185-10, ч.1 ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (74, 49, 15, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 3, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (75, 49, 15, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 5, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Бігун Ю.В. (InspectorId=50, SubdivisionId=16) Received=4, Realized=2 ---
            // Q1: 1/2 (ч.1 ст.204-1, ст.202)  Q2: -  Q3: 1/2 (ч.1 ст.204-1, ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (76, 50, 16, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (77, 50, 16, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Третяк О.М. (InspectorId=52, SubdivisionId=16) Received=3, Realized=1 ---
            // Q1: 1/1 (ч.1 ст.204-1)  Q2: 1/1 (ч.1 ст.204-1)  Q3: 1/2 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (78, 52, 16, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 1, 0, 0, NULL, NULL, NULL, '{now}', '{now}'),
                (79, 52, 16, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 1, 0, 0, NULL, NULL, NULL, '{now}', '{now}'),
                (80, 52, 16, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 1, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Мушка В.Ю. (InspectorId=53, SubdivisionId=17) Received=2, Realized=1 ---
            // Q3: 2/2 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (81, 53, 17, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Шкурган М.І. (InspectorId=54, SubdivisionId=17) Received=9, Realized=4 ---
            // Q2: 1/1 (ч.1 ст.204-1, ч.2 ст.185-10, ч.1 ст.202)
            // Q3: 3/4 (ч.1 ст.204-1, ч.2 ст.185-10, ч.1 ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (82, 54, 17, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (83, 54, 17, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 6, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Плиска В.І. (InspectorId=55, SubdivisionId=17) Received=7, Realized=3 ---
            // Q2: 1/1 (ч.1 ст.204-1, ч.1 ст.202)  Q3: 2/2 (ч.1 ст.204-1, ч.1 ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (84, 55, 17, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (85, 55, 17, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Ігнатюк М.І. (InspectorId=56, SubdivisionId=21) Received=12, Realized=8 ---
            // Q1: 2/2 (ч.1 ст.204-1)  Q2: 3/4 (ч.2 ст.204-1)  Q3: 3/3 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (86, 56, 21, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (87, 56, 21, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 4, 0, 3, NULL, NULL, NULL, '{now}', '{now}'),
                (88, 56, 21, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Кондраш І.В. (InspectorId=57, SubdivisionId=21) Received=7, Realized=3 ---
            // Q3: 3/3 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (89, 57, 21, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 7, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Станківський Д.М. (InspectorId=58, SubdivisionId=21) Received=5, Realized=3 ---
            // Q3: 3/3 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (90, 58, 21, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 5, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Павлов О.В. (InspectorId=59, SubdivisionId=22) Received=14, Realized=8 ---
            // Q2: 2/2 (ч.1,2 ст.204-1)  Q3: 6/6 (ч.1 ст.185-10, ч.1 ст.202, ч.1,2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (91, 59, 22, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 5, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (92, 59, 22, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 9, 0, 6, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Калюжний В.В. (InspectorId=61, SubdivisionId=22) Received=8, Realized=5 ---
            // Q1: 1/1 (ч.1 ст.204-1)  Q2: 1/1 (ч.2 ст.204-1)  Q3: 3/3 (ч.1,2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (93, 61, 22, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (94, 61, 22, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (95, 61, 22, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 3, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Андреїв Т.А. (InspectorId=62, SubdivisionId=23) Received=25, Realized=20 ---
            // Q1: 1/1 (ч.2 ст.204-1) + complex multi-article
            // Q2: 2/2 (ч.1 ст.204-1) + 2/3 (ч.1 ст.202)
            // Q3: 4/6 (ч.1 ст.204-1) + 1/1 (ч.2 ст.204-1) + 3/3 (ч.1 ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (96, 62, 23, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 4, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (97, 62, 23, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 8, 0, 6, NULL, NULL, NULL, '{now}', '{now}'),
                (98, 62, 23, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 13, 0, 13, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Весна В.М. (InspectorId=63, SubdivisionId=23) Received=7, Realized=3 ---
            // Q2: 1/1 (ч.1 ст.204-1, ч.1 ст.202)  Q3: 2/2 (ч.1 ст.204-1, ч.1 ст.202)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (99, 63, 23, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (100, 63, 23, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Рожков А.В. (InspectorId=66, SubdivisionId=24) Received=4, Realized=2 ---
            // Q3: 2/2 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (101, 66, 24, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Якимів Р.О. (InspectorId=67, SubdivisionId=24) Received=6, Realized=4 ---
            // Q2: 1/1 (ч.2 ст.204-1)  Q3: 3/3 (ч.1,2 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (102, 67, 24, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 2, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (103, 67, 24, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 4, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Горєнков Д.Т. (InspectorId=68, SubdivisionId=24) Received=8, Realized=5 ---
            // Q1: 2/2 (ч.1 ст.204-1)  Q2: 3/4 (ч.2 ст.204-1)  Q3: 5/8 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (104, 68, 24, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 2, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (105, 68, 24, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 3, NULL, NULL, NULL, '{now}', '{now}'),
                (106, 68, 24, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 3, 0, 0, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Ковальчук С.В. (InspectorId=69, SubdivisionId=24) Received=9, Realized=6 ---
            // Q2: 1/1 (ч.2 ст.204-1)  Q3: 6/7 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (107, 69, 24, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 3, 0, 1, NULL, NULL, NULL, '{now}', '{now}'),
                (108, 69, 24, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 6, 0, 5, NULL, NULL, NULL, '{now}', '{now}');
            ");

            // --- Фісак К.О. (InspectorId=71, SubdivisionId=25) Received=10, Realized=7 ---
            // Q1: 2/3 (ч.1 ст.204-1)  Q2: 2/2 (ч.2 ст.204-1)  Q3: 3/3 (ч.1 ст.204-1)
            migrationBuilder.Sql($@"
                INSERT INTO ""ActivityResults"" (""Id"", ""InspectorId"", ""SubdivisionId"", ""PeriodStart"", ""PeriodEnd"", ""ReceivedInfoCount"", ""VerifiedInfoCount"", ""RealizedInfoCount"", ""NonRealizationReasons"", ""OtherWork"", ""PreventiveWork"", ""CreatedAt"", ""UpdatedAt"") VALUES
                (109, 71, 25, '2026-01-01T00:00:00Z', '2026-03-31T00:00:00Z', 3, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (110, 71, 25, '2026-04-01T00:00:00Z', '2026-06-30T00:00:00Z', 4, 0, 2, NULL, NULL, NULL, '{now}', '{now}'),
                (111, 71, 25, '2026-07-01T00:00:00Z', '2026-09-30T00:00:00Z', 3, 0, 3, NULL, NULL, NULL, '{now}', '{now}');
                SELECT setval('""ActivityResults_Id_seq""', 111);
            ");

            // ============================================================
            // 5. ADD MISSING DETENTION RESULTS
            // ============================================================
            migrationBuilder.Sql(@"
                INSERT INTO ""DetentionResults"" (""Id"", ""ActivityResultId"", ""ArticleId"", ""Count"") VALUES
                -- Яндола Q3 (AR=60): 3 особи ч.1 ст.204-1
                (80, 60, 1, 3),
                -- Лупша Q3 (AR=61): 2 особи ч.1 ст.204-1
                (81, 61, 1, 2),
                -- Донченко Q2 (AR=62): 1 особа ч.1 ст.204-1
                (82, 62, 1, 1),
                -- Донченко Q3 (AR=63): 4 особи ч.1 ст.204-1
                (83, 63, 1, 4),
                -- Роговий Q2 (AR=64): 1 особа ч.1 ст.204-1
                (84, 64, 1, 1),
                -- Роговий Q3 (AR=65): 1 особа ч.1 ст.204-1
                (85, 65, 1, 1),
                -- Костак Q3 (AR=66): 2 особи ч.2 ст.204-1 + ч.2 ст.185-10 + ч.1 ст.202
                (86, 66, 2, 2), (87, 66, 5, 2), (88, 66, 3, 2),
                -- Касумов Q3 (AR=67): 1 особа ч.1 ст.204-1
                (89, 67, 1, 1),
                -- Полянський Q3 (AR=68): 1 особа ч.1 ст.204-1
                (90, 68, 1, 1),
                -- Шило Q2 (AR=69): 1 особа ч.1 ст.204-1
                (91, 69, 1, 1),
                -- Тюк Q3 (AR=70): 1 особа ч.1 ст.204-1
                (92, 70, 1, 1),
                -- Лисенко Q1 (AR=71): 1 особа ч.1 ст.204-1
                (93, 71, 1, 1),
                -- Лисенко Q2 (AR=72): 4 особи ч.1 ст.204-1
                (94, 72, 1, 4),
                -- Лисенко Q3 (AR=73): 1 особа ч.1 ст.204-1
                (95, 73, 1, 1),
                -- Кляп Q1 (AR=74): 1 особа ч.1 ст.204-1
                (96, 74, 1, 1),
                -- Кляп Q3 (AR=75): 2 особи ч.1 ст.204-1 + ч.1 ст.185-10 + ч.1 ст.202
                (97, 75, 1, 2), (98, 75, 4, 2), (99, 75, 3, 2),
                -- Бігун Q1 (AR=76): 2 особи ч.1 ст.204-1 + ст.202
                (100, 76, 1, 2), (101, 76, 3, 2),
                -- Бігун Q3 (AR=77): 2 особи ч.1 ст.204-1 + ст.202
                (102, 77, 1, 2), (103, 77, 3, 2),
                -- Третяк Q1 (AR=78): 1 особа ч.1 ст.204-1
                (104, 78, 1, 1),
                -- Третяк Q2 (AR=79): 1 особа ч.1 ст.204-1
                (105, 79, 1, 1),
                -- Третяк Q3 (AR=80): 2 особи ч.1 ст.204-1
                (106, 80, 1, 2),
                -- Мушка Q3 (AR=81): 2 особи ч.1 ст.204-1
                (107, 81, 1, 2),
                -- Шкурган Q2 (AR=82): 1 особа ч.1 ст.204-1 + ч.2 ст.185-10 + ч.1 ст.202
                (108, 82, 1, 1), (109, 82, 5, 1), (110, 82, 3, 1),
                -- Шкурган Q3 (AR=83): 4 осіб ч.1 ст.204-1 + ч.2 ст.185-10 + ч.1 ст.202
                (111, 83, 1, 4), (112, 83, 5, 4), (113, 83, 3, 4),
                -- Плиска Q2 (AR=84): 1 особа ч.1 ст.204-1 + ч.1 ст.202
                (114, 84, 1, 1), (115, 84, 3, 1),
                -- Плиска Q3 (AR=85): 2 осіб ч.1 ст.204-1 + ч.1 ст.202
                (116, 85, 1, 2), (117, 85, 3, 2),
                -- Ігнатюк Q1 (AR=86): 2 особи ч.1 ст.204-1
                (118, 86, 1, 2),
                -- Ігнатюк Q2 (AR=87): 4 особи ч.2 ст.204-1
                (119, 87, 2, 4),
                -- Ігнатюк Q3 (AR=88): 3 особи ч.1 ст.204-1
                (120, 88, 1, 3),
                -- Кондраш Q3 (AR=89): 3 особи ч.1 ст.204-1
                (121, 89, 1, 3),
                -- Станківський Q3 (AR=90): 3 особи ч.1 ст.204-1
                (122, 90, 1, 3),
                -- Павлов Q2 (AR=91): 2 особи ч.1,2 ст.204-1
                (123, 91, 1, 1), (124, 91, 2, 1),
                -- Павлов Q3 (AR=92): 6 осіб (ч.1 ст.185-10, ч.1 ст.202, ч.1,2 ст.204-1)
                (125, 92, 1, 3), (126, 92, 2, 3), (127, 92, 4, 6), (128, 92, 3, 6),
                -- Калюжний Q1 (AR=93): 1 особа ч.1 ст.204-1
                (129, 93, 1, 1),
                -- Калюжний Q2 (AR=94): 1 особа ч.2 ст.204-1
                (130, 94, 2, 1),
                -- Калюжний Q3 (AR=95): 3 особи ч.1,2 ст.204-1
                (131, 95, 1, 2), (132, 95, 2, 1),
                -- Андреїв Q1 (AR=96): 1 особа ч.2 ст.204-1
                (133, 96, 2, 1),
                -- Андреїв Q2 (AR=97): 2 особи ч.1 ст.204-1 + 3 особи ч.1 ст.202
                (134, 97, 1, 2), (135, 97, 3, 3),
                -- Андреїв Q3 (AR=98): 6 осіб ч.1 ст.204-1 + 1 особа ч.2 ст.204-1 + 3 особи ч.1 ст.202
                (136, 98, 1, 6), (137, 98, 2, 1), (138, 98, 3, 3),
                -- Весна Q2 (AR=99): 1 особа ч.1 ст.204-1 + ч.1 ст.202
                (139, 99, 1, 1), (140, 99, 3, 1),
                -- Весна Q3 (AR=100): 2 осіб ч.1 ст.204-1 + ч.1 ст.202
                (141, 100, 1, 2), (142, 100, 3, 2),
                -- Рожков Q3 (AR=101): 2 особи ч.1 ст.204-1
                (143, 101, 1, 2),
                -- Якимів Q2 (AR=102): 1 особа ч.2 ст.204-1
                (144, 102, 2, 1),
                -- Якимів Q3 (AR=103): 3 особи ч.1,2 ст.204-1
                (145, 103, 1, 2), (146, 103, 2, 1),
                -- Горєнков Q1 (AR=104): 2 особи ч.1 ст.204-1
                (147, 104, 1, 2),
                -- Горєнков Q2 (AR=105): 4 особи ч.2 ст.204-1
                (148, 105, 2, 4),
                -- Горєнков Q3 (AR=106): 8 осіб ч.1 ст.204-1
                (149, 106, 1, 8),
                -- Ковальчук С.В. Q2 (AR=107): 1 особа ч.2 ст.204-1
                (150, 107, 2, 1),
                -- Ковальчук С.В. Q3 (AR=108): 7 осіб ч.1 ст.204-1
                (151, 108, 1, 7),
                -- Фісак Q1 (AR=109): 3 особи ч.1 ст.204-1
                (152, 109, 1, 3),
                -- Фісак Q2 (AR=110): 2 особи ч.2 ст.204-1
                (153, 110, 2, 2),
                -- Фісак Q3 (AR=111): 3 особи ч.1 ст.204-1
                (154, 111, 1, 3);
                SELECT setval('""DetentionResults_Id_seq""', 154);
            ");

            // ============================================================
            // 6. UPDATE STAFFING DATA
            // ============================================================
            migrationBuilder.Sql(@"
                -- Fix existing staffing
                UPDATE ""Staffings"" SET ""Authorized"" = 4, ""Actual"" = 4 WHERE ""SubdivisionId"" = 8;  -- Лужанка: 4 insp, 0 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 4, ""Actual"" = 3 WHERE ""SubdivisionId"" = 9;  -- Бодалово: 4 insp, 1 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 4, ""Actual"" = 3 WHERE ""SubdivisionId"" = 13; -- Вилок: 4 insp, 1 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 6, ""Actual"" = 3 WHERE ""SubdivisionId"" = 14; -- Вел.Паладь: 6 insp, 3 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 4, ""Actual"" = 1 WHERE ""SubdivisionId"" = 15; -- Дякове: 4 insp, 3 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 3, ""Actual"" = 2 WHERE ""SubdivisionId"" = 16; -- Дюла: 3 insp, 1 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 3, ""Actual"" = 3 WHERE ""SubdivisionId"" = 17; -- Хижа: 3 insp, 0 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 3, ""Actual"" = 3 WHERE ""SubdivisionId"" = 21; -- Велятино: 3 insp, 0 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 3, ""Actual"" = 2 WHERE ""SubdivisionId"" = 22; -- Ракош: 3 insp, 1 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 4, ""Actual"" = 2 WHERE ""SubdivisionId"" = 23; -- Яблунівка: 4 insp, 2 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 4, ""Actual"" = 4 WHERE ""SubdivisionId"" = 24; -- Тячів: 4 insp, 0 vacant
                UPDATE ""Staffings"" SET ""Authorized"" = 3, ""Actual"" = 1 WHERE ""SubdivisionId"" = 25; -- Грушево: 3 insp, 2 vacant
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                DELETE FROM ""DetentionResults"" WHERE ""Id"" >= 80;
                DELETE FROM ""ActivityResults"" WHERE ""Id"" >= 60;
                DELETE FROM ""Inspectors"" WHERE ""Id"" >= 31;
                DELETE FROM ""Articles"" WHERE ""Id"" >= 4;
            ");
        }
    }
}
