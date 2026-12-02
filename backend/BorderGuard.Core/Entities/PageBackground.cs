namespace BorderGuard.Core.Entities;

public class PageBackground
{
    public int Id { get; set; }
    public string PageName { get; set; } = string.Empty;
    public string ImagePath { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
