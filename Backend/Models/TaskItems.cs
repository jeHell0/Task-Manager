namespace MyBackend.Models;

public class TaskItem
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Status { get; set; } = "Pending";
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = "Work";
    public string Priority { get; set; } = "Medium";
    public DateTime? DueDate { get; set; }
    public int UserId { get; set; }
}