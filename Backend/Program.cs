using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;

var builder = WebApplication.CreateBuilder(args);

// 1. Add services to the container.
// This line allows the app to find your Controllers folder
builder.Services.AddControllers(); 

// 2. Configure CORS (The most important part for React)
// We are setting it to "AllowAll" to make your initial practice easier
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy =>
        {
            policy.AllowAnyOrigin()   // Allows both 5173 and 5174
                  .AllowAnyMethod()   // Allows GET, POST, etc.
                  .AllowAnyHeader();  // Allows any headers
        });
});

// Learn more about configuring OpenAPI (Swagger)
builder.Services.AddOpenApi();

var app = builder.Build();

// 3. Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// IMPORTANT: app.UseCors MUST be called before app.MapControllers
app.UseCors("AllowAll");

app.UseHttpsRedirection();

app.UseAuthorization();

// 4. This tells the app to route requests to your Controllers
app.MapControllers();

app.Run();