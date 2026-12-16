using System.IO;
using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Threading;

// Runnable dispatcher/routed-event/capture fixture. Replace CreateWindow with the real host.
internal static class Program
{
    [STAThread]
    private static int Main(string[] args)
    {
        if (args.Length == 1 && args[0] == "--help")
        {
            Console.WriteLine("dotnet run --project Harness.csproj -- <new-evidence-directory>");
            return 0;
        }
        if (args.Length != 1 || Directory.Exists(args[0]) || File.Exists(args[0]))
        {
            Console.Error.WriteLine("Supply a new evidence directory; existing output is never overwritten.");
            return 2;
        }
        var output = Path.GetFullPath(args[0]);
        var app = new Application();
        var window = CreateWindow();
        var exit = 1;
        window.Loaded += async (_, _) =>
        {
            try
            {
                Directory.CreateDirectory(output);
                await window.Dispatcher.InvokeAsync(() => { }, DispatcherPriority.ApplicationIdle);
                Capture(window, Path.Combine(output, "default.png"));
                var field = (TextBox)window.FindName("AccountId");
                var action = (Button)window.FindName("SaveSelection");
                var status = (TextBlock)window.FindName("Result");
                field.Text = "07";
                action.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
                if (status.Text != "Saved 07") throw new InvalidOperationException("Expected exact business ID 07.");
                await window.Dispatcher.InvokeAsync(() => { }, DispatcherPriority.ApplicationIdle);
                Capture(window, Path.Combine(output, "saved.png"));
                File.WriteAllText(Path.Combine(output, "result.json"), JsonSerializer.Serialize(new
                {
                    assertion = "Saved 07", actual = status.Text, passed = true,
                    driver = "in-process WPF routed event", inspected = false,
                    limitation = "Fixture only; no OS hit testing, IME, persistence or real product integration."
                }));
                Console.WriteLine($"PASS: routed event and rendered state. Inspect captures in {output}");
                exit = 0;
            }
            catch (Exception error) { Console.Error.WriteLine(error); }
            finally { window.Close(); }
        };
        app.Run(window);
        return exit;
    }

    private static Window CreateWindow()
    {
        var window = new Window { Title = "Verification fixture", Width = 720, Height = 400 };
        NameScope.SetNameScope(window, new NameScope());
        var panel = new StackPanel { Margin = new Thickness(24) };
        window.Content = panel;
        var field = new TextBox { Name = "AccountId", Text = "A07", Margin = new Thickness(0, 8, 0, 8) };
        var action = new Button { Name = "SaveSelection", Content = "Save selection" };
        var status = new TextBlock { Name = "Result", Text = "Not saved", Margin = new Thickness(0, 16, 0, 0) };
        window.RegisterName(field.Name, field);
        window.RegisterName(action.Name, action);
        window.RegisterName(status.Name, status);
        panel.Children.Add(new TextBlock { Text = "Account ID" });
        panel.Children.Add(field);
        panel.Children.Add(action);
        panel.Children.Add(status);
        action.Click += (_, _) => status.Text = $"Saved {field.Text}";
        return window;
    }

    private static void Capture(Window window, string file)
    {
        window.UpdateLayout();
        var bitmap = new RenderTargetBitmap((int)Math.Ceiling(window.ActualWidth), (int)Math.Ceiling(window.ActualHeight), 96, 96, PixelFormats.Pbgra32);
        bitmap.Render(window);
        var png = new PngBitmapEncoder();
        png.Frames.Add(BitmapFrame.Create(bitmap));
        using var stream = File.Create(file);
        png.Save(stream);
    }
}
