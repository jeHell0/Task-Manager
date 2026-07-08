using System;
using System.Collections.Generic;

namespace MyBackend.Models;

public class SubTask
{
    public string Title { get; set; } = string.Empty;
    public bool IsCompleted { get; set; } = false;
}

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
    public string Energy { get; set; } = "Medium";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime LastTouched { get; set; } = DateTime.UtcNow;
    public List<SubTask> SubTasks { get; set; } = new List<SubTask>();
}