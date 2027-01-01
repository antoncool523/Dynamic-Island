# Long-running process: reads commands from stdin, reports media and volume as JSON lines
$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [Text.Encoding]::UTF8
Add-Type -AssemblyName System.Runtime.WindowsRuntime
Add-Type -AssemblyName System.Drawing
Add-Type @'
using System;
using System.Runtime.InteropServices;
[ComImport, Guid("2e941141-7f97-4756-ba1d-9decde894a3d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IApplicationActivationManager { int ActivateApplication([MarshalAs(UnmanagedType.LPWStr)] string id, [MarshalAs(UnmanagedType.LPWStr)] string args, int options, out uint pid); }
[ComImport, Guid("53E31837-6600-4A81-9395-75CFFE746F94"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface INotificationActivationCallback { void Activate([MarshalAs(UnmanagedType.LPWStr)] string id, [MarshalAs(UnmanagedType.LPWStr)] string args, IntPtr data, uint count); }
// Opens a clicked message the way Windows does
public static class Toast {
  [DllImport("user32.dll")] static extern bool AllowSetForegroundWindow(int pid);
  static object Create(string clsid) { return Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid(clsid))); }
  public static void Store(string id, string args) {
    AllowSetForegroundWindow(-1); uint pid;
    Marshal.ThrowExceptionForHR(((IApplicationActivationManager)Create("45BA127D-10A8-46EA-8AB7-56EA9078943C")).ActivateApplication(id, args, 0, out pid));
  }
  public static void Desktop(string clsid, string id, string args) { AllowSetForegroundWindow(-1); ((INotificationActivationCallback)Create(clsid)).Activate(id, args, IntPtr.Zero, 0); }
}
[Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioEndpointVolume {
  int f(); int g(); int h(); int i();
  int SetMasterVolumeLevelScalar(float level, Guid ctx);
  int j();
  int GetMasterVolumeLevelScalar(out float level);
  int k(); int l(); int m(); int n();
  int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, IntPtr ctx);
  int GetMute([MarshalAs(UnmanagedType.Bool)] out bool mute);
}
[StructLayout(LayoutKind.Sequential)] struct PKEY { public Guid fmtid; public int pid; }
[StructLayout(LayoutKind.Sequential)] struct PROPVARIANT { public ushort vt, r1, r2, r3; public IntPtr p; public IntPtr p2; }
[Guid("886d8eeb-8cf2-4446-8d02-cdba1dbdcf99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IPropertyStore { int GetCount(out int n); int GetAt(int i, out PKEY k); int GetValue(ref PKEY k, out PROPVARIANT v); }
[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice { int Activate(ref Guid id, int ctx, IntPtr p, [MarshalAs(UnmanagedType.IUnknown)] out object o); int OpenPropertyStore(int access, out IPropertyStore store); }
[Guid("0BD7A1BE-7A1A-44DB-8397-CC5392387B5E"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceCollection { int GetCount(out int n); int Item(int i, out IMMDevice dev); }
[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator { int EnumAudioEndpoints(int flow, int state, out IMMDeviceCollection devs); int GetDefaultAudioEndpoint(int flow, int role, out IMMDevice dev); }
[Guid("C02216F6-8C67-4B5B-9D00-D008E73E0064"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioMeterInformation { int GetPeakValue(out float peak); }
[Guid("77AA99A0-1BD6-484F-8BC7-2C654C9A9B6F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionManager2 { int a(); int b(); int GetSessionEnumerator(out IAudioSessionEnumerator e); }
[Guid("E2F5BB11-0570-40CA-ACDD-3AA01277DEE8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionEnumerator { int GetCount(out int n); int GetSession(int i, [MarshalAs(UnmanagedType.IUnknown)] out object c); }
[Guid("BFB7FF88-7239-4FC9-8FA2-07C950BE9C6D"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioSessionControl2 { int GetState(out int s); int a(); int b(); int c(); int d(); int e(); int f(); int g(); int h();
  int GetSessionIdentifier(out IntPtr s); int GetSessionInstanceIdentifier(out IntPtr s); int GetProcessId(out uint pid); }
[Guid("87CE5498-68D6-44E5-9215-6DA47EF883D8"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface ISimpleAudioVolume {
  int SetMasterVolume(float level, IntPtr ctx);
  int GetMasterVolume(out float level);
  int SetMute([MarshalAs(UnmanagedType.Bool)] bool mute, IntPtr ctx);
  int GetMute([MarshalAs(UnmanagedType.Bool)] out bool mute);
}
[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumerator {}
public static class Win {
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] static extern int GetSystemMetrics(int i);
  public struct RECT { public int L, T, R, B; }
  // "pid|1" when the window fills the whole screen
  public static string Fg() {
    IntPtr h = GetForegroundWindow(); if (h == IntPtr.Zero) return "";
    uint pid; GetWindowThreadProcessId(h, out pid); RECT r; GetWindowRect(h, out r);
    bool caption = (GetWindowLong(h, -16) & 0xC00000) == 0xC00000;   // normal windows have a title bar, fullscreen games don't
    bool full = !caption && r.L <= 0 && r.T <= 0 && r.R >= GetSystemMetrics(0) && r.B >= GetSystemMetrics(1);
    return pid + "|" + (full ? 1 : 0);
  }
  [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h, int i);
  [DllImport("user32.dll")] public static extern void keybd_event(byte k, byte s, uint f, UIntPtr e);
  static IAudioEndpointVolume Vol() {
    IMMDevice d; ((IMMDeviceEnumerator)new MMDeviceEnumerator()).GetDefaultAudioEndpoint(0, 1, out d);
    var id = typeof(IAudioEndpointVolume).GUID; object o; d.Activate(ref id, 23, IntPtr.Zero, out o);
    return (IAudioEndpointVolume)o;
  }
  // Loudest sound on any active output (0..1), -1 on error. Players can use another device than the default one.
  public static float Peak() {
    try {
      IMMDeviceCollection all; ((IMMDeviceEnumerator)new MMDeviceEnumerator()).EnumAudioEndpoints(0, 1, out all);
      int n; all.GetCount(out n); float max = 0;
      for (int i = 0; i < n; i++) {
        IMMDevice d; all.Item(i, out d);
        var id = typeof(IAudioMeterInformation).GUID; object o; d.Activate(ref id, 23, IntPtr.Zero, out o);
        float p; ((IAudioMeterInformation)o).GetPeakValue(out p); if (p > max) max = p;
      }
      return max;
    } catch { return -1; }
  }
  // Process IDs with an active audio stream on any device (flow 0 = playback, 1 = microphone); null on error.
  // Apps like Discord or the browser may use another microphone than the Windows default.
  public static string Sessions(int flow) {
    var sb = new System.Text.StringBuilder();
    try {
      IMMDeviceCollection all; ((IMMDeviceEnumerator)new MMDeviceEnumerator()).EnumAudioEndpoints(flow, 1, out all);
      int count; all.GetCount(out count);
      for (int k = 0; k < count; k++) {
        try {
          IMMDevice d; all.Item(k, out d);
          var id = typeof(IAudioSessionManager2).GUID; object o; d.Activate(ref id, 23, IntPtr.Zero, out o);
          IAudioSessionEnumerator en; ((IAudioSessionManager2)o).GetSessionEnumerator(out en);
          int n; en.GetCount(out n);
          for (int i = 0; i < n; i++) {
            object c; en.GetSession(i, out c);
            var c2 = (IAudioSessionControl2)c; int st; uint pid; c2.GetState(out st); c2.GetProcessId(out pid);
            if (st == 1 && pid != 0) sb.Append(pid).Append(';');
          }
        } catch {}
      }
    } catch { return null; }
    return sb.ToString();
  }
  [DllImport("user32.dll")] public static extern uint GetClipboardSequenceNumber();
  [DllImport("user32.dll")] public static extern bool PostMessage(IntPtr h, uint msg, IntPtr w, IntPtr l);
  [DllImport("ole32.dll")] static extern int PropVariantClear(ref PROPVARIANT v);
  // Name of the default output device (e.g. "Headphones (AirPods)"), empty on error
  public static string DeviceName() {
    try {
      IMMDevice d; ((IMMDeviceEnumerator)new MMDeviceEnumerator()).GetDefaultAudioEndpoint(0, 1, out d);
      IPropertyStore ps; d.OpenPropertyStore(0, out ps);
      var k = new PKEY(); k.fmtid = new Guid("a45c254e-df1c-4efd-8020-67d146a850e0"); k.pid = 14;
      PROPVARIANT v; ps.GetValue(ref k, out v);
      string s = v.vt == 31 ? Marshal.PtrToStringUni(v.p) : ""; PropVariantClear(ref v); return s;
    } catch { return ""; }
  }
  // Microphone: default device for recording (0) and for calls (2)
  static IAudioEndpointVolume Mic(int role) {
    IMMDevice d; ((IMMDeviceEnumerator)new MMDeviceEnumerator()).GetDefaultAudioEndpoint(1, role, out d);
    var id = typeof(IAudioEndpointVolume).GUID; object o; d.Activate(ref id, 23, IntPtr.Zero, out o);
    return (IAudioEndpointVolume)o;
  }
  public static int MicMuted() { try { bool m; Mic(2).GetMute(out m); return m ? 1 : 0; } catch { return -1; } }
  public static void ToggleMic() {
    bool m = MicMuted() == 1;
    foreach (int role in new[] { 0, 2 }) { try { Mic(role).SetMute(!m, IntPtr.Zero); } catch {} }
  }
  // Volume per program: all audio sessions of the default output device
  delegate void SessionFn(uint pid, ISimpleAudioVolume v);
  static void EachSession(SessionFn fn) {
    IMMDevice d; ((IMMDeviceEnumerator)new MMDeviceEnumerator()).GetDefaultAudioEndpoint(0, 1, out d);
    var id = typeof(IAudioSessionManager2).GUID; object o; d.Activate(ref id, 23, IntPtr.Zero, out o);
    IAudioSessionEnumerator en; ((IAudioSessionManager2)o).GetSessionEnumerator(out en);
    int n; en.GetCount(out n);
    for (int i = 0; i < n; i++) {
      object c; en.GetSession(i, out c);
      var c2 = (IAudioSessionControl2)c; int st; uint pid; c2.GetState(out st); c2.GetProcessId(out pid);
      if (st != 2) fn(pid, (ISimpleAudioVolume)c);
    }
  }
  public static string Mixer() {
    var sb = new System.Text.StringBuilder();
    try {
      EachSession(delegate(uint pid, ISimpleAudioVolume v) {
        float level; bool mute; v.GetMasterVolume(out level); v.GetMute(out mute);
        sb.Append(pid).Append('|').Append((int)Math.Round(level * 100)).Append('|').Append(mute ? 1 : 0).Append(';');
      });
    } catch {}
    return sb.ToString();
  }
  public static void AppVolume(uint target, float level) {
    try { EachSession(delegate(uint pid, ISimpleAudioVolume v) { if (pid == target) v.SetMasterVolume(level, IntPtr.Zero); }); } catch {}
  }
  public static void AppMute(uint target, bool mute) {
    try { EachSession(delegate(uint pid, ISimpleAudioVolume v) { if (pid == target) v.SetMute(mute, IntPtr.Zero); }); } catch {}
  }
  public static float Get() { float v; Vol().GetMasterVolumeLevelScalar(out v); return v; }
  public static void Set(float v) { Vol().SetMasterVolumeLevelScalar(v, Guid.Empty); }
}
'@

$asTask = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Await($op, $type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); if ($t.Wait(2000)) { $t.Result } }
$Manager = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType=WindowsRuntime]
$Props = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties, Windows.Media.Control, ContentType=WindowsRuntime]
$Stream = [Windows.Storage.Streams.IRandomAccessStreamWithContentType, Windows.Storage.Streams, ContentType=WindowsRuntime]
$mgr = Await ($Manager::RequestAsync()) $Manager
$lastKey = ''; $art = ''; $send = $false; $lastApp = ''; $appIcon = ''; $artNext = [DateTime]::MinValue

$Reader = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType=WindowsRuntime]
function Cover($thumb) {
  if (-not $thumb) { return '' }
  $s = Await ($thumb.OpenReadAsync()) $Stream
  if (-not $s -or $s.Size -eq 0 -or $s.Size -gt 8MB) { return '' }
  $r = $Reader::new($s)
  $n = Await ($r.LoadAsync([uint32]$s.Size)) ([uint32])
  $bytes = New-Object byte[] $s.Size
  $r.ReadBytes($bytes)
  $mime = if ($s.ContentType) { $s.ContentType } else { 'image/png' }
  "data:$mime;base64," + [Convert]::ToBase64String($bytes)
}

# Icon of the app using the microphone (from the installed program file, e.g. Discord.exe)
$iconCache = @{}
function IconOf($n, $path) {
  if ($iconCache.ContainsKey($n)) { return $iconCache[$n] }
  $res = ''
  try {
    if (-not ($path -and (Test-Path -LiteralPath $path))) { $path = (Get-Process -Name $n | Where-Object { $_.Path } | Select-Object -First 1).Path }
    if ($path) {
      $ic = [System.Drawing.Icon]::ExtractAssociatedIcon($path)
      $bmp = New-Object System.Drawing.Bitmap 32, 32
      $g = [System.Drawing.Graphics]::FromImage($bmp); $g.InterpolationMode = 'HighQualityBicubic'
      $g.DrawImage($ic.ToBitmap(), 0, 0, 32, 32); $g.Dispose()
      $ms = New-Object IO.MemoryStream; $bmp.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
      $res = 'data:image/png;base64,' + [Convert]::ToBase64String($ms.ToArray())
    }
  } catch {}
  if ($res) { $iconCache[$n] = $res }; return $res
}

# Richtiger Player: wer wirklich spielt, nicht nur die "aktuelle" Sitzung von Windows (sonst bleibt z.B. Spotify stehen)
$lastSrc = ''
function PickSession {
  if (-not $mgr) { return }
  $cur = $mgr.GetCurrentSession(); $last = $null; $other = $null
  try {
    if ($cur -and "$($cur.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing') { $script:lastSrc = "$($cur.SourceAppUserModelId)"; return $cur }
    foreach ($x in $mgr.GetSessions()) {
      $isLast = "$($x.SourceAppUserModelId)" -eq $script:lastSrc
      if ($isLast) { $last = $x }
      if ("$($x.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing' -and (-not $other -or $isLast)) { $other = $x }
    }
  } catch {}
  if ($other) { $script:lastSrc = "$($other.SourceAppUserModelId)"; return $other }
  if ($last) { return $last }
  $cur
}

# Icon of the music app: store app logo, otherwise program file, otherwise the program currently playing sound
function MediaIcon($aumid, $name) {
  if ($iconCache.ContainsKey($aumid)) { return $iconCache[$aumid] }
  $res = ''
  try {
    if ($aumid -match '!') {
      $pkg = Get-AppxPackage -Name (($aumid -split '!')[0] -split '_')[0] | Select-Object -First 1
      if ($pkg) {
        $logo = Join-Path $pkg.InstallLocation @((Get-AppxPackageManifest $pkg).Package.Applications.Application)[0].VisualElements.Square44x44Logo
        $file = Get-ChildItem ($logo -replace '\.png$', '*.png') | Where-Object { $_.Name -notmatch 'contrast' -and $_.Length -lt 200KB } | Sort-Object Length -Descending | Select-Object -First 1
        if ($file) { $res = 'data:image/png;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($file.FullName)) }
      }
    }
    if (-not $res) { $res = IconOf $name $null }
    if (-not $res) {
      # The id is not always the process name (e.g. Firefox): search among the programs with sound
      $procs = @(@(foreach ($id in ("$([Win]::Sessions(0))" -split ';')) { if ($id) { Get-Process -Id ([int]$id) -ErrorAction SilentlyContinue } }) | Where-Object { $_.ProcessName -notmatch $micSkip })
      $low = $aumid.ToLower()
      $hit = $procs | Where-Object { $_.ProcessName.Length -gt 2 -and $low.Contains($_.ProcessName.ToLower()) } | Select-Object -First 1
      if (-not $hit -and @($procs | Select-Object -ExpandProperty ProcessName -Unique).Count -eq 1) { $hit = $procs[0] }
      if ($hit) { $res = IconOf $hit.ProcessName.ToLower() $hit.Path }
    }
  } catch {}
  if ($res) { $iconCache[$aumid] = $res }; return $res
}

# Icon of an app that sent a message: store logo, registered icon, running program, start menu entry
function ToastIcon($id, $cands) {
  try {
    if ($id -match '!') { $r = MediaIcon $id $cands[0]; if ($r) { return $r } }
    foreach ($root in 'HKCU:', 'HKLM:') {
      $uri = (Get-ItemProperty -LiteralPath "$root\Software\Classes\AppUserModelId\$id").IconUri
      if ($uri) { $uri = [Environment]::ExpandEnvironmentVariables($uri) }
      if ($uri -and (Test-Path -LiteralPath $uri) -and $uri -match '\.(png|jpg|ico)$' -and (Get-Item -LiteralPath $uri).Length -lt 300KB) {
        return "data:image/$(if ($uri -match 'ico$') { 'x-icon' } else { 'png' });base64," + [Convert]::ToBase64String([IO.File]::ReadAllBytes($uri))
      }
    }
    $exe = $id -replace '^\{6D809377-[^}]*\}', $env:ProgramW6432 -replace '^\{7C5A40EF-[^}]*\}', ${env:ProgramFiles(x86)} -replace '^\{1AC14E77-[^}]*\}', "$env:windir\System32"
    if ($exe -match '\.exe$' -and (Test-Path -LiteralPath $exe)) { $r = IconOf ([IO.Path]::GetFileNameWithoutExtension($exe).ToLower()) $exe; if ($r) { return $r } }
    foreach ($n in $cands) { $r = IconOf $n $null; if ($r) { return $r } }
    $links = Get-ChildItem "$env:APPDATA\Microsoft\Windows\Start Menu", "$env:ProgramData\Microsoft\Windows\Start Menu" -Recurse -Filter *.lnk
    foreach ($n in $cands) {
      $l = $links | Where-Object { ($_.BaseName -replace '\s', '') -eq $n } | Select-Object -First 1
      if ($l) { $r = IconOf $n ((New-Object -ComObject WScript.Shell).CreateShortcut($l.FullName).TargetPath); if ($r) { return $r } }
    }
  } catch {}
  return ''
}

$reader = New-Object IO.StreamReader([Console]::OpenStandardInput())
$line = $reader.ReadLineAsync()
$next = [DateTime]::MinValue
$lastFg = ''; $fgNext = [DateTime]::MinValue
$micNext = [DateTime]::MinValue; $lastMic = ''
$lastSound = [DateTime]::MinValue; $soundOk = $true
$lastNote = ''; $noteNext = [DateTime]::MinValue
$micSince = @{}
$micBase = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone'
$micSkip = 'powershell|explorer|electron|dynamic-island|svchost|audiodg|searchhost|runtimebroker'
$camNext = [DateTime]::MinValue; $lastCam = ''
$netOn = $false; $netLast = $null; $netNext = [DateTime]::MinValue
$mixOn = $false; $lastMix = ''; $mixNext = [DateTime]::MinValue
$camBase = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\webcam'
$locBase = $camBase -replace 'webcam$', 'location'
while ($true) {
  if ($line.Wait(50)) {
    if ($null -eq $line.Result) { break }   # app closed
    $cmd, $arg = $line.Result -split ' '
    $s = PickSession
    switch ($cmd) {
      'vol'  { [Win]::Set([float]$arg / 100) }
      'key'  {
        # Play/pause and next go to the shown player, not just any
        if ($s -and "$arg" -eq '179') { $null = $s.TryTogglePlayPauseAsync() }
        elseif ($s -and "$arg" -eq '176') { $null = $s.TrySkipNextAsync() }
        elseif ($s -and "$arg" -eq '177') { $null = $s.TrySkipPreviousAsync() }
        else { [Win]::keybd_event([byte]$arg, 0, 0, [UIntPtr]::Zero); [Win]::keybd_event([byte]$arg, 0, 2, [UIntPtr]::Zero) }
      }
      'icon' {
        $id = if ($arg[2]) { [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($arg[2])) } else { "$($arg[0])" }
        $data = "$(ToastIcon $id @("$($arg[1])" -split ','))"
        [Console]::WriteLine((@{ icon = @{ key = "$($arg[0])"; data = $data } } | ConvertTo-Json -Compress -Depth 3))
      }
      'open' {
        $id = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($arg[0]))
        $launch = if ($arg[1] -ne 'x') { [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($arg[1])) } else { '' }
        try {
          if ($id -match '!') { [Toast]::Store($id, $launch) }
          else {
            $clsid = (Get-ItemProperty -LiteralPath "HKCU:\Software\Classes\AppUserModelId\$id" -ErrorAction Stop).CustomActivator
            if (-not $clsid) { throw 'no activator' }
            [Toast]::Desktop($clsid, $id, $launch)
          }
        } catch { Start-Process explorer.exe "`"shell:AppsFolder\$id`"" }   # otherwise just open the app
      }
      'combo' {
        $keys = "$arg" -split '\+'
        foreach ($k in $keys) { [Win]::keybd_event([byte]$k, 0, 0, [UIntPtr]::Zero) }
        foreach ($k in $keys) { [Win]::keybd_event([byte]$k, 0, 2, [UIntPtr]::Zero) }
      }
      'micmute' { [Win]::ToggleMic() }
      'mix' { $mixOn = "$arg" -eq '1'; $lastMix = ''; $mixNext = [DateTime]::MinValue }
      'appvol' { foreach ($p in ("$($arg[1])" -split ',')) { [Win]::AppVolume([uint32]$p, [float]$arg[0] / 100) } }
      'appmute' { foreach ($p in ("$($arg[1])" -split ',')) { [Win]::AppMute([uint32]$p, "$($arg[0])" -eq '1') } }
      'screenoff' { Start-Sleep -Milliseconds 700; $null = [Win]::PostMessage([IntPtr]0xFFFF, 0x0112, [IntPtr]0xF170, [IntPtr]2) }
      'net' { $netOn = "$arg" -eq '1'; $netLast = $null; $netNext = [DateTime]::MinValue }
      'seek' { if ($s) { $null = $s.TryChangePlaybackPositionAsync([long]([double]$arg * 10000000)) } }
    }
    $line = $reader.ReadLineAsync()
    $next = [DateTime]::Now.AddMilliseconds(300)
  }
  if ([DateTime]::Now -ge $fgNext) { $fgNext = [DateTime]::Now.AddMilliseconds(300); $fg = [Win]::Fg() } else { $fg = $lastFg }
  if ($fg -ne $lastFg) {
    $lastFg = $fg
    $pidStr, $full = $fg -split '\|'
    $name = if ($pidStr) { (Get-Process -Id ([int]$pidStr) -ErrorAction SilentlyContinue).ProcessName } else { '' }
    [Console]::WriteLine((@{ fg = @{ name = "$name".ToLower(); full = ($full -eq '1') } } | ConvertTo-Json -Compress -Depth 3))
  }
  # Report volume, play/pause and seeking immediately, not only on the next one-second tick
  $m = PickSession
  $quick = "$([math]::Round([Win]::Get() * 100))|$(if ($m) { $m.SourceAppUserModelId; $m.GetPlaybackInfo().PlaybackStatus; $m.GetTimelineProperties().LastUpdatedTime.Ticks })"
  if ($quick -ne $lastQuick) { $lastQuick = $quick; $next = [DateTime]::Now }
  $cs = [Win]::GetClipboardSequenceNumber()
  if ($cs -ne $lastClipSeq) { if ($null -ne $lastClipSeq) { [Console]::WriteLine('{"clip":true}') }; $lastClipSeq = $cs }
  $pk = [Win]::Peak()
  if ($pk -lt 0) { $soundOk = $false } else { $soundOk = $true; if ($pk -gt 0.0005) { $lastSound = [DateTime]::Now } }
  # Apps currently using the microphone (calls): Windows remembers start and end of use
  if ([DateTime]::Now -ge $micNext) {
    $micNext = [DateTime]::Now.AddSeconds(2)
    $best = @{}; $bestPath = @{}; $dbg = @()
    try {
      $keys = @(Get-ChildItem $micBase) + @(Get-ChildItem "$micBase\NonPackaged")
      foreach ($k in $keys) {
        if ($k.PSChildName -eq 'NonPackaged') { continue }
        $p = Get-ItemProperty $k.PSPath
        $st = [long]$p.LastUsedTimeStart; $sp = [long]$p.LastUsedTimeStop
        if ($st -gt 0 -and $st -gt $sp) {
          $n = (($k.PSChildName -split '#')[-1] -replace '\.exe$', '').ToLower()
          $since = ([DateTimeOffset][DateTime]::FromFileTimeUtc($st)).ToUnixTimeMilliseconds()
          $dbg += "$n start=$since stop=$sp"
          if ($n -match $micSkip) { continue }
          # several versions of the same app (e.g. app-1.0.x): the latest use counts
          if (-not $best.ContainsKey($n) -or $best[$n] -lt $since) { $best[$n] = $since; $bestPath[$n] = ($k.PSChildName -replace '#', '\') }
        }
      }
    } catch { $dbg += "fehler: $($_.Exception.Message)" }
    # more precise: which programs really have an open microphone stream right now (Windows audio sessions)
    $capOk = $false; $live = @{}
    try {
      $pids = @()
      $r = [Win]::Sessions(1); if ($null -ne $r) { $capOk = $true; $pids += @($r -split ';' | Where-Object { $_ }) }
      foreach ($id in ($pids | Select-Object -Unique)) {
        $pr = Get-Process -Id ([int]$id)
        if (-not $pr) { continue }
        $n = $pr.ProcessName.ToLower()
        if ($n -match $micSkip) { continue }
        $live[$n] = $pr.Path
      }
    } catch { $dbg += "sitzungen: $($_.Exception.Message)" }
    if ($capOk) {
      $dbg += 'sitzungen: ' + (($live.Keys) -join ',')
      foreach ($n in @($micSince.Keys)) { if (-not $live.ContainsKey($n)) { $micSince.Remove($n) } }
      $best2 = @{}
      foreach ($n in $live.Keys) {
        if (-not $micSince.ContainsKey($n)) { $micSince[$n] = [DateTimeOffset]::Now.ToUnixTimeMilliseconds() }
        $s = $micSince[$n]
        if ($best.ContainsKey($n) -and ([DateTimeOffset]::Now.ToUnixTimeMilliseconds() - $best[$n]) -lt 43200000 -and $best[$n] -lt $s) { $s = $best[$n] }
        $best2[$n] = $s; $bestPath[$n] = $live[$n]
      }
      $best = $best2
    }
    $apps = @(); foreach ($n in $best.Keys) { $apps += @{ name = $n; since = $best[$n]; icon = (IconOf $n $bestPath[$n]) } }
    $json = ConvertTo-Json -Compress -Depth 3 -InputObject @{ mic = @($apps); dbg = ($dbg -join '; ') }
    if ($json -ne $lastMic) { $lastMic = $json; [Console]::WriteLine($json) }
  }
  # Camera in use: same Windows entries as for the microphone (green dot like on iPhone)
  if ([DateTime]::Now -ge $camNext) {
    $camNext = [DateTime]::Now.AddSeconds(3)
    $cams = @()
    try {
      $ck = @(Get-ChildItem $camBase -ErrorAction SilentlyContinue) + @(Get-ChildItem "$camBase\NonPackaged" -ErrorAction SilentlyContinue)
      foreach ($k in $ck) {
        if ($k.PSChildName -eq 'NonPackaged') { continue }
        $p = Get-ItemProperty $k.PSPath
        $st = [long]$p.LastUsedTimeStart; $sp = [long]$p.LastUsedTimeStop
        if ($st -gt 0 -and $st -gt $sp) {
          $n = (($k.PSChildName -split '#')[-1] -replace '\.exe$', '').ToLower()
          if ($n -match $micSkip) { continue }
          $since = ([DateTimeOffset][DateTime]::FromFileTimeUtc($st)).ToUnixTimeMilliseconds()
          $cams += @{ name = $n; since = $since; icon = (IconOf $n ($k.PSChildName -replace '#', '\')) }
        }
      }
    } catch {}
    # location in use: same kind of entries (blue dot)
    $locs = @()
    try {
      foreach ($k in @(Get-ChildItem $locBase -ErrorAction SilentlyContinue) + @(Get-ChildItem "$locBase\NonPackaged" -ErrorAction SilentlyContinue)) {
        if ($k.PSChildName -eq 'NonPackaged') { continue }
        $p = Get-ItemProperty $k.PSPath
        $st = [long]$p.LastUsedTimeStart; $sp = [long]$p.LastUsedTimeStop
        if ($st -gt 0 -and $st -gt $sp) { $locs += @{ name = (($k.PSChildName -split '#')[-1] -replace '\.exe$', '').ToLower(); since = ([DateTimeOffset][DateTime]::FromFileTimeUtc($st)).ToUnixTimeMilliseconds() } }
      }
    } catch {}
    $cj = ConvertTo-Json -Compress -Depth 3 -InputObject @{ cam = @($cams); loc = @($locs) }
    if ($cj -ne $lastCam) { $lastCam = $cj; [Console]::WriteLine($cj) }
  }
  # Only measure network speed while the island is open
  if ($netOn -and [DateTime]::Now -ge $netNext) {
    $netNext = [DateTime]::Now.AddSeconds(2)
    $rx = 0L; $tx = 0L
    try {
      foreach ($a in [Net.NetworkInformation.NetworkInterface]::GetAllNetworkInterfaces()) {
        if ($a.OperationalStatus -ne 'Up' -or $a.NetworkInterfaceType -eq 'Loopback' -or -not $a.GetIPProperties().GatewayAddresses.Count) { continue }
        $st = $a.GetIPStatistics(); $rx += $st.BytesReceived; $tx += $st.BytesSent
      }
      $now = [DateTime]::Now
      if ($netLast) {
        $sec = ($now - $netLast.t).TotalSeconds
        if ($sec -gt 0) { [Console]::WriteLine((@{ net = @{ down = [math]::Max(0, ($rx - $netLast.rx) / $sec); up = [math]::Max(0, ($tx - $netLast.tx) / $sec) } } | ConvertTo-Json -Compress)) }
      }
      $netLast = @{ t = $now; rx = $rx; tx = $tx }
    } catch {}
  }
  # Volume mixer only while it is shown
  if ($mixOn -and [DateTime]::Now -ge $mixNext) {
    $mixNext = [DateTime]::Now.AddSeconds(1)
    $groups = [ordered]@{}
    foreach ($e in ([Win]::Mixer() -split ';')) {
      if (-not $e) { continue }
      $part = $e -split '\|'; $id = [int]$part[0]
      $proc = $null; if ($id) { $proc = Get-Process -Id $id }
      if ($id -and -not $proc) { continue }
      $name = if ($id) { $proc.ProcessName } else { 'System sounds' }
      if ($groups.Contains($name)) { $groups[$name].pids += ",$id"; continue }
      $ic = ''; if ($id) { $ic = IconOf $name $proc.Path }
      $groups[$name] = @{ name = $name; pids = "$id"; vol = [int]$part[1]; mute = ($part[2] -eq '1'); icon = "$ic" }
    }
    $mj = ConvertTo-Json -Compress -Depth 4 -InputObject @{ mixer = @($groups.Values) }
    if ($mj -ne $lastMix) { $lastMix = $mj; [Console]::WriteLine($mj) }
  }
  if ([DateTime]::Now -lt $next) { continue }
  $next = [DateTime]::Now.AddSeconds(1)

  $out = @{ volume = [math]::Round([Win]::Get() * 100); media = $null; sound = $(if ($soundOk) { ([DateTime]::Now - $lastSound).TotalSeconds -lt 3 } else { $null }) }
  $mm = [Win]::MicMuted(); if ($mm -ge 0) { $out.micMuted = ($mm -eq 1) }
  $out.device = [Win]::DeviceName()
  if (-not $mgr) { $mgr = Await ($Manager::RequestAsync()) $Manager }   # Windows can be slow right after boot
  $s = PickSession
  $p = $null
  if ($s) {
    $p = Await ($s.TryGetMediaPropertiesAsync()) $Props
    if ($p -and $p.Title) {
      $key = "$($p.Title)|$($p.Artist)"
      if ($key -ne $lastKey) { $art = ''; $lastKey = $key }
      $due = [DateTime]::Now -ge $artNext   # read and send again every 5 s: the thumbnail often arrives after the title
      if ($due) { $artNext = [DateTime]::Now.AddSeconds(5) }
      if ($due -or -not $art) { $c = Cover $p.Thumbnail; if ($c) { $art = $c; $send = $true } }
      $appName = (("$($s.SourceAppUserModelId)" -split '[!\\/]')[-1] -replace '\.exe$', '').ToLower()
      if ($appName -ne $lastApp) { $lastApp = $appName; $appIcon = ''; $iconNext = [DateTime]::MinValue }
      if (-not $appIcon -and [DateTime]::Now -ge $iconNext) { $iconNext = [DateTime]::Now.AddSeconds(5); $appIcon = MediaIcon "$($s.SourceAppUserModelId)" $appName; $sendIcon = [bool]$appIcon }
      if ($due -and $appIcon) { $sendIcon = $true }
      $t = $s.GetTimelineProperties()
      $playing = "$($s.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing'
      $pos = $t.Position.TotalSeconds
      if ($playing) { $pos += ([DateTimeOffset]::Now - $t.LastUpdatedTime).TotalSeconds }
      $out.media = @{ title = $p.Title; artist = $p.Artist; art = $(if ($send) { $art } else { '' }); appicon = $(if ($sendIcon) { $appIcon } else { '' }); app = $appName; playing = $playing; album = $p.AlbumTitle; at = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()
        pos = [math]::Min($pos, $t.EndTime.TotalSeconds); dur = $t.EndTime.TotalSeconds }
    }
  }
  $send = $false; $sendIcon = $false
  # For crash.log: what Windows reports about players (no titles)
  $note = if (-not $mgr) { 'no media manager' } else {
    try { "players: " + (@($mgr.GetSessions() | ForEach-Object { "$($_.SourceAppUserModelId)=$($_.GetPlaybackInfo().PlaybackStatus)" }) -join ', ') + "; title: $([bool]$out.media); sound: $($out.sound); mic: $($micSince.Keys -join ' ')" } catch { "players: $($_.Exception.Message)" } }
  if ($note -ne $lastNote -and [DateTime]::Now -ge $noteNext) { $lastNote = $note; $noteNext = [DateTime]::Now.AddSeconds(10); [Console]::WriteLine((@{ note = $note } | ConvertTo-Json -Compress)) }
  [Console]::WriteLine(($out | ConvertTo-Json -Compress -Depth 3))
}
