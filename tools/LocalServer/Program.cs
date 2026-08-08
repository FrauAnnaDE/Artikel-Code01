using Microsoft.Extensions.FileProviders;

var root = args.Length > 0 ? Path.GetFullPath(args[0]) : Directory.GetCurrentDirectory();
var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var files = new PhysicalFileProvider(root);
app.UseDefaultFiles(new DefaultFilesOptions { FileProvider = files });
app.UseStaticFiles(new StaticFileOptions { FileProvider = files });
app.Run("http://127.0.0.1:8125");
