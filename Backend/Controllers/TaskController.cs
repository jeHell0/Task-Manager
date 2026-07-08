using Microsoft.AspNetCore.Mvc;
using MyBackend.Models;

namespace MyBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TaskController : ControllerBase
{
    private static readonly List<TaskItem> _tasks = new List<TaskItem>
    {
        new TaskItem { 
            Id = 1, Title = "Internship Project", Status = "In Progress", 
            Description = "Developing the Task Manager dashboard", Category = "Work", 
            Priority = "High", DueDate = DateTime.Now.AddDays(2), UserId = 1
        },
        new TaskItem { 
            Id = 2, Title = "Buy Groceries", Status = "Pending", 
            Description = "Milk, Eggs, and Bread", Category = "Personal", 
            Priority = "Medium", DueDate = DateTime.Now.AddDays(1), UserId = 1
        }
    };

    [HttpGet]
    public IActionResult GetTasks()
    {
        if (!Request.Headers.TryGetValue("X-User-Id", out var userIdVal) || !int.TryParse(userIdVal, out var userId))
        {
            return BadRequest("User ID header is missing or invalid.");
        }
        var userTasks = _tasks.Where(t => t.UserId == userId).ToList();
        return Ok(userTasks);
    }

    [HttpPost]
    public IActionResult CreateTask([FromBody] TaskItem newTask)
    {
        if (!Request.Headers.TryGetValue("X-User-Id", out var userIdVal) || !int.TryParse(userIdVal, out var userId))
        {
            return BadRequest("User ID header is missing or invalid.");
        }
        newTask.Id = _tasks.Any() ? _tasks.Max(t => t.Id) + 1 : 1;
        newTask.UserId = userId;
        newTask.CreatedAt = DateTime.UtcNow;
        newTask.LastTouched = DateTime.UtcNow;
        _tasks.Add(newTask);
        return Ok(newTask); 
    }

    [HttpPut("{id}")]
    public IActionResult UpdateTask(int id, [FromBody] TaskItem updated)
    {
        if (!Request.Headers.TryGetValue("X-User-Id", out var userIdVal) || !int.TryParse(userIdVal, out var userId))
        {
            return BadRequest("User ID header is missing or invalid.");
        }
        var task = _tasks.FirstOrDefault(t => t.Id == id && t.UserId == userId);
        if (task == null) return NotFound();

        task.Title = updated.Title;
        task.Status = updated.Status;
        task.Description = updated.Description;
        task.Priority = updated.Priority;
        task.DueDate = updated.DueDate;
        task.Energy = updated.Energy;
        task.SubTasks = updated.SubTasks;
        task.LastTouched = DateTime.UtcNow;

        return Ok(task);
    }

    [HttpDelete("{id}")]
    public IActionResult DeleteTask(int id)
    {
        if (!Request.Headers.TryGetValue("X-User-Id", out var userIdVal) || !int.TryParse(userIdVal, out var userId))
        {
            return BadRequest("User ID header is missing or invalid.");
        }
        var removedCount = _tasks.RemoveAll(t => t.Id == id && t.UserId == userId);
        return NoContent();
    }
}