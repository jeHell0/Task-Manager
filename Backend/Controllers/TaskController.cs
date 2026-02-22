using Microsoft.AspNetCore.Mvc;
using MyBackend.Models;

namespace MyBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TaskController : ControllerBase
{
    private static List<TaskItem> _tasks = new List<TaskItem>
    {
        new TaskItem { 
            Id = 1, Title = "Internship Project", Status = "In Progress", 
            Description = "Developing the Task Manager dashboard", Category = "Work", 
            Priority = "High", DueDate = DateTime.Now.AddDays(2) 
        },
        new TaskItem { 
            Id = 2, Title = "Buy Groceries", Status = "Pending", 
            Description = "Milk, Eggs, and Bread", Category = "Personal", 
            Priority = "Medium", DueDate = DateTime.Now.AddDays(1) 
        }
    };

    [HttpGet]
    public IActionResult GetTasks() => Ok(_tasks);

    [HttpPost]
    public IActionResult CreateTask([FromBody] TaskItem newTask)
    {
        newTask.Id = _tasks.Any() ? _tasks.Max(t => t.Id) + 1 : 1;
        _tasks.Add(newTask);
        return Ok(newTask); 
    }

    [HttpPut("{id}")]
public IActionResult UpdateTask(int id, [FromBody] TaskItem updated)
{
    var task = _tasks.FirstOrDefault(t => t.Id == id);
    if (task == null) return NotFound();

    task.Title = updated.Title;
    task.Status = updated.Status;
    task.Description = updated.Description;
    task.Priority = updated.Priority;
    task.DueDate = updated.DueDate;

    return Ok(task);
}
    [HttpDelete("{id}")]
    public IActionResult DeleteTask(int id)
    {
        var task = _tasks.RemoveAll(t => t.Id == id);
        return NoContent();
    }
}