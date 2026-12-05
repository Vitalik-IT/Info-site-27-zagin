using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BorderGuard.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class CreateInspectorUsers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // BCrypt hash for "Pass1234" (cost=12)
            var hash = "$2b$12$1ba7xNAOJIuq.jcSHT6SNO/BuBEQsRlq8FSM84UaDbicIvZTpN0GG";

            // ============================================================
            // 0. Clean up existing non-admin users to avoid PK conflicts
            // ============================================================
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET ""UserId"" = NULL WHERE ""UserId"" IS NOT NULL;
                DELETE FROM ""Users"" WHERE ""Id"" >= 2;
            ");

            // ============================================================
            // 1. INSERT 51 Users for active inspectors (Id 2..52)
            //    RoleId=3 (Inspector), IsActive=true
            // ============================================================
            migrationBuilder.Sql($@"
                INSERT INTO ""Users"" (""Id"", ""Login"", ""PasswordHash"", ""RoleId"", ""SubdivisionId"", ""IsActive"") VALUES
                (2,  'kapich',        '{hash}', 3, 5,  true),
                (3,  'korkh',         '{hash}', 3, 5,  true),
                (4,  'stavytskyi',    '{hash}', 3, 5,  true),
                (5,  'yamko',         '{hash}', 3, 6,  true),
                (6,  'irchak',        '{hash}', 3, 6,  true),
                (7,  'matviichuk',    '{hash}', 3, 6,  true),
                (8,  'pyvovar',       '{hash}', 3, 6,  true),
                (9,  'vashchenko',    '{hash}', 3, 7,  true),
                (10, 'solnoki',       '{hash}', 3, 7,  true),
                (11, 'kyzyk',         '{hash}', 3, 8,  true),
                (12, 'shchoka',       '{hash}', 3, 8,  true),
                (13, 'yandola',       '{hash}', 3, 8,  true),
                (14, 'lupsha',        '{hash}', 3, 8,  true),
                (15, 'donchenko',     '{hash}', 3, 9,  true),
                (16, 'rohovyi',       '{hash}', 3, 9,  true),
                (17, 'volodchenko',   '{hash}', 3, 9,  true),
                (18, 'kostak',        '{hash}', 3, 13, true),
                (19, 'kasumov',       '{hash}', 3, 13, true),
                (20, 'polianskyi',    '{hash}', 3, 13, true),
                (21, 'shylo',         '{hash}', 3, 14, true),
                (22, 'tiuk',          '{hash}', 3, 14, true),
                (23, 'lysenko',       '{hash}', 3, 14, true),
                (24, 'kliap',         '{hash}', 3, 15, true),
                (25, 'bihun',         '{hash}', 3, 16, true),
                (26, 'tretiak',       '{hash}', 3, 16, true),
                (27, 'mushka',        '{hash}', 3, 17, true),
                (28, 'shkurhan',      '{hash}', 3, 17, true),
                (29, 'plyska',        '{hash}', 3, 17, true),
                (30, 'ihnatiuk',      '{hash}', 3, 21, true),
                (31, 'kondrash',      '{hash}', 3, 21, true),
                (32, 'stankivskyi',   '{hash}', 3, 21, true),
                (33, 'pavlov',        '{hash}', 3, 22, true),
                (34, 'kaliuzhnyi',    '{hash}', 3, 22, true),
                (35, 'andreiv',       '{hash}', 3, 23, true),
                (36, 'vesna',         '{hash}', 3, 23, true),
                (37, 'rozhkov',       '{hash}', 3, 24, true),
                (38, 'yakymiv',       '{hash}', 3, 24, true),
                (39, 'horienkov',     '{hash}', 3, 24, true),
                (40, 'kovalchuk.s',   '{hash}', 3, 24, true),
                (41, 'fisak',         '{hash}', 3, 25, true),
                (42, 'kvasha',        '{hash}', 3, 26, true),
                (43, 'korsak',        '{hash}', 3, 26, true),
                (44, 'maskaliuk',     '{hash}', 3, 29, true),
                (45, 'pavliuk',       '{hash}', 3, 29, true),
                (46, 'kondratovets',  '{hash}', 3, 30, true),
                (47, 'kovalchuk.a',   '{hash}', 3, 30, true),
                (48, 'manivlets',     '{hash}', 3, 30, true),
                (49, 'kabal',         '{hash}', 3, 31, true),
                (50, 'antal',         '{hash}', 3, 31, true),
                (51, 'bochkor',       '{hash}', 3, 31, true),
                (52, 'sharbak',       '{hash}', 3, 31, true);
                SELECT setval('""Users_Id_seq""', 52);
            ");

            // ============================================================
            // 2. UPDATE Inspectors to link UserId
            // ============================================================
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET ""UserId"" = 2  WHERE ""Id"" = 1;
                UPDATE ""Inspectors"" SET ""UserId"" = 3  WHERE ""Id"" = 3;
                UPDATE ""Inspectors"" SET ""UserId"" = 4  WHERE ""Id"" = 4;
                UPDATE ""Inspectors"" SET ""UserId"" = 5  WHERE ""Id"" = 5;
                UPDATE ""Inspectors"" SET ""UserId"" = 6  WHERE ""Id"" = 6;
                UPDATE ""Inspectors"" SET ""UserId"" = 7  WHERE ""Id"" = 7;
                UPDATE ""Inspectors"" SET ""UserId"" = 8  WHERE ""Id"" = 8;
                UPDATE ""Inspectors"" SET ""UserId"" = 9  WHERE ""Id"" = 9;
                UPDATE ""Inspectors"" SET ""UserId"" = 10 WHERE ""Id"" = 11;
                UPDATE ""Inspectors"" SET ""UserId"" = 11 WHERE ""Id"" = 12;
                UPDATE ""Inspectors"" SET ""UserId"" = 12 WHERE ""Id"" = 13;
                UPDATE ""Inspectors"" SET ""UserId"" = 13 WHERE ""Id"" = 14;
                UPDATE ""Inspectors"" SET ""UserId"" = 14 WHERE ""Id"" = 31;
                UPDATE ""Inspectors"" SET ""UserId"" = 15 WHERE ""Id"" = 32;
                UPDATE ""Inspectors"" SET ""UserId"" = 16 WHERE ""Id"" = 34;
                UPDATE ""Inspectors"" SET ""UserId"" = 17 WHERE ""Id"" = 35;
                UPDATE ""Inspectors"" SET ""UserId"" = 18 WHERE ""Id"" = 36;
                UPDATE ""Inspectors"" SET ""UserId"" = 19 WHERE ""Id"" = 37;
                UPDATE ""Inspectors"" SET ""UserId"" = 20 WHERE ""Id"" = 39;
                UPDATE ""Inspectors"" SET ""UserId"" = 21 WHERE ""Id"" = 40;
                UPDATE ""Inspectors"" SET ""UserId"" = 22 WHERE ""Id"" = 44;
                UPDATE ""Inspectors"" SET ""UserId"" = 23 WHERE ""Id"" = 45;
                UPDATE ""Inspectors"" SET ""UserId"" = 24 WHERE ""Id"" = 49;
                UPDATE ""Inspectors"" SET ""UserId"" = 25 WHERE ""Id"" = 50;
                UPDATE ""Inspectors"" SET ""UserId"" = 26 WHERE ""Id"" = 52;
                UPDATE ""Inspectors"" SET ""UserId"" = 27 WHERE ""Id"" = 53;
                UPDATE ""Inspectors"" SET ""UserId"" = 28 WHERE ""Id"" = 54;
                UPDATE ""Inspectors"" SET ""UserId"" = 29 WHERE ""Id"" = 55;
                UPDATE ""Inspectors"" SET ""UserId"" = 30 WHERE ""Id"" = 56;
                UPDATE ""Inspectors"" SET ""UserId"" = 31 WHERE ""Id"" = 57;
                UPDATE ""Inspectors"" SET ""UserId"" = 32 WHERE ""Id"" = 58;
                UPDATE ""Inspectors"" SET ""UserId"" = 33 WHERE ""Id"" = 59;
                UPDATE ""Inspectors"" SET ""UserId"" = 34 WHERE ""Id"" = 61;
                UPDATE ""Inspectors"" SET ""UserId"" = 35 WHERE ""Id"" = 62;
                UPDATE ""Inspectors"" SET ""UserId"" = 36 WHERE ""Id"" = 63;
                UPDATE ""Inspectors"" SET ""UserId"" = 37 WHERE ""Id"" = 66;
                UPDATE ""Inspectors"" SET ""UserId"" = 38 WHERE ""Id"" = 67;
                UPDATE ""Inspectors"" SET ""UserId"" = 39 WHERE ""Id"" = 68;
                UPDATE ""Inspectors"" SET ""UserId"" = 40 WHERE ""Id"" = 69;
                UPDATE ""Inspectors"" SET ""UserId"" = 41 WHERE ""Id"" = 71;
                UPDATE ""Inspectors"" SET ""UserId"" = 42 WHERE ""Id"" = 16;
                UPDATE ""Inspectors"" SET ""UserId"" = 43 WHERE ""Id"" = 17;
                UPDATE ""Inspectors"" SET ""UserId"" = 44 WHERE ""Id"" = 19;
                UPDATE ""Inspectors"" SET ""UserId"" = 45 WHERE ""Id"" = 22;
                UPDATE ""Inspectors"" SET ""UserId"" = 46 WHERE ""Id"" = 23;
                UPDATE ""Inspectors"" SET ""UserId"" = 47 WHERE ""Id"" = 25;
                UPDATE ""Inspectors"" SET ""UserId"" = 48 WHERE ""Id"" = 26;
                UPDATE ""Inspectors"" SET ""UserId"" = 49 WHERE ""Id"" = 27;
                UPDATE ""Inspectors"" SET ""UserId"" = 50 WHERE ""Id"" = 28;
                UPDATE ""Inspectors"" SET ""UserId"" = 51 WHERE ""Id"" = 29;
                UPDATE ""Inspectors"" SET ""UserId"" = 52 WHERE ""Id"" = 30;
            ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Reset inspector UserId links
            migrationBuilder.Sql(@"
                UPDATE ""Inspectors"" SET ""UserId"" = NULL WHERE ""UserId"" IS NOT NULL;
            ");

            // Delete all inspector users (Id >= 2)
            migrationBuilder.Sql(@"
                DELETE FROM ""Users"" WHERE ""Id"" >= 2;
            ");
        }
    }
}
