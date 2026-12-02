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
                new Position { Title = "Начальник ПМО", SortOrder = 1 },
                new Position { Title = "Заступник начальника ПМО", SortOrder = 2 },
                new Position { Title = "Старший ІПС в.к.", SortOrder = 3 },
                new Position { Title = "ІПС в.к.", SortOrder = 4 },
                new Position { Title = "Інспектор прикордонної служби", SortOrder = 5 },
                new Position { Title = "Молодший інспектор", SortOrder = 6 }
            );
            await context.SaveChangesAsync();
        }

        if (!await context.Subdivisions.AnyAsync())
        {
            var subdivisions = new[]
            {
                new Subdivision { Name = "ПМО \"Шегині\"", Type = "А", SortOrder = 1, IsActive = true },
                new Subdivision { Name = "ПМО \"Рава-Руська\"", Type = "А", SortOrder = 2, IsActive = true },
                new Subdivision { Name = "ПМО \"Жовква\"", Type = "Б", SortOrder = 3, IsActive = true },
                new Subdivision { Name = "ПМО \"Яворів\"", Type = "Б", SortOrder = 4, IsActive = true },
                new Subdivision { Name = "ПМО \"Угнів\"", Type = "А", SortOrder = 5, IsActive = true },
                new Subdivision { Name = "ПМО \"Белз\"", Type = "А", SortOrder = 6, IsActive = true },
            };
            context.Subdivisions.AddRange(subdivisions);
            await context.SaveChangesAsync();

            // Add staffing data
            foreach (var sub in subdivisions)
            {
                context.Staffings.AddRange(
                    new Staffing { SubdivisionId = sub.Id, ResourceType = "о/с", Authorized = 15, Actual = 10 + sub.SortOrder },
                    new Staffing { SubdivisionId = sub.Id, ResourceType = "ТЗСП", Authorized = 5, Actual = 3 },
                    new Staffing { SubdivisionId = sub.Id, ResourceType = "МТ", Authorized = 3, Actual = 2 }
                );
            }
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
