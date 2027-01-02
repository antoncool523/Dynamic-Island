#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")] // no console window

mod data;

use base64::Engine;
use chrono::{Datelike, Local};
use data::{quiet, Config, Helper, Weather};
use eframe::egui::{self, Align2, Color32, CornerRadius, FontId, Pos2, Rect, RichText, Vec2};
use serde_json::Value;
use std::sync::mpsc::{channel, Receiver};
use std::time::{Duration, Instant};

const SMALL: Vec2 = Vec2::new(210.0, 36.0);
const OPEN: Vec2 = Vec2::new(480.0, 300.0);
const TABS: [&str; 5] = ["Start", "Musik", "Wetter", "Notizen", "Einstellungen"];

#[derive(Default)]
struct Media {
    title: String,
    artist: String,
    playing: bool,
    pos: f64,
    dur: f64,
    at: f64,
}

impl Media {
    fn position(&self) -> f64 {
        let since = if self.playing { (now_ms() - self.at) / 1000.0 } else { 0.0 };
        (self.pos + since).clamp(0.0, self.dur.max(0.0))
    }
}

fn now_ms() -> f64 {
    Local::now().timestamp_millis() as f64
}

fn clock(seconds: u64) -> String {
    format!("{}:{:02}", seconds / 60, seconds % 60)
}

struct Island {
    cfg: Config,
    saved: Config,
    helper: Helper,
    open: bool,
    tab: usize,
    window: (Vec2, bool),
    volume: f32,
    mic_muted: bool,
    device: String,
    media: Option<Media>,
    cover: Option<egui::TextureHandle>,
    calls: Vec<(String, f64)>,
    camera: bool,
    location: bool,
    fullscreen: bool,
    weather: Option<Weather>,
    weather_rx: Option<Receiver<Option<Weather>>>,
    weather_at: Option<Instant>,
    lyrics: Vec<(f64, String)>,
    lyrics_rx: Option<Receiver<Vec<(f64, String)>>>,
    timer: Option<Instant>,
    stopwatch: Option<Instant>,
    alarm: bool,
    system: Option<sysinfo::System>,
    system_at: Instant,
    cpu: f32,
    ram: f32,
}

impl Island {
    fn new(ctx: &egui::Context) -> Self {
        let cfg = Config::load();
        let wake = ctx.clone();
        Self {
            saved: cfg.clone(),
            cfg,
            helper: Helper::start(move || wake.request_repaint()),
            open: false,
            tab: 0,
            window: (Vec2::ZERO, false),
            volume: 0.0,
            mic_muted: false,
            device: String::new(),
            media: None,
            cover: None,
            calls: vec![],
            camera: false,
            location: false,
            fullscreen: false,
            weather: None,
            weather_rx: None,
            weather_at: None,
            lyrics: vec![],
            lyrics_rx: None,
            timer: None,
            stopwatch: None,
            alarm: false,
            system: sysinfo::System::new().ok(),
            system_at: Instant::now() - Duration::from_secs(5),
            cpu: 0.0,
            ram: 0.0,
        }
    }

    fn message(&mut self, ctx: &egui::Context, v: Value) {
        let used_since_boot = |c: &Value| c["since"].as_f64().is_some_and(|s| now_ms() - s < 12.0 * 3600e3);
        if let Some(list) = v["mic"].as_array() {
            let ignore: Vec<String> = self.cfg.mic_ignore.to_lowercase().split(',').map(|s| s.trim().into()).filter(|s: &String| !s.is_empty()).collect();
            self.calls = list
                .iter()
                .filter(|c| used_since_boot(c))
                .filter_map(|c| Some((c["name"].as_str()?.to_string(), c["since"].as_f64()?)))
                .filter(|(n, _)| !ignore.iter().any(|i| n.contains(i.as_str())))
                .collect();
        } else if let Some(list) = v["cam"].as_array() {
            self.camera = list.iter().any(used_since_boot);
            self.location = v["loc"].as_array().is_some_and(|l| l.iter().any(used_since_boot));
        } else if v["fg"].is_object() {
            let name = v["fg"]["name"].as_str().unwrap_or("");
            let normal = ["chrome", "msedge", "firefox", "opera", "brave", "vivaldi", "explorer", "dynamic-island"];
            self.fullscreen = v["fg"]["full"].as_bool() == Some(true) && !normal.contains(&name);
        } else if let Some(vol) = v["volume"].as_f64() {
            self.volume = vol as f32;
            self.mic_muted = v["micMuted"].as_bool() == Some(true);
            self.device = v["device"].as_str().unwrap_or("").into();
            self.set_media(ctx, &v["media"]);
        }
    }

    fn set_media(&mut self, ctx: &egui::Context, m: &Value) {
        let Some(title) = m["title"].as_str() else {
            self.media = None;
            return;
        };
        let artist = m["artist"].as_str().unwrap_or("");
        let new_song = self.media.as_ref().is_none_or(|o| o.title != title || o.artist != artist);
        let dur = m["dur"].as_f64().unwrap_or(0.0);
        if new_song {
            self.cover = None;
            self.lyrics.clear();
            if self.cfg.lyrics {
                let (tx, rx) = channel();
                self.lyrics_rx = Some(rx);
                let (t, a, wake) = (title.to_string(), artist.to_string(), ctx.clone());
                std::thread::spawn(move || {
                    let _ = tx.send(data::lyrics(&t, &a, dur));
                    wake.request_repaint();
                });
            }
        }
        if let Some(uri) = m["art"].as_str().filter(|s| !s.is_empty()) {
            let picture = uri
                .split_once(',')
                .and_then(|(_, b)| base64::engine::general_purpose::STANDARD.decode(b).ok())
                .and_then(|b| image::load_from_memory(&b).ok());
            if let Some(p) = picture {
                let p = p.thumbnail(192, 192).to_rgba8();
                let size = [p.width() as usize, p.height() as usize];
                self.cover = Some(ctx.load_texture("cover", egui::ColorImage::from_rgba_unmultiplied(size, &p), Default::default()));
            }
        }
        self.media = Some(Media {
            title: title.into(),
            artist: artist.into(),
            playing: m["playing"].as_bool() == Some(true),
            pos: m["pos"].as_f64().unwrap_or(0.0),
            dur,
            at: m["at"].as_f64().unwrap_or_else(now_ms),
        });
    }

    fn poll(&mut self, ctx: &egui::Context) {
        while let Ok(v) = self.helper.lines.try_recv() {
            self.message(ctx, v);
        }
        if let Some(l) = self.lyrics_rx.as_ref().and_then(|r| r.try_recv().ok()) {
            self.lyrics = l;
            self.lyrics_rx = None;
        }
        if let Some(w) = self.weather_rx.as_ref().and_then(|r| r.try_recv().ok()) {
            self.weather = w;
            self.weather_rx = None;
        }
        // weather every 15 minutes, sooner if it failed
        let wait = Duration::from_secs(if self.weather.is_some() { 900 } else { 60 });
        if self.weather_rx.is_none() && self.weather_at.is_none_or(|t| t.elapsed() > wait) {
            self.weather_at = Some(Instant::now());
            let (tx, rx) = channel();
            self.weather_rx = Some(rx);
            let (cfg, wake) = (self.cfg.clone(), ctx.clone());
            std::thread::spawn(move || {
                let _ = tx.send(data::weather(&cfg));
                wake.request_repaint();
            });
        }
        if self.system_at.elapsed() > Duration::from_secs(2) {
            self.system_at = Instant::now();
            if let Some(s) = self.system.as_mut() {
                s.refresh_cpu_usage();
                s.refresh_memory();
                self.cpu = s.global_cpu_usage();
                self.ram = s.used_memory() as f32 / s.total_memory().max(1) as f32 * 100.0;
            }
        }
        if self.timer.is_some_and(|end| Instant::now() >= end) {
            self.timer = None;
            self.alarm = true;
            if cfg!(windows) {
                let _ = quiet("powershell.exe").args(["-NoProfile", "-Command", "[console]::beep(880,700)"]).spawn();
            }
        }
    }

    fn time(&self, seconds: bool) -> String {
        let f = match (self.cfg.hour12, seconds) {
            (false, false) => "%H:%M",
            (false, true) => "%H:%M:%S",
            (true, false) => "%I:%M %p",
            (true, true) => "%I:%M:%S %p",
        };
        Local::now().format(f).to_string()
    }

    fn accent(&self) -> Color32 {
        let [r, g, b] = self.cfg.color;
        Color32::from_rgb(r, g, b)
    }

    /// Short text of the closed island: what matters most right now
    fn pill(&self) -> (String, String) {
        let left = self.time(self.cfg.seconds);
        let right = if self.alarm {
            "⏰ Fertig".into()
        } else if let Some(end) = self.timer {
            format!("⏱ {}", clock(end.saturating_duration_since(Instant::now()).as_secs() + 1))
        } else if let Some((_, since)) = self.calls.first().filter(|_| self.cfg.calls) {
            format!("🎤 {}", clock(((now_ms() - since) / 1000.0).max(0.0) as u64))
        } else if self.media.as_ref().is_some_and(|m| m.playing) {
            "♫".into()
        } else if let Some(w) = &self.weather {
            format!("{:.0}°", w.now)
        } else {
            String::new()
        };
        (left, right)
    }

    fn media_buttons(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            for (text, key) in [("⏮", 177), ("⏯", 179), ("⏭", 176)] {
                if ui.button(RichText::new(text).size(22.0)).clicked() {
                    self.helper.send(&format!("key {key}"));
                }
            }
        });
    }

    fn start_tab(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            ui.vertical(|ui| {
                ui.label(RichText::new(self.time(true)).size(38.0));
                let days = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
                let now = Local::now();
                ui.weak(format!("{}, {}", days[now.weekday().num_days_from_monday() as usize], now.format("%d.%m.%Y")));
            });
            ui.separator();
            ui.vertical(|ui| {
                ui.label(format!("CPU {:.0} %", self.cpu));
                ui.add(egui::ProgressBar::new(self.cpu / 100.0).desired_width(140.0).fill(self.accent()));
                ui.label(format!("RAM {:.0} %", self.ram));
                ui.add(egui::ProgressBar::new(self.ram / 100.0).desired_width(140.0).fill(self.accent()));
            });
        });
        ui.horizontal(|ui| {
            ui.label("🔊");
            ui.spacing_mut().slider_width = 300.0;
            if ui.add(egui::Slider::new(&mut self.volume, 0.0..=100.0).fixed_decimals(0).suffix(" %")).changed() {
                let v = self.volume.round();
                self.helper.send(&format!("vol {v}"));
            }
        });
        if !self.device.is_empty() {
            ui.weak(&self.device);
        }
        ui.horizontal_wrapped(|ui| {
            let mic = if self.mic_muted { "Mikro an" } else { "Mikro aus" };
            if ui.button(mic).clicked() {
                self.helper.send("micmute");
                self.mic_muted = !self.mic_muted;
            }
            if ui.button("Stumm").clicked() {
                self.helper.send("key 173");
            }
            for (label, target) in [("WLAN", "ms-settings:network"), ("Bluetooth", "ms-settings:bluetooth"), ("Screenshot", "ms-screenclip:"), ("Rechner", "calculator:"), ("Einstellungen", "ms-settings:")] {
                if ui.button(label).clicked() {
                    let _ = quiet("explorer.exe").arg(target).spawn();
                }
            }
            if ui.button("Sperren").clicked() {
                let _ = quiet("rundll32.exe").arg("user32.dll,LockWorkStation").spawn();
            }
        });
        ui.horizontal(|ui| {
            for m in self.cfg.timers.clone() {
                if ui.button(format!("{m} min")).clicked() {
                    self.timer = Some(Instant::now() + Duration::from_secs(u64::from(m) * 60));
                    self.alarm = false;
                }
            }
            if ui.button(if self.stopwatch.is_some() { "Stoppuhr aus" } else { "Stoppuhr" }).clicked() {
                self.stopwatch = if self.stopwatch.is_some() { None } else { Some(Instant::now()) };
            }
            if ui.button("■").clicked() {
                self.timer = None;
                self.alarm = false;
            }
        });
        if let Some(end) = self.timer {
            ui.label(format!("Timer: {}", clock(end.saturating_duration_since(Instant::now()).as_secs() + 1)));
        }
        if let Some(s) = self.stopwatch {
            ui.label(format!("Stoppuhr: {}", clock(s.elapsed().as_secs())));
        }
        let mut sensors = vec![];
        sensors.extend(self.calls.iter().map(|c| format!("🎤 {}", c.0)));
        if self.camera {
            sensors.push("● Kamera an".into());
        }
        if self.location {
            sensors.push("● Standort wird genutzt".into());
        }
        if !sensors.is_empty() {
            ui.colored_label(Color32::from_rgb(52, 199, 89), sensors.join("   "));
        }
    }

    fn music_tab(&mut self, ui: &mut egui::Ui) {
        let Some(m) = &self.media else {
            ui.label("Keine Wiedergabe");
            return;
        };
        let (title, artist, pos, dur) = (m.title.clone(), m.artist.clone(), m.position(), m.dur);
        ui.horizontal(|ui| {
            if let Some(c) = &self.cover {
                ui.add(egui::Image::new(c).fit_to_exact_size(Vec2::splat(90.0)).corner_radius(12));
            }
            ui.vertical(|ui| {
                ui.add(egui::Label::new(RichText::new(title).size(18.0).strong()).truncate());
                ui.add(egui::Label::new(artist).truncate());
                self.media_buttons(ui);
            });
        });
        if dur > 0.0 {
            let mut p = pos;
            ui.spacing_mut().slider_width = 360.0;
            ui.horizontal(|ui| {
                ui.label(clock(pos as u64));
                if ui.add(egui::Slider::new(&mut p, 0.0..=dur).show_value(false)).drag_stopped() {
                    self.helper.send(&format!("seek {p:.1}"));
                }
                ui.label(clock(dur as u64));
            });
        }
        let now = self.lyrics.iter().rposition(|l| l.0 <= pos + 0.2);
        if let Some(i) = now {
            ui.vertical_centered(|ui| {
                ui.label(RichText::new(&self.lyrics[i].1).size(17.0).color(self.accent()));
                if let Some(next) = self.lyrics.get(i + 1) {
                    ui.weak(&next.1);
                }
            });
        }
    }

    fn weather_tab(&mut self, ui: &mut egui::Ui) {
        match &self.weather {
            Some(w) => {
                ui.vertical_centered(|ui| {
                    ui.label(RichText::new(&w.city).size(18.0));
                    ui.label(RichText::new(format!("{:.0}°", w.now)).size(64.0));
                    ui.label(data::sky(w.code));
                    ui.weak(format!("H: {:.0}°   T: {:.0}°", w.high, w.low));
                    ui.weak(format!("Gefühlt {:.0}°   Wind {:.0} km/h", w.feels, w.wind));
                });
            }
            None => {
                ui.label("Wetter wird geladen …");
            }
        }
    }

    fn settings_tab(&mut self, ui: &mut egui::Ui) {
        let c = &mut self.cfg;
        ui.checkbox(&mut c.seconds, "Sekunden in der kleinen Insel");
        ui.checkbox(&mut c.hour12, "12-Stunden-Uhr");
        ui.checkbox(&mut c.fahrenheit, "Fahrenheit");
        ui.checkbox(&mut c.lyrics, "Liedtext anzeigen (Titel geht an lrclib.net)");
        ui.checkbox(&mut c.calls, "Anruf anzeigen, wenn eine App das Mikrofon nutzt");
        ui.checkbox(&mut c.hide_fullscreen, "Bei Vollbild-Spielen verstecken");
        ui.checkbox(&mut c.auto_place, "Ort automatisch finden (IP geht an geojs.io)");
        ui.horizontal(|ui| {
            ui.label("Ort");
            ui.text_edit_singleline(&mut c.place);
        });
        ui.label("Kein Anruf (mit Komma getrennt)");
        ui.add(egui::TextEdit::singleline(&mut c.mic_ignore).desired_width(f32::INFINITY));
        ui.horizontal(|ui| {
            ui.label("Farbe");
            ui.color_edit_button_srgb(&mut c.color);
            ui.label("Deckkraft");
            ui.add(egui::Slider::new(&mut c.opacity, 40..=100).suffix(" %"));
        });
        ui.horizontal(|ui| {
            let key = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
            if ui.button("Mit Windows starten").clicked() {
                if let Ok(exe) = std::env::current_exe() {
                    let _ = quiet("reg.exe").args(["add", key, "/v", "DynamicIslandRust", "/f", "/d"]).arg(format!("\"{}\"", exe.display())).spawn();
                }
            }
            if ui.button("Autostart aus").clicked() {
                let _ = quiet("reg.exe").args(["delete", key, "/v", "DynamicIslandRust", "/f"]).spawn();
            }
            if ui.button("Beenden").clicked() {
                ui.ctx().send_viewport_cmd(egui::ViewportCommand::Close);
            }
        });
    }
}

impl eframe::App for Island {
    fn clear_color(&self, _: &egui::Visuals) -> [f32; 4] {
        [0.0; 4]
    }

    fn ui(&mut self, ui: &mut egui::Ui, _: &mut eframe::Frame) {
        let ctx = ui.ctx().clone();
        self.poll(&ctx);

        // grows and shrinks smoothly
        let t = ctx.animate_bool_with_time(egui::Id::unique("open"), self.open, 0.22);
        let size = SMALL + (OPEN - SMALL) * egui::emath::easing::cubic_out(t);
        // the window is only as big as the island, so it never blocks clicks around it
        let window = (size + Vec2::splat(4.0)).ceil();
        let hidden = self.fullscreen && self.cfg.hide_fullscreen && !self.open;
        if let Some(screen) = ctx.input(|i| i.viewport().monitor_size).filter(|_| (window, hidden) != self.window) {
            let y = if hidden { -1000.0 } else { 6.0 };
            ctx.send_viewport_cmd(egui::ViewportCommand::InnerSize(window));
            ctx.send_viewport_cmd(egui::ViewportCommand::OuterPosition(Pos2::new((screen.x - window.x) / 2.0, y)));
            self.window = (window, hidden);
        }

        let top = Pos2::new(ui.max_rect().center().x, ui.max_rect().top() + 2.0);
        let rect = Rect::from_min_size(top - Vec2::new(size.x / 2.0, 0.0), size);
        let radius = (size.y / 2.0).min(32.0) as u8;
        let alpha = (f32::from(self.cfg.opacity) * 2.55) as u8;
        ui.painter().rect_filled(rect, CornerRadius::same(radius), Color32::from_black_alpha(alpha));

        // stays open while a text field or colour picker is in use
        let pointer = ctx.input(|i| i.pointer.hover_pos());
        let busy = ctx.egui_wants_keyboard_input() || ctx.any_popup_open();
        self.open = pointer.is_some_and(|p| rect.contains(p)) || (self.open && busy);

        if t < 0.5 {
            let (left, right) = self.pill();
            let font = FontId::proportional(15.0);
            if right.is_empty() {
                ui.painter().text(rect.center(), Align2::CENTER_CENTER, left, font, Color32::WHITE);
            } else {
                ui.painter().text(rect.left_center() + Vec2::new(18.0, 0.0), Align2::LEFT_CENTER, left, font.clone(), Color32::WHITE);
                ui.painter().text(rect.right_center() - Vec2::new(18.0, 0.0), Align2::RIGHT_CENTER, right, font, self.accent());
            }
        } else if t > 0.95 {
            ui.scope_builder(egui::UiBuilder::new().max_rect(rect.shrink2(Vec2::new(18.0, 12.0))), |ui| {
                ui.visuals_mut().selection.bg_fill = self.accent();
                ui.horizontal(|ui| {
                    for (i, name) in TABS.iter().enumerate() {
                        ui.selectable_value(&mut self.tab, i, *name);
                    }
                });
                ui.separator();
                egui::ScrollArea::vertical().auto_shrink(false).show(ui, |ui| match self.tab {
                    0 => self.start_tab(ui),
                    1 => self.music_tab(ui),
                    2 => self.weather_tab(ui),
                    3 => {
                        ui.add(egui::TextEdit::multiline(&mut self.cfg.notes).desired_width(f32::INFINITY).desired_rows(11).hint_text("Notiz …"));
                    }
                    _ => self.settings_tab(ui),
                });
            });
        }

        // saved once the mouse button is released, not on every step of a slider
        if self.cfg != self.saved && !ctx.input(|i| i.pointer.any_down()) {
            if (&self.cfg.place, self.cfg.auto_place, self.cfg.fahrenheit) != (&self.saved.place, self.saved.auto_place, self.saved.fahrenheit) && !ctx.egui_wants_keyboard_input() {
                self.weather = None;
                self.weather_at = None;
            }
            self.cfg.save();
            if !ctx.egui_wants_keyboard_input() {
                self.saved = self.cfg.clone();
            }
        }
        ctx.request_repaint_after(Duration::from_millis(250));
    }
}

fn main() -> eframe::Result {
    let viewport = egui::ViewportBuilder::default()
        .with_inner_size(SMALL + Vec2::splat(4.0))
        .with_decorations(false)
        .with_transparent(true)
        .with_resizable(false)
        .with_taskbar(false)
        .with_always_on_top();
    let options = eframe::NativeOptions { viewport, ..Default::default() };
    eframe::run_native("Dynamic Island (Rust)", options, Box::new(|cc| {
        cc.egui_ctx.set_visuals(egui::Visuals::dark());
        Ok(Box::new(Island::new(&cc.egui_ctx)))
    }))
}

#[cfg(test)]
mod tests {
    #[test]
    fn lyrics_lines_get_their_time() {
        let l = super::data::parse_lrc("[00:01.50] Testzeile eins\n[ar: x]\n[01:02.00] Testzeile zwei");
        assert_eq!(l, vec![(1.5, "Testzeile eins".to_string()), (62.0, "Testzeile zwei".to_string())]);
    }
}
