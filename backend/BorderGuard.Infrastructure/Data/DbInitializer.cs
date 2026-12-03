using BorderGuard.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace BorderGuard.Infrastructure.Data;

public static class DbInitializer
{
    public static async Task SeedAsync(AppDbContext context)
    {
        await context.Database.MigrateAsync();

        if (!await context.Positions.AnyAsync())
        {
            context.Positions.AddRange(
                new Position { Title = "Начальник ВПС", SortOrder = 1 },
                new Position { Title = "Заступник начальника ВПС", SortOrder = 2 },
                new Position { Title = "Старший ІПС в.к.", SortOrder = 3 },
                new Position { Title = "ІПС в.к.", SortOrder = 4 },
                new Position { Title = "Інспектор прикордонної служби", SortOrder = 5 },
                new Position { Title = "Молодший інспектор", SortOrder = 6 }
            );
            await context.SaveChangesAsync();
        }

        if (!await context.Subdivisions.AnyAsync())
        {
            // ВПС (parent subdivisions)
            var vpsLuzhanka = new Subdivision { Name = "ВПС \"Лужанка\"", Type = "А", SortOrder = 1, IsActive = true };
            var vpsDyakove = new Subdivision { Name = "ВПС \"Дякове\"", Type = "А", SortOrder = 2, IsActive = true };
            var vpsTyachiv = new Subdivision { Name = "ВПС \"Тячів\"", Type = "Б", SortOrder = 3, IsActive = true };
            var vpsDilove = new Subdivision { Name = "ВПС \"Ділове\"", Type = "Б", SortOrder = 4, IsActive = true };

            context.Subdivisions.AddRange(vpsLuzhanka, vpsDyakove, vpsTyachiv, vpsDilove);
            await context.SaveChangesAsync();

            // ВІПС (child subdivisions)
            var vipsList = new[]
            {
                // Лужанка
                new Subdivision { Name = "ВІПС \"Горонглаб\"", ParentId = vpsLuzhanka.Id, SortOrder = 1, IsActive = true },
                new Subdivision { Name = "ВІПС \"Косине\"", ParentId = vpsLuzhanka.Id, SortOrder = 2, IsActive = true },
                new Subdivision { Name = "ВІПС \"Велика Бийгань\"", ParentId = vpsLuzhanka.Id, SortOrder = 3, IsActive = true },
                new Subdivision { Name = "ВІПС \"Лужанка\"", ParentId = vpsLuzhanka.Id, SortOrder = 4, IsActive = true },
                new Subdivision { Name = "ВІПС \"Бодалово\"", ParentId = vpsLuzhanka.Id, SortOrder = 5, IsActive = true },
                // Дякове
                new Subdivision { Name = "ВІПС \"Вилок\"", ParentId = vpsDyakove.Id, SortOrder = 1, IsActive = true },
                new Subdivision { Name = "ВІПС \"Велика Паладь\"", ParentId = vpsDyakove.Id, SortOrder = 2, IsActive = true },
                new Subdivision { Name = "ВІПС \"Дякове\"", ParentId = vpsDyakove.Id, SortOrder = 3, IsActive = true },
                new Subdivision { Name = "ВІПС \"Дюла\"", ParentId = vpsDyakove.Id, SortOrder = 4, IsActive = true },
                new Subdivision { Name = "ВІПС \"Хижа\"", ParentId = vpsDyakove.Id, SortOrder = 5, IsActive = true },
                // Тячів
                new Subdivision { Name = "ВІПС \"Велятино\"", ParentId = vpsTyachiv.Id, SortOrder = 1, IsActive = true },
                new Subdivision { Name = "ВІПС \"Ракош\"", ParentId = vpsTyachiv.Id, SortOrder = 2, IsActive = true },
                new Subdivision { Name = "ВІПС \"Яблунівка\"", ParentId = vpsTyachiv.Id, SortOrder = 3, IsActive = true },
                new Subdivision { Name = "ВІПС \"Тячів\"", ParentId = vpsTyachiv.Id, SortOrder = 4, IsActive = true },
                new Subdivision { Name = "ВІПС \"Грушево\"", ParentId = vpsTyachiv.Id, SortOrder = 5, IsActive = true },
                new Subdivision { Name = "ВІПС \"Солотвино\"", ParentId = vpsTyachiv.Id, SortOrder = 6, IsActive = true },
                // Ділове
                new Subdivision { Name = "ВІПС \"Великий Бичків\"", ParentId = vpsDilove.Id, SortOrder = 1, IsActive = true },
                new Subdivision { Name = "ВІПС \"Ділове\"", ParentId = vpsDilove.Id, SortOrder = 2, IsActive = true },
                new Subdivision { Name = "ВІПС \"Богдан\"", ParentId = vpsDilove.Id, SortOrder = 3, IsActive = true },
            };

            context.Subdivisions.AddRange(vipsList);
            await context.SaveChangesAsync();

            // Add staffing data to ВІПС (inspectors are assigned to ВІПС)
            foreach (var vips in vipsList)
            {
                context.Staffings.AddRange(
                    new Staffing { SubdivisionId = vips.Id, ResourceType = "о/с", Authorized = 15, Actual = 10 + vips.SortOrder },
                    new Staffing { SubdivisionId = vips.Id, ResourceType = "ТЗСП", Authorized = 5, Actual = 3 },
                    new Staffing { SubdivisionId = vips.Id, ResourceType = "МТ", Authorized = 3, Actual = 2 },
                    new Staffing { SubdivisionId = vips.Id, ResourceType = "Квад", Authorized = 1, Actual = 0 }
                );
            }
            await context.SaveChangesAsync();
        }

        if (!await context.VehicleTypes.AnyAsync())
        {
            context.VehicleTypes.AddRange(
                new VehicleType { Name = "Легковий автомобіль" },
                new VehicleType { Name = "Позашляховик" },
                new VehicleType { Name = "Мікроавтобус" },
                new VehicleType { Name = "Квадроцикл" },
                new VehicleType { Name = "Мотоцикл" },
                new VehicleType { Name = "Снігохід" },
                new VehicleType { Name = "Човен" }
            );
            await context.SaveChangesAsync();
        }

        if (!await context.Articles.AnyAsync())
        {
            context.Articles.AddRange(
                new Article { Code = "ст. 204-1", Description = "Незаконне перетинання державного кордону", IsActive = true },
                new Article { Code = "ст. 204-2", Description = "Порушення порядку в'їзду на тимчасово окуповану територію", IsActive = true },
                new Article { Code = "ст. 332", Description = "Незаконне переправлення осіб через державний кордон", IsActive = true },
                new Article { Code = "ст. 358", Description = "Підроблення документів", IsActive = true },
                new Article { Code = "ст. 357", Description = "Викрадення, привласнення, вимагання документів", IsActive = true },
                new Article { Code = "ст. 305", Description = "Контрабанда наркотичних засобів", IsActive = true },
                new Article { Code = "ст. 201", Description = "Контрабанда", IsActive = true },
                new Article { Code = "ст. 185", Description = "Крадіжка", IsActive = true }
            );
            await context.SaveChangesAsync();
        }

        if (!await context.DocumentCategories.AnyAsync())
        {
            context.DocumentCategories.AddRange(
                new DocumentCategory { Name = "Накази ДПСУ", SortOrder = 1 },
                new DocumentCategory { Name = "Накази ЗхРУ", SortOrder = 2 },
                new DocumentCategory { Name = "Накази 27 прикордонного загону", SortOrder = 3 },
                new DocumentCategory { Name = "Інструкції та положення", SortOrder = 4 },
                new DocumentCategory { Name = "Методичні рекомендації", SortOrder = 5 },
                new DocumentCategory { Name = "Інше", SortOrder = 6 }
            );
            await context.SaveChangesAsync();
        }

        if (!await context.Users.AnyAsync())
        {
            var adminUser = new User
            {
                Login = "admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                RoleId = 1,
                IsActive = true
            };

            context.Users.Add(adminUser);
            await context.SaveChangesAsync();
        }
    }
}
