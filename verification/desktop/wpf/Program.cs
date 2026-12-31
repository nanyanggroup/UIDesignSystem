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
                // Independent selected-design fixture; do not derive expectations from CreateWindow.
                using var handoff = JsonDocument.Parse(File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "approved-handoff.json")));
                var selected = handoff.RootElement;
                var panel = (StackPanel)window.Content;
                var order = panel.Children.OfType<FrameworkElement>().Where(child => !string.IsNullOrEmpty(child.Name)).Select(child => child.Name);
                if (window.Width != selected.GetProperty("windowWidth").GetDouble()
                    || window.Height != selected.GetProperty("windowHeight").GetDouble()
                    || panel.Margin != new Thickness(selected.GetProperty("contentMargin").GetDouble())
                    || !order.SequenceEqual(selected.GetProperty("namedControlOrder").EnumerateArray().Select(item => item.GetString()))
                    || action.Content.ToString() != selected.GetProperty("action").GetString()
                    || field.Text != selected.GetProperty("initialIdentity").GetString())
                    throw new InvalidOperationException("Selected desktop handoff changed without approval.");
                field.Text = "07";
                action.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
                if (status.Text != "Saved 07") throw new InvalidOperationException("Expected exact business ID 07.");
                await window.Dispatcher.InvokeAsync(() => { }, DispatcherPriority.ApplicationIdle);
                Capture(window, Path.Combine(output, "saved.png"));
                // A normalizer that strips a prefix passes 07 but corrupts A07. Check both identities.
                field.Text = "A07";
                action.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
                if (status.Text != "Saved A07") throw new InvalidOperationException("Expected exact business ID A07.");
                await window.Dispatcher.InvokeAsync(() => { }, DispatcherPriority.ApplicationIdle);
                Capture(window, Path.Combine(output, "prefixed.png"));
                File.WriteAllText(Path.Combine(output, "result.json"), JsonSerializer.Serialize(new
                {
                    assertions = new[] { "Saved 07", "Saved A07" }, actual = status.Text, passed = true,
                    handoffRevision = selected.GetProperty("selectedRevision").GetString(),
                    handoffApproval = selected.GetProperty("approval").GetString(),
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
