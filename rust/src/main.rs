#![recursion_limit = "1024"]
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")] // no console window
// Dynamic Island in Rust: this is the Rust version of main.js. The pages (HTML/CSS/JS) are the same files as in the
// Electron app, shown with the system web view, so everything looks exactly the same. No auto update.

mod cfg;
mod helper;
mod notify;
mod online;
mod stats;
mod win;

use base64::Engine;
use cfg::{flag, list, num, text, Cfg};
use chrono::{Local, Timelike};
use global_hotkey::{hotkey::HotKey, GlobalHotKeyEvent, GlobalHotKeyManager, HotKeyState};
use helper::{quiet, Helper};
use serde_json::{json, Value};
use std::borrow::Cow;
use std::collections::{HashMap, HashSet};
use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tao::dpi::{LogicalSize, PhysicalPosition};
use tao::event::{Event, StartCause, WindowEvent};
use tao::event_loop::{ControlFlow, EventLoopBuilder, EventLoopProxy, EventLoopWindowTarget};
use tao::window::{Window, WindowBuilder};
use tray_icon::menu::{CheckMenuItem, Menu, MenuEvent, MenuItem, PredefinedMenuItem};
use tray_icon::{TrayIcon, TrayIconBuilder, TrayIconEvent};
use wry::{WebView, WebViewBuilder};

const W: f64 = 780.0;
const H: f64 = 460.0;
const VERSION: &str = "0.1 Rust";
const LANGS: [&str; 10] = ["en", "de", "es", "fr", "it", "pt", "tr", "pl", "ru", "nl"];
const BROWSERS: [&str; 13] = ["chrome", "msedge", "firefox", "opera", "opera_gx", "brave", "vivaldi", "arc", "zen", "librewolf", "waterfox", "chromium", "iexplore"];
// fullscreen only counts for games and videos, not for browser, desktop or system windows
const NOT_GAMES: [&str; 9] = ["explorer", "applicationframehost", "searchhost", "shellexperiencehost", "startmenuexperiencehost", "textinputhost", "lockapp", "dynamic-island", "dynamic island"];
const HOTKEYS: [&str; 8] = ["hotkey", "hkFind", "hkHide", "hkSettings", "hkPlay", "hkNext", "hkMic", "hkDnd"];

#[derive(Clone, Copy, PartialEq, Debug)]
enum Who {
    Main,
    Settings,
}

enum Ev {
    Ipc(Who, String),
    Helper(Value),
    Toast(Value),
    Reply(Who, u64, Value),
    Import(u64, Value),
    OpenSettings,
}

type Proxy = EventLoopProxy<Ev>;

struct View {
    web: WebView,
    window: Window,
    _context: wry::WebContext, // one per view, the protocol can only be registered once per context
}

impl View {
    fn js(&self, code: String) {
        let _ = self.web.evaluate_script(&code);
    }
    fn emit(&self, ch: &str, data: &Value) {
        self.js(format!("window.__emit&&window.__emit({},{data})", Value::from(ch)));
    }
}

fn data_dir() -> PathBuf {
    let base = std::env::var_os("LOCALAPPDATA").or_else(|| std::env::var_os("HOME"));
    let dir = base.map(PathBuf::from).unwrap_or_default().join("DynamicIslandRust");
    let _ = std::fs::create_dir_all(&dir);
    dir
}

fn user_dir(name: &str) -> PathBuf {
    let home = std::env::var_os("USERPROFILE").or_else(|| std::env::var_os("HOME"));
    home.map(PathBuf::from).unwrap_or_default().join(name)
}

fn read_json(path: &Path) -> Option<Value> {
    serde_json::from_slice(&std::fs::read(path).ok()?).ok()
}

fn write_json(path: &Path, v: &Value) -> bool {
    serde_json::to_vec_pretty(v).is_ok_and(|b| std::fs::write(path, b).is_ok())
}

fn language(c: &Cfg) -> &'static str {
    let system = sys_locale::get_locale().unwrap_or_default().to_lowercase();
    let find = |code: &str| LANGS.iter().find(|l| **l == code).copied();
    find(text(c, "lang")).or_else(|| find(system.get(..2).unwrap_or(""))).unwrap_or("en")
}

/// Same translation table as the pages use (i18n.js)
fn tr(lang: &str, s: &str) -> String {
    let col = LANGS.iter().position(|l| *l == lang).unwrap_or(0);
    let table = include_str!("../../i18n.js").split_once("const ROWS = `").and_then(|(_, r)| r.split_once('`')).map_or("", |(t, _)| t);
    table.lines().map(|l| l.split('|').collect::<Vec<_>>()).find(|r| r[0] == s).and_then(|r| r.get(col).map(|v| v.to_string())).unwrap_or_else(|| s.to_string())
}

macro_rules! file {
    ($name:literal, $mime:literal) => {
        ($name, $mime, include_bytes!(concat!("../../", $name)) as &[u8])
    };
}

const FILES: [(&str, &str, &[u8]); 15] = [
    file!("index.html", "text/html"),
    file!("settings.html", "text/html"),
    file!("apps.css", "text/css"),
    file!("extras.css", "text/css"),
    file!("themes.css", "text/css"),
    file!("ui.css", "text/css"),
    file!("apps.js", "text/javascript"),
    file!("extras.js", "text/javascript"),
    file!("find.js", "text/javascript"),
    file!("i18n.js", "text/javascript"),
    file!("island.js", "text/javascript"),
    file!("vendor/qrcode.js", "text/javascript"),
    file!("icon.png", "image/png"),
    file!("fonts/inter.woff2", "font/woff2"),
    file!("fonts/inter-ext.woff2", "font/woff2"),
];

fn build_view(window: Window, who: Who, page: &str, proxy: &Proxy, lang: &Arc<Mutex<&'static str>>, dir: &Path) -> wry::Result<View> {
    let mut context = wry::WebContext::new(Some(dir.join("webview")));
    let (ipc, lang) = (proxy.clone(), lang.clone());
    let builder = WebViewBuilder::new_with_web_context(&mut context)
        .with_transparent(who == Who::Main)
        .with_initialization_script(include_str!("shim.js").replace("__LANG__", "en"))
        .with_ipc_handler(move |request| {
            let _ = ipc.send_event(Ev::Ipc(who, request.into_body()));
        })
        .with_custom_protocol("di".into(), move |_, request| {
            let path = request.uri().path().trim_start_matches('/');
            let (mime, body): (&str, Cow<'static, [u8]>) = match FILES.iter().find(|f| f.0 == path) {
                // the language is set right before the translation table runs, so a reload switches it
                Some(("i18n.js", mime, bytes)) => (*mime, [format!("if(window.api)window.api.lang='{}';\n", lang.lock().expect("lang")).as_bytes(), bytes].concat().into()),
                Some((_, mime, bytes)) => (*mime, Cow::Borrowed(*bytes)),
                None => ("text/plain", Cow::Borrowed(&[][..])),
            };
            wry::http::Response::builder().header("Content-Type", format!("{mime}; charset=utf-8")).body(body).expect("response")
        })
        .with_url(format!("di://localhost/{page}"));
    // like app.disableHardwareAcceleration() in main.js: the GPU stays free for games, no lag with the transparent window
    #[cfg(windows)]
    let builder = {
        use wry::WebViewBuilderExtWindows;
        builder.with_additional_browser_args("--disable-gpu --disable-gpu-compositing --disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection")
    };
    #[cfg(not(target_os = "linux"))]
    let web = builder.build(&window)?;
    #[cfg(target_os = "linux")]
    let web = {
        use tao::platform::unix::WindowExtUnix;
        use wry::WebViewBuilderExtUnix;
        builder.build_gtk(window.default_vbox().expect("gtk box"))?
    };
    Ok(View { web, window, _context: context })
}

struct App {
    cfg: Cfg,
    dir: PathBuf,
    proxy: Proxy,
    lang: Arc<Mutex<&'static str>>,
    main: Option<View>,
    settings: Option<View>,
    helper: Helper,
    stats: stats::Stats,
    tray: Option<TrayIcon>,
    menu: Vec<String>, // menu ids in the order of the entries
    keys: Option<GlobalHotKeyManager>,
    bound: Vec<(HotKey, &'static str)>,
    failed: Vec<&'static str>,
    rects: Vec<[f64; 4]>,
    ignoring: bool,
    island_open: bool,
    island_width: f64,
    hidden: Value,
    fg: (String, bool),
    drag: Option<PhysicalPosition<i32>>,
    icons: HashMap<String, String>,
    mics: Vec<Value>,
    clipboard: Option<arboard::Clipboard>,
    clips: Vec<String>,
    shot: Vec<u8>,
    shot_at: Option<Instant>,
    awake: bool,
    usage: Value,
    downloads: HashMap<PathBuf, u64>,
    downloads_known: HashSet<PathBuf>,
    system: Option<sysinfo::System>,
    sat: u64,
    ticks: u64,
}

impl App {
    fn path(&self, name: &str) -> PathBuf {
        self.dir.join(name)
    }
    fn emit(&self, ch: &str, data: Value) {
        if let Some(v) = &self.main {
            v.emit(ch, &data);
        }
    }
    fn emit_all(&self, ch: &str, data: Value) {
        for v in [&self.main, &self.settings].into_iter().flatten() {
            v.emit(ch, &data);
        }
    }
    fn reply(&self, who: Who, id: u64, value: Value) {
        let view = if who == Who::Main { &self.main } else { &self.settings };
        if let Some(v) = view {
            v.js(format!("window.__reply({id},{value})"));
        }
    }
    fn t(&self, s: &str) -> String {
        tr(language(&self.cfg), s)
    }

    // ---- settings
    fn set_cfg(&mut self, patch: &Value) {
        let prev = self.cfg.clone();
        cfg::merge(&mut self.cfg, patch);
        write_json(&self.path("settings.json"), &Value::Object(self.cfg.clone()));
        self.emit_all("cfg", Value::Object(self.cfg.clone()));
        let changed = |k: &str| prev.get(k) != self.cfg.get(k);
        let (autostart, hotkeys, mic, capture, tray, lang, place) = (
            changed("autostart"),
            HOTKEYS.iter().any(|k| changed(k)) || changed("hkAll") || changed("hkOff"),
            changed("micIgnore"),
            changed("noCapture"),
            changed("dnd") || changed("lang"),
            changed("lang"),
            ["display", "offsetX", "offsetY", "edge"].iter().any(|k| changed(k)),
        );
        if autostart {
            self.autostart();
        }
        if hotkeys {
            self.register_hotkeys();
        }
        if mic {
            self.send_mics();
        }
        if capture {
            self.capture();
        }
        if lang {
            *self.lang.lock().expect("lang") = language(&self.cfg);
            for v in [&self.main, &self.settings].into_iter().flatten() {
                v.js("location.reload()".into());
            }
        }
        if tray {
            self.tray_menu();
        }
        if place {
            self.place();
        }
    }

    fn autostart(&self) {
        let key = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
        let mut c = quiet("reg.exe");
        match std::env::current_exe() {
            Ok(exe) if flag(&self.cfg, "autostart") => c.args(["add", key, "/v", "DynamicIslandRust", "/f", "/d"]).arg(format!("\"{}\"", exe.display())),
            _ => c.args(["delete", key, "/v", "DynamicIslandRust", "/f"]),
        };
        let _ = c.spawn();
    }

    fn capture(&self) {
        #[cfg(windows)]
        if let Some(v) = &self.main {
            use tao::platform::windows::WindowExtWindows;
            win::no_capture(v.window.hwnd() as isize, flag(&self.cfg, "noCapture"));
        }
    }

    // ---- window position
    fn work_area(&self, monitor: &tao::monitor::MonitorHandle) -> (f64, f64, f64, f64) {
        let (p, s) = (monitor.position(), monitor.size());
        win::work_area(p.x + 1, p.y + 1).map_or((p.x as f64, p.y as f64, s.width as f64, s.height as f64), |(x, y, w, h)| (x as f64, y as f64, w as f64, h as f64))
    }
    fn home_y(&self, area: (f64, f64, f64, f64), scale: f64) -> f64 {
        if text(&self.cfg, "edge") == "bottom" {
            area.1 + area.3 - H * scale
        } else {
            area.1
        }
    }
    fn place(&self) {
        let Some(v) = &self.main else { return };
        let monitor = v.window.available_monitors().nth(num(&self.cfg, "display") as usize).or_else(|| v.window.primary_monitor());
        let Some(m) = monitor else { return };
        let (area, k) = (self.work_area(&m), m.scale_factor());
        v.window.set_inner_size(LogicalSize::new(W, H));
        v.window.set_outer_position(PhysicalPosition::new(area.0 + (area.2 - W * k) / 2.0 + num(&self.cfg, "offsetX") * k, self.home_y(area, k) + num(&self.cfg, "offsetY") * k));
    }
    fn drag_move(&mut self, d: &Value) {
        let (Some(start), Some(v)) = (self.drag, &self.main) else { return };
        let k = v.window.scale_factor();
        let mut x = start.x as f64 + d["dx"].as_f64().unwrap_or(0.0) * k;
        let mut y = start.y as f64 + d["dy"].as_f64().unwrap_or(0.0) * k;
        let (mut sx, mut sy) = (false, false);
        if let Some(m) = v.window.current_monitor().filter(|_| flag(&self.cfg, "magnet")) {
            // magnetic: snaps to the main position (top, centre) of the screen
            let area = self.work_area(&m);
            let cx = area.0 + (area.2 - W * k) / 2.0;
            if (x - cx).abs() < 32.0 * k {
                x = cx;
                sx = true;
            }
            if (y - self.home_y(area, k)).abs() < 32.0 * k {
                y = self.home_y(area, k);
                sy = true;
            }
        }
        v.window.set_outer_position(PhysicalPosition::new(x, y));
        self.emit("snap", json!(sx && sy));
    }
    fn drag_end(&mut self) {
        if self.drag.take().is_none() {
            return;
        }
        let Some(v) = &self.main else { return };
        let (Ok(pos), Some(m)) = (v.window.outer_position(), v.window.current_monitor()) else { return };
        let (area, k) = (self.work_area(&m), m.scale_factor());
        let index = v.window.available_monitors().position(|x| x.position() == m.position()).unwrap_or(0);
        let x = ((pos.x as f64 - (area.0 + (area.2 - W * k) / 2.0)) / k).round();
        let dy = (pos.y as f64 - self.home_y(area, k)) / k;
        let y = if text(&self.cfg, "edge") == "bottom" { dy.min(0.0) } else { dy.max(0.0) }.round();
        self.set_cfg(&json!({ "display": index, "offsetX": x, "offsetY": y }));
        self.place();
    }

    /// Clicks go through the window everywhere except over what is visible
    fn hit_test(&mut self) {
        let Some(v) = &self.main else { return };
        let (Some((cx, cy)), Ok(origin)) = (win::cursor(), v.window.inner_position()) else { return };
        let k = v.window.scale_factor();
        let (x, y) = ((cx - origin.x as f64) / k, (cy - origin.y as f64) / k);
        // a little margin, so the page still notices that the mouse has left
        let over = self.rects.iter().any(|r| x >= r[0] - 14.0 && y >= r[1] - 14.0 && x <= r[2] + 14.0 && y <= r[3] + 14.0);
        let ignore = !over && !(win::mouse_down() && !self.ignoring);
        if ignore != self.ignoring {
            self.ignoring = ignore;
            let _ = v.window.set_ignore_cursor_events(ignore);
        }
    }

    /// Auto hide for browser, fullscreen or listed programs, unless the mouse is near
    fn update_hidden(&mut self) {
        let c = &self.cfg;
        let mut hide = json!(false);
        let apps: Vec<String> = list(c, "hideApps").iter().map(|a| a.to_lowercase().trim_end_matches(".exe").to_string()).collect();
        let (name, full) = (self.fg.0.as_str(), self.fg.1);
        let strong = flag(c, "hideAlways") || (flag(c, "hideFullscreen") && full && !NOT_GAMES.contains(&name) && !BROWSERS.contains(&name)) || apps.iter().any(|a| a == name);
        let browser = flag(c, "hideBrowser") && BROWSERS.contains(&name);
        if (strong || browser) && !self.island_open {
            let near = self.main.as_ref().and_then(|v| {
                let (cx, cy) = win::cursor()?;
                let (p, k) = (v.window.outer_position().ok()?, v.window.scale_factor());
                let (x, y) = ((cx - p.x as f64) / k, (cy - p.y as f64) / k);
                let zone = num(c, "hideZone");
                let near_y = if text(c, "edge") == "bottom" { y <= H && y > H - 52.0 - zone } else { y >= 0.0 && y < 52.0 + zone };
                Some(near_y && (x - W / 2.0).abs() < 235.0_f64.max(self.island_width / 2.0 + 60.0) + zone)
            }) == Some(true);
            let reveal = flag(c, "hideReveal") && near;
            hide = match (strong, text(c, "browserMode")) {
                (true, _) | (false, "hide") => json!(!reveal),
                (false, "dim") => json!("dim"),
                _ if near => json!(true),
                _ => json!("ghost"),
            };
        }
        if hide != self.hidden {
            self.hidden = hide.clone();
            self.emit("hidden", hide);
        }
    }

    // ---- microphone
    fn valid(&self, c: &Value) -> bool {
        let now = Local::now().timestamp_millis() as f64;
        c["since"].as_f64().is_some_and(|s| s > now - sysinfo::System::uptime().unwrap_or(0) as f64 * 1000.0 && s <= now + 5000.0)
    }
    fn send_mics(&self) {
        let ignore = list(&self.cfg, "micIgnore");
        let calls: Vec<&Value> = self.mics.iter().filter(|c| self.valid(c)).filter(|c| !ignore.iter().any(|m| !m.is_empty() && c["name"].as_str().is_some_and(|n| n.contains(&m.to_lowercase())))).collect();
        self.emit("mic", json!(calls));
    }
    fn mic_state(&self) -> Value {
        let now: Vec<&Value> = self.mics.iter().filter(|c| self.valid(c)).map(|c| &c["name"]).collect();
        json!({ "now": now, "apps": read_json(&self.path("micapps.json")).unwrap_or_else(|| json!({})) })
    }
    fn save_mics(&self, apps: &Value) {
        write_json(&self.path("micapps.json"), apps);
        if let Some(v) = &self.settings {
            v.emit("micapps", &self.mic_state());
        }
    }
    fn set_mics(&mut self, new: Vec<Value>) {
        let before: Vec<Value> = self.mics.iter().filter(|c| self.valid(c)).cloned().collect();
        self.mics = new;
        let mut apps = read_json(&self.path("micapps.json")).filter(Value::is_object).unwrap_or_else(|| json!({}));
        for c in before.iter().chain(self.mics.iter().filter(|c| self.valid(c))) {
            let Some(name) = c["name"].as_str() else { continue };
            let icon = c["icon"].as_str().filter(|s| !s.is_empty()).map(str::to_string).unwrap_or_else(|| apps[name]["icon"].as_str().unwrap_or("").to_string());
            apps[name] = json!({ "last": Local::now().timestamp_millis(), "icon": icon });
        }
        self.send_mics();
        self.save_mics(&apps);
    }

    // ---- what the helper reports
    fn helper_line(&mut self, o: Value) {
        if o["icon"].is_object() {
            let (key, data) = (o["icon"]["key"].as_str().unwrap_or("").to_string(), o["icon"]["data"].as_str().unwrap_or("").to_string());
            self.emit("icon", json!({ "appId": key, "data": data }));
            self.icons.insert(key, data);
        } else if o["fg"].is_object() {
            let name = o["fg"]["name"].as_str().unwrap_or("").to_string();
            if self.fg.0 == "lockapp" && name != "lockapp" && flag(&self.cfg, "unlockFx") {
                self.emit("fx", json!("unlock"));
            }
            self.fg = (name, o["fg"]["full"].as_bool() == Some(true));
            self.update_hidden();
        } else if !o["net"].is_null() {
            self.emit("net", o["net"].clone());
        } else if !o["mixer"].is_null() {
            self.emit("mixer", o["mixer"].clone());
        } else if let Some(cam) = o["cam"].as_array() {
            let cam: Vec<&Value> = cam.iter().filter(|c| self.valid(c)).collect();
            let loc: Vec<&Value> = o["loc"].as_array().into_iter().flatten().filter(|c| self.valid(c)).map(|c| &c["name"]).collect();
            self.emit("cam", json!(cam));
            self.emit("loc", json!(loc));
        } else if !o["clip"].is_null() {
            self.shot_at = Some(Instant::now() + Duration::from_millis(300));
        } else if let Some(mic) = o["mic"].as_array() {
            self.set_mics(mic.clone());
        } else if o["note"].is_null() {
            self.emit("state", o);
        }
    }

    fn quiet_now(&self) -> bool {
        let (h, a, b) = (f64::from(Local::now().hour()), num(&self.cfg, "quietFrom"), num(&self.cfg, "quietTo"));
        flag(&self.cfg, "quiet") && if a < b { h >= a && h < b } else { a > b && (h >= a || h < b) }
    }
    fn toast(&mut self, mut n: Value) {
        if !flag(&self.cfg, "notify") {
            return;
        }
        let id = n["appId"].as_str().unwrap_or("").to_string();
        let low = format!("{} {id}", n["app"].as_str().unwrap_or("")).to_lowercase();
        if low.replace([' ', '.', '-'], "").contains("dynamicisland") || list(&self.cfg, "muteApps").iter().any(|m| !m.is_empty() && low.contains(m.as_str())) {
            return;
        }
        n["silent"] = json!(flag(&self.cfg, "dnd") || self.quiet_now());
        n["icon"] = json!(self.icons.get(&id).cloned().unwrap_or_default());
        if n["icon"] == "" && !id.is_empty() {
            let cands: Vec<&str> = n["cands"].as_array().into_iter().flatten().filter_map(Value::as_str).collect();
            self.helper.send(&format!("icon {id} {} {}", if cands.is_empty() { "x".into() } else { cands.join(",") }, n["raw"].as_str().unwrap_or("")));
        }
        self.emit("notif", n);
    }

    // ---- things that run on a timer (one tick = 30 ms)
    fn tick(&mut self) {
        self.ticks += 1;
        let t = self.ticks;
        self.hit_test();
        if t % 7 == 0 {
            self.update_hidden();
        }
        if t % 27 == 0 {
            self.clipboard_history();
        }
        if self.shot_at.is_some_and(|at| Instant::now() >= at) {
            self.shot_at = None;
            self.grab_shot();
        }
        if t % 33 == 0 {
            self.send_sys();
        }
        if t % 50 == 0 {
            self.check_downloads();
        }
        if t % 167 == 0 {
            self.screen_time();
        }
        if t % 2000 == 0 {
            self.break_reminder();
        }
        if t % 4000 == 100 {
            self.stats.announce(flag(&self.cfg, "count"));
        }
    }

    fn send_sys(&mut self) {
        // closed: only measure when the capsule shows it
        if !self.island_open && text(&self.cfg, "idle") != "stats" && text(&self.cfg, "shape") != "bar" {
            return;
        }
        let Some(s) = self.system.as_mut() else { return };
        s.refresh_cpu_usage();
        s.refresh_memory();
        const GB: f64 = 1_073_741_824.0;
        let (total, used) = (s.total_memory() as f64, s.used_memory() as f64);
        let data = json!({
            "cpu": s.global_cpu_usage().round(), "perCore": s.cpus().iter().map(|c| c.usage().round()).collect::<Vec<_>>(),
            "ram": (used / total.max(1.0) * 100.0).round(), "ramUsed": used / GB, "ramTotal": total / GB, "up": sysinfo::System::uptime().unwrap_or(0), "cores": s.cpus().len()
        });
        self.emit("sys", data);
    }

    fn clipboard_history(&mut self) {
        if !flag(&self.cfg, "clipOn") {
            return;
        }
        let Some(t) = self.clipboard.as_mut().and_then(|c| c.get_text().ok()) else { return };
        if t.trim().is_empty() || self.clips.first() == Some(&t) || t.len() > 5000 {
            return;
        }
        self.clips.retain(|c| c != &t);
        self.clips.insert(0, t);
        self.clips.truncate(num(&self.cfg, "clipMax").max(1.0) as usize);
        self.emit("clips", json!(self.clips));
    }

    /// Screenshot preview: a new picture in the clipboard
    fn grab_shot(&mut self) {
        if !flag(&self.cfg, "shot") {
            return;
        }
        let Some(c) = self.clipboard.as_mut() else { return };
        // Office & co. put a picture on the clipboard next to the text
        if c.get_text().is_ok_and(|t| !t.is_empty()) {
            return;
        }
        let Ok(raw) = c.get_image() else { return };
        let Some(img) = image::RgbaImage::from_raw(raw.width as u32, raw.height as u32, raw.bytes.into_owned()).map(image::DynamicImage::ImageRgba8) else { return };
        let png = |i: &image::DynamicImage| {
            let mut out = std::io::Cursor::new(vec![]);
            i.write_to(&mut out, image::ImageFormat::Png).map(|_| out.into_inner()).unwrap_or_default()
        };
        self.shot = png(&img);
        let small = img.thumbnail(u32::MAX, 128);
        self.emit("shot", json!(format!("data:image/png;base64,{}", base64::engine::general_purpose::STANDARD.encode(png(&small)))));
    }
    fn save_shot(&self) -> String {
        if self.shot.is_empty() {
            return String::new();
        }
        let dir = user_dir("Pictures").join("Dynamic Island");
        let file = dir.join(format!("Screenshot {}.png", Local::now().format("%Y-%m-%d %H-%M-%S")));
        match std::fs::create_dir_all(&dir).and_then(|_| std::fs::write(&file, &self.shot)) {
            Ok(()) => file.display().to_string(),
            Err(_) => String::new(),
        }
    }

    fn check_downloads(&mut self) {
        let dir = std::env::var_os("DI_DL").map(PathBuf::from).unwrap_or_else(|| user_dir("Downloads"));
        let first = self.downloads_known.is_empty();
        self.downloads_known.insert(dir.clone()); // marks that the first look is done
        let mut growing = HashMap::new();
        let mut done = vec![];
        for e in std::fs::read_dir(&dir).into_iter().flatten().flatten() {
            let path = e.path();
            if self.downloads_known.contains(&path) {
                continue;
            }
            let name = e.file_name().to_string_lossy().to_lowercase();
            let partial = name.starts_with('~') || name.starts_with('.') || name == "desktop.ini" || [".crdownload", ".part", ".partial", ".tmp", ".download", ".opdownload"].iter().any(|x| name.ends_with(x));
            let Ok(m) = e.metadata() else { continue };
            if first {
                self.downloads_known.insert(path);
            } else if !partial && m.is_file() && m.len() > 0 {
                if self.downloads.get(&path) == Some(&m.len()) {
                    done.push(path.clone());
                    self.downloads_known.insert(path);
                } else {
                    growing.insert(path, m.len());
                }
            }
        }
        self.downloads = growing;
        for path in done {
            let recent = path.metadata().ok().and_then(|m| m.modified().ok()).and_then(|t| t.elapsed().ok()).is_some_and(|a| a < Duration::from_secs(60));
            if flag(&self.cfg, "dlNotify") && recent {
                let silent = flag(&self.cfg, "dnd") || self.quiet_now();
                let title = path.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default();
                self.emit("notif", json!({ "appId": "", "app": "Download", "title": title, "body": self.t("Download finished – click to show"), "path": path.display().to_string(), "silent": silent }));
            }
        }
    }

    /// Screen time: counts the foreground program every 5 s (stays on this PC)
    fn screen_time(&mut self) {
        let name = self.fg.0.clone();
        if name.is_empty() || ["lockapp", "logonui", "searchhost", "shellexperiencehost", "startmenuexperiencehost"].contains(&name.as_str()) || win::idle_seconds() > 180 {
            return;
        }
        let today = Local::now().format("%Y-%m-%d").to_string();
        let before = self.usage[&today][&name].as_u64().unwrap_or(0);
        self.usage[&today][&name] = json!(before + 5);
        let first_day = (Local::now() - chrono::Duration::days(6)).format("%Y-%m-%d").to_string();
        if let Some(days) = self.usage.as_object_mut() {
            days.retain(|d, _| *d >= first_day);
        }
        if self.ticks % (167 * 12) < 167 {
            write_json(&self.path("screentime.json"), &self.usage);
        }
    }
    fn screen_time_report(&self) -> Value {
        let today = Local::now().format("%Y-%m-%d").to_string();
        let week: u64 = self.usage.as_object().into_iter().flat_map(|d| d.values()).filter_map(Value::as_object).flat_map(|d| d.values()).filter_map(Value::as_u64).sum();
        json!({ "today": self.usage.get(&today).cloned().unwrap_or_else(|| json!({})), "week": week })
    }

    /// Minutes at the PC; 5 minutes without input count as a break
    fn break_reminder(&mut self) {
        let max: u64 = text(&self.cfg, "breakMin").parse().unwrap_or(0);
        self.sat = if max == 0 || win::idle_seconds() > 300 || self.fg.0 == "lockapp" { 0 } else { self.sat + 1 };
        if max > 0 && self.sat >= max {
            self.sat = 0;
            let body = self.t(&format!("You have been sitting for {max} minutes at the PC. Stand up for a moment!"));
            self.emit("notif", json!({ "appId": "", "app": self.t("Pause"), "title": self.t("Time for a break ☕"), "body": body, "own": true }));
        }
    }

    // ---- shortcuts, tray, windows
    fn register_hotkeys(&mut self) {
        let Some(m) = &self.keys else { return };
        for (key, _) in self.bound.drain(..) {
            let _ = m.unregister(key);
        }
        self.failed.clear();
        let off = list(&self.cfg, "hkOff");
        for name in HOTKEYS {
            let combo = text(&self.cfg, name);
            if combo.is_empty() || !flag(&self.cfg, "hkAll") || off.iter().any(|o| o == name) {
                continue;
            }
            match combo.replace("Plus", "Equal").parse::<HotKey>() {
                Ok(key) if m.register(key).is_ok() => self.bound.push((key, name)),
                _ => self.failed.push(name),
            }
        }
    }
    fn hotkey(&mut self, id: u32, target: &EventLoopWindowTarget<Ev>) {
        let Some(name) = self.bound.iter().find(|b| b.0.id() == id).map(|b| b.1) else { return };
        match name {
            "hotkey" => self.emit("toggle", Value::Null),
            "hkFind" => self.emit("find", Value::Null),
            "hkHide" => self.set_cfg(&json!({ "hideAlways": !flag(&self.cfg, "hideAlways") })),
            "hkSettings" => self.open_settings(target),
            "hkPlay" => self.helper.send("key 179"),
            "hkNext" => self.helper.send("key 176"),
            "hkMic" => self.helper.send("micmute"),
            _ => self.set_cfg(&json!({ "dnd": !flag(&self.cfg, "dnd") })),
        }
    }

    fn tray_menu(&mut self) {
        let Some(tray) = &self.tray else { return };
        let menu = Menu::new();
        let toggle = MenuItem::new(self.t("Show or hide the island"), true, None);
        let mute = CheckMenuItem::new(self.t("Mute message banners"), true, flag(&self.cfg, "dnd"), None);
        let reset = MenuItem::new(self.t("Reset position"), true, None);
        let settings = MenuItem::new(self.t("Settings"), true, None);
        let folder = MenuItem::new(self.t("Open log folder"), true, None);
        let quit = MenuItem::new(self.t("Quit"), true, None);
        let _ = menu.append_items(&[&toggle, &mute, &reset, &settings, &folder, &PredefinedMenuItem::separator(), &quit]);
        self.menu = [toggle.id(), mute.id(), reset.id(), settings.id(), folder.id(), quit.id()].iter().map(|i| i.0.clone()).collect();
        tray.set_menu(Some(Box::new(menu)));
    }

    fn open_settings(&mut self, target: &EventLoopWindowTarget<Ev>) {
        if let Some(v) = &self.settings {
            v.window.set_minimized(false);
            v.window.set_focus();
            return;
        }
        let window = WindowBuilder::new().with_title(self.t("Dynamic Island – Settings")).with_inner_size(LogicalSize::new(1060.0, 760.0)).with_min_inner_size(LogicalSize::new(860.0, 560.0)).build(target);
        if let Ok(w) = window {
            self.settings = build_view(w, Who::Settings, "settings.html", &self.proxy, &self.lang, &self.dir).ok();
        }
    }

    // ---- messages from the pages
    fn ipc(&mut self, who: Who, body: &str, target: &EventLoopWindowTarget<Ev>, flow: &mut ControlFlow) {
        let Ok(m) = serde_json::from_str::<Value>(body) else { return };
        let (Some(ch), d) = (m["ch"].as_str(), &m["data"]) else { return };
        // calls carry an id and expect an answer
        let (id, v) = (d["id"].as_u64(), &d["v"]);
        let s = d.as_str().unwrap_or("");
        let pids = |x: &Value| x.as_str().filter(|p| p.split(',').all(|n| !n.is_empty() && n.chars().all(|c| c.is_ascii_digit()))).map(str::to_string);
        match ch {
            "rects" => self.rects = serde_json::from_value(d.clone()).unwrap_or_default(),
            "beep" => win::beep(),
            "typing" => {
                if let Some(view) = &self.main {
                    let on = d.as_bool() == Some(true);
                    view.window.set_focusable(on);
                    if on {
                        view.window.set_focus();
                        let _ = view.web.focus();
                    }
                }
            }
            "media" => {
                if let Some(k) = [("prev", 177), ("play", 179), ("next", 176)].iter().find(|k| k.0 == s) {
                    self.helper.send(&format!("key {}", k.1));
                }
            }
            "volume" => {
                let v = d.as_f64().or_else(|| s.parse().ok()).unwrap_or(0.0);
                self.helper.send(&format!("vol {}", v.clamp(0.0, 100.0)));
            }
            "seek" => {
                let v = d.as_f64().or_else(|| s.parse().ok()).unwrap_or(0.0);
                self.helper.send(&format!("seek {}", v.max(0.0)));
            }
            "action" => self.action(s),
            "copy" => {
                if let Some(c) = self.clipboard.as_mut() {
                    let _ = c.set_text(s);
                }
            }
            "clearClips" => {
                self.clips.clear();
                if let Some(c) = self.clipboard.as_mut() {
                    let _ = c.clear();
                }
                self.emit("clips", json!([]));
            }
            "dragStart" => self.drag = self.main.as_ref().and_then(|v| v.window.outer_position().ok()),
            "dragMove" => self.drag_move(d),
            "dragEnd" => self.drag_end(),
            "openLog" => {
                let _ = quiet("explorer.exe").arg(&self.dir).spawn();
            }
            "openState" => {
                self.island_open = d.as_bool() == Some(true);
                self.helper.send(if self.island_open { "net 1" } else { "net 0" });
                self.update_hidden();
                self.send_sys();
            }
            "size" => self.island_width = d.as_f64().unwrap_or(0.0),
            "openSettings" => self.open_settings(target),
            "checkUpdate" => self.emit_all("update", json!({ "state": "dev" })),
            "openFile" if Path::new(s).exists() => {
                let _ = quiet("explorer.exe").arg(s).spawn();
            }
            "revealFile" if Path::new(s).exists() => {
                let _ = quiet("explorer.exe").arg(format!("/select,{s}")).spawn();
            }
            "mixer:on" => self.helper.send(if d.as_bool() == Some(true) { "mix 1" } else { "mix 0" }),
            "appVol" => {
                if let Some(p) = pids(&d["pids"]) {
                    let v = d["v"].as_f64().or_else(|| d["v"].as_str().and_then(|x| x.parse().ok())).unwrap_or(0.0);
                    self.helper.send(&format!("appvol {} {p}", v.round().clamp(0.0, 100.0)));
                }
            }
            "appMute" => {
                if let Some(p) = pids(&d["pids"]) {
                    self.helper.send(&format!("appmute {} {p}", u8::from(d["on"].as_bool() == Some(true))));
                }
            }
            "openNotif" => self.open_notification(d),
            "openUrl" => {
                if s.starts_with("https://") || s.starts_with("http://") {
                    open_address(s);
                }
            }
            "mic:app" => {
                let Some(name) = d["name"].as_str().filter(|n| !n.is_empty()) else { return };
                let mut apps = read_json(&self.path("micapps.json")).filter(Value::is_object).unwrap_or_else(|| json!({}));
                if d["add"].as_bool() == Some(true) {
                    if apps[name].is_null() {
                        apps[name] = json!({ "last": 0, "icon": "" });
                    }
                } else if let Some(o) = apps.as_object_mut() {
                    o.remove(name);
                }
                self.save_mics(&apps);
            }
            "hk:pause" => {
                if d.as_bool() == Some(true) {
                    if let Some(k) = &self.keys {
                        for (key, _) in self.bound.drain(..) {
                            let _ = k.unregister(key);
                        }
                    }
                } else {
                    self.register_hotkeys();
                }
            }
            "restart" => {
                if let Ok(exe) = std::env::current_exe() {
                    let _ = std::process::Command::new(exe).arg("--wait").spawn();
                }
                *flow = ControlFlow::Exit;
            }
            "quit" => *flow = ControlFlow::Exit,
            _ => {
                if let Some(id) = id {
                    self.call(who, id, ch, v);
                }
            }
        }
    }

    /// Calls with an answer; slow ones run on their own thread
    fn call(&mut self, who: Who, id: u64, ch: &str, v: &Value) {
        let proxy = self.proxy.clone();
        let later = move |work: Box<dyn FnOnce() -> Value + Send>| {
            std::thread::spawn(move || {
                let _ = proxy.send_event(Ev::Reply(who, id, work()));
            });
        };
        let value = match ch {
            "cfg:get" => Value::Object(self.cfg.clone()),
            "cfg:set" => {
                self.set_cfg(v);
                Value::Object(self.cfg.clone())
            }
            "cfg:reset" => {
                let mut all = Value::Object(cfg::defaults());
                all["welcomed"] = json!(flag(&self.cfg, "welcomed"));
                self.set_cfg(&all);
                Value::Object(self.cfg.clone())
            }
            "cfg:defaults" => Value::Object(cfg::defaults()),
            "cfg:export" => {
                let data = Value::Object(self.cfg.clone());
                return later(Box::new(move || match rfd::FileDialog::new().set_file_name("dynamic-island-settings.json").add_filter("JSON", &["json"]).save_file() {
                    Some(f) => json!(write_json(&f, &data)),
                    None => Value::Null,
                }));
            }
            "cfg:import" => {
                let proxy = self.proxy.clone();
                std::thread::spawn(move || {
                    let picked = rfd::FileDialog::new().add_filter("JSON", &["json"]).pick_file();
                    let data = picked.map(|f| f.metadata().ok().filter(|m| m.len() <= 100_000).and_then(|_| read_json(&f)).unwrap_or(json!(false)));
                    let _ = proxy.send_event(Ev::Import(id, data.unwrap_or(Value::Null)));
                });
                return;
            }
            "files:pick" => return later(Box::new(|| json!(rfd::FileDialog::new().pick_files().unwrap_or_default().iter().map(|p| p.display().to_string()).collect::<Vec<_>>()))),
            "files:icon" => json!(""),
            "screentime" => self.screen_time_report(),
            "lyrics" => {
                let q = v.clone();
                return later(Box::new(move || online::lyrics(&q)));
            }
            "cover" => {
                let q = v.clone();
                return later(Box::new(move || json!(online::cover(&q))));
            }
            "shot:save" => json!(self.save_shot()),
            "pick" => json!(win::pixel_at_cursor().unwrap_or_default()),
            "hk:status" => json!(self.failed),
            "mic:apps" => self.mic_state(),
            "displays" => {
                let all: Vec<String> = self.main.iter().flat_map(|m| m.window.available_monitors()).enumerate().map(|(i, d)| format!("{} {} ({}×{})", self.t("Display"), i + 1, d.size().width, d.size().height)).collect();
                json!(all)
            }
            "version" => json!(VERSION),
            "stats" => {
                let (s, count) = (self.stats.clone(), flag(&self.cfg, "count"));
                return later(Box::new(move || json!({ "online": s.online(count) })));
            }
            _ => Value::Null,
        };
        self.reply(who, id, value);
    }

    fn action(&mut self, a: &str) {
        let keys = [("mute", "key 173"), ("desktop", "combo 91+68"), ("taskview", "combo 91+9"), ("emoji", "combo 91+190"), ("micmute", "micmute"), ("screenoff", "screenoff")];
        let open = [("wifi", "ms-settings:network"), ("bluetooth", "ms-settings:bluetooth"), ("focus", "ms-settings:quiethours"), ("dark", "ms-settings:colors"), ("sound", "ms-settings:sound"), ("display", "ms-settings:display"), ("snip", "ms-screenclip:"), ("record", "ms-screenclip:?type=recording"), ("calc", "calculator:"), ("winsettings", "ms-settings:"), ("alarm", "ms-clock:"), ("camera", "microsoft.windows.camera:")];
        let run: [(&str, &str, &[&str]); 6] = [("lock", "rundll32.exe", &["user32.dll,LockWorkStation"]), ("tasks", "taskmgr.exe", &[]), ("files", "explorer.exe", &[]), ("notepad", "notepad.exe", &[]), ("shutdown", "shutdown.exe", &["/s", "/t", "60"]), ("abort", "shutdown.exe", &["/a"])];
        if let Some(k) = keys.iter().find(|k| k.0 == a) {
            self.helper.send(k.1);
        } else if a == "awake" {
            self.awake = !self.awake;
            win::awake(self.awake);
            self.emit("awake", json!(self.awake));
        } else if a == "downloads" {
            let _ = quiet("explorer.exe").arg(user_dir("Downloads")).spawn();
        } else if let Some(o) = open.iter().find(|o| o.0 == a) {
            open_address(o.1);
        } else if let Some(r) = run.iter().find(|r| r.0 == a) {
            let _ = quiet(r.1).args(r.2).spawn();
        }
    }

    /// A click on a message does what a click on the Windows notification does
    fn open_notification(&self, n: &Value) {
        let (raw, launch) = (n["raw"].as_str().unwrap_or(""), n["launch"].as_str().unwrap_or(""));
        let scheme = launch.split_once(':').map(|s| s.0.to_lowercase()).unwrap_or_default();
        let safe = scheme.len() > 1 && scheme.chars().all(|c| c.is_ascii_alphanumeric() || "+.-".contains(c)) && !["file", "search", "search-ms", "ms-msdt", "ms-officecmd"].contains(&scheme.as_str());
        if n["proto"].as_bool() == Some(true) && safe {
            open_address(launch);
        } else if !raw.is_empty() && raw.chars().all(|c| c.is_ascii_alphanumeric() || "+/=".contains(c)) {
            let l = base64::engine::general_purpose::STANDARD.encode(launch);
            self.helper.send(&format!("open {raw} {}", if l.is_empty() { "x" } else { &l }));
        }
    }
}

/// Opens an address with its program, without a command line in between
fn open_address(address: &str) {
    let _ = quiet("rundll32.exe").args(["url.dll,FileProtocolHandler", address]).spawn();
}

const PORT: &str = "127.0.0.1:47613";

fn main() {
    // two TLS back ends are compiled in, so one has to be chosen
    #[allow(deprecated)]
    let _ = rustls::crypto::ring::default_provider().install_default();
    // only one instance: a second start opens the settings of the first
    let mut listener = std::net::TcpListener::bind(PORT);
    if std::env::args().any(|a| a == "--wait") {
        for _ in 0..30 {
            if listener.is_ok() {
                break;
            }
            std::thread::sleep(Duration::from_millis(100));
            listener = std::net::TcpListener::bind(PORT);
        }
    }
    let Ok(listener) = listener else {
        let _ = std::net::TcpStream::connect(PORT);
        return;
    };

    let event_loop = EventLoopBuilder::<Ev>::with_user_event().build();
    let proxy = event_loop.create_proxy();
    let p = proxy.clone();
    std::thread::spawn(move || {
        for _ in listener.incoming().flatten() {
            let _ = p.send_event(Ev::OpenSettings);
        }
    });

    let dir = data_dir();
    let mut config = cfg::defaults();
    // first start: take over the settings of the Electron app
    let electron = std::env::var_os("APPDATA").map(PathBuf::from).and_then(|a| ["dynamic-island", "Dynamic Island"].iter().find_map(|n| read_json(&a.join(n).join("settings.json"))));
    if let Some(saved) = read_json(&dir.join("settings.json")).or(electron) {
        cfg::merge(&mut config, &saved);
    }
    let lang = Arc::new(Mutex::new(language(&config)));

    let p = proxy.clone();
    let helper = Helper::start(&dir, move |v| {
        let _ = p.send_event(Ev::Helper(v));
    });
    let p = proxy.clone();
    notify::watch(move |n| {
        let _ = p.send_event(Ev::Toast(n));
    });

    let mut app = App {
        stats: stats::Stats::start(&dir),
        usage: read_json(&dir.join("screentime.json")).filter(Value::is_object).unwrap_or_else(|| json!({})),
        cfg: config,
        dir,
        proxy: proxy.clone(),
        lang,
        main: None,
        settings: None,
        helper,
        tray: None,
        menu: vec![],
        keys: None,
        bound: vec![],
        failed: vec![],
        rects: vec![],
        ignoring: false,
        island_open: false,
        island_width: 0.0,
        hidden: json!(false),
        fg: (String::new(), false),
        drag: None,
        icons: HashMap::new(),
        mics: vec![],
        clipboard: arboard::Clipboard::new().ok(),
        clips: vec![],
        shot: vec![],
        shot_at: None,
        awake: false,
        downloads: HashMap::new(),
        downloads_known: HashSet::new(),
        system: sysinfo::System::new().ok(),
        sat: 0,
        ticks: 0,
    };

    // tests on the development machine: run a script in the page after a while
    let test = std::env::var("DI_EVAL").ok().and_then(|f| std::fs::read_to_string(f).ok());
    let mut test_at = test.as_ref().map(|_| Instant::now() + Duration::from_secs(4));

    let mut next_tick = Instant::now();
    event_loop.run(move |event, target, flow| {
        if *flow == ControlFlow::Exit {
            return;
        }
        *flow = ControlFlow::WaitUntil(next_tick);
        match event {
            Event::NewEvents(StartCause::Init) => {
                let builder = WindowBuilder::new().with_title("Dynamic Island").with_decorations(false).with_transparent(true).with_resizable(false).with_always_on_top(true).with_focused(false).with_inner_size(LogicalSize::new(W, H));
                #[cfg(windows)]
                let builder = {
                    use tao::platform::windows::WindowBuilderExtWindows;
                    builder.with_skip_taskbar(true).with_undecorated_shadow(false)
                };
                let window = builder.build(target).expect("window");
                window.set_focusable(false);
                app.main = Some(build_view(window, Who::Main, "index.html", &app.proxy, &app.lang, &app.dir).expect("web view (Microsoft Edge WebView2 Runtime needed)"));
                app.place();
                app.capture();
                app.keys = GlobalHotKeyManager::new().ok();
                app.register_hotkeys();
                let icon = image::load_from_memory(include_bytes!("../../icon.png")).ok().map(|i| i.thumbnail(64, 64).to_rgba8()).and_then(|i| tray_icon::Icon::from_rgba(i.to_vec(), i.width(), i.height()).ok());
                if let Some(icon) = icon {
                    app.tray = TrayIconBuilder::new().with_icon(icon).with_tooltip("Dynamic Island (Rust)").with_menu_on_left_click(false).build().ok();
                }
                app.tray_menu();
            }
            Event::NewEvents(_) if Instant::now() >= next_tick => {
                next_tick = Instant::now() + Duration::from_millis(30);
                *flow = ControlFlow::WaitUntil(next_tick);
                while let Ok(e) = GlobalHotKeyEvent::receiver().try_recv() {
                    if e.state == HotKeyState::Pressed {
                        app.hotkey(e.id, target);
                    }
                }
                while let Ok(e) = TrayIconEvent::receiver().try_recv() {
                    if let TrayIconEvent::Click { button: tray_icon::MouseButton::Left, button_state: tray_icon::MouseButtonState::Up, .. } = e {
                        app.open_settings(target);
                    }
                }
                while let Ok(e) = MenuEvent::receiver().try_recv() {
                    match app.menu.iter().position(|m| *m == e.id.0) {
                        Some(0) => app.emit("toggle", Value::Null),
                        Some(1) => app.set_cfg(&json!({ "dnd": !flag(&app.cfg, "dnd") })),
                        Some(2) => {
                            app.set_cfg(&json!({ "offsetX": 0, "offsetY": 0 }));
                            app.place();
                        }
                        Some(3) => app.open_settings(target),
                        Some(4) => {
                            let _ = quiet("explorer.exe").arg(&app.dir).spawn();
                        }
                        Some(5) => *flow = ControlFlow::Exit,
                        _ => {}
                    }
                }
                if test_at.is_some_and(|t| Instant::now() >= t) {
                    test_at = None;
                    if let (Some(v), Some(code)) = (&app.main, &test) {
                        v.js(code.clone());
                    }
                }
                app.tick();
            }
            Event::UserEvent(e) => match e {
                Ev::Ipc(who, body) => app.ipc(who, &body, target, flow),
                Ev::Helper(v) => app.helper_line(v),
                Ev::Toast(n) => app.toast(n),
                Ev::Reply(who, id, v) => app.reply(who, id, v),
                Ev::OpenSettings => app.open_settings(target),
                Ev::Import(id, data) => {
                    let known = data.as_object().is_some_and(|o| o.keys().any(|k| app.cfg.contains_key(k)));
                    if known {
                        app.set_cfg(&data);
                    }
                    app.reply(Who::Settings, id, if data.is_null() { Value::Null } else { json!(known) });
                }
            },
            Event::WindowEvent { window_id, event: WindowEvent::CloseRequested, .. } => {
                if app.settings.as_ref().is_some_and(|v| v.window.id() == window_id) {
                    app.settings = None;
                    app.register_hotkeys(); // in case it was closed while recording a shortcut
                }
            }
            Event::WindowEvent { event: WindowEvent::ScaleFactorChanged { .. }, .. } => app.place(),
            Event::LoopDestroyed => {
                if app.usage.as_object().is_some_and(|o| !o.is_empty()) {
                    write_json(&app.path("screentime.json"), &app.usage);
                }
                app.stats.announce(false);
                win::awake(false);
                std::thread::sleep(Duration::from_millis(150));
            }
            _ => {}
        }
    });
}
