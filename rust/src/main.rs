#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")] // no console window

mod data;
mod look;
mod notify;

use base64::Engine;
use chrono::{Datelike, Local};
use data::{quiet, Config, Helper, Weather};
use eframe::egui::{self, Align2, Color32, CornerRadius, Pos2, Rect, RichText, Sense, Vec2};
use look::*;
use serde_json::Value;
use std::sync::mpsc::{channel, Receiver};
use std::time::{Duration, Instant};

const OPEN: Vec2 = Vec2::new(712.0, 360.0);
const BUBBLE: f32 = 126.0;
const TABS: [(&str, &str); 5] = [("Start", HOME), ("Musik", NOTE), ("Wetter", CLOUD), ("Notizen", APPS), ("Nachrichten", BELL)];
const SETTINGS: usize = 5;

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
    icons: Icons,
    toasts: Receiver<notify::Toast>,
    messages: Vec<notify::Toast>, // newest first
    banner: Option<Instant>,      // until when the newest message is shown
}

impl Island {
    fn new(ctx: &egui::Context) -> Self {
        let cfg = Config::load();
        let wake = ctx.clone();
        let wake_toast = ctx.clone();
        Self {
            toasts: notify::watch(move || wake_toast.request_repaint()),
            messages: vec![],
            banner: None,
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
            icons: Icons::default(),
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
        while let Ok(t) = self.toasts.try_recv() {
            if self.cfg.notify {
                self.messages.insert(0, t);
                self.messages.truncate(30);
                self.banner = Some(Instant::now() + Duration::from_secs(6));
            }
        }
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

    fn media_buttons(&mut self, ui: &mut egui::Ui) {
        ui.horizontal(|ui| {
            for (text, key) in [("⏮", 177), ("⏯", 179), ("⏭", 176)] {
                if ui.button(RichText::new(text).size(22.0)).clicked() {
                    self.helper.send(&format!("key {key}"));
                }
            }
        });
    }

    /// Closed island: time, and on the right what matters most
    fn pill(&mut self, p: &egui::Painter, r: Rect) {
        let time = self.time(self.cfg.seconds);
        let y = r.center().y;
        let right = r.right() - 20.0;
        let playing = self.media.as_ref().is_some_and(|m| m.playing);
        if playing && self.timer.is_none() && !self.alarm {
            if let Some(c) = &self.cover {
                let pic = Rect::from_center_size(Pos2::new(r.left() + 24.0, y), Vec2::splat(24.0));
                let uv = Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0));
                p.add(egui::epaint::RectShape::filled(pic, CornerRadius::same(6), WHITE).with_texture(c.id(), uv));
            }
            p.text(r.center(), Align2::CENTER_CENTER, time, bold(15.0), WHITE);
            let t = p.ctx().input(|i| i.time) as f32;
            for i in 0..5 {
                let h = 5.0 + 12.0 * (t * (5.0 + i as f32) + i as f32 * 1.7).sin().abs();
                let bar = Rect::from_center_size(Pos2::new(right - 20.0 + i as f32 * 5.0, y), Vec2::new(3.0, h));
                p.rect_filled(bar, CornerRadius::same(2), GREEN);
            }
            p.ctx().request_repaint_after(Duration::from_millis(50));
            return;
        }
        p.text(Pos2::new(r.left() + 20.0, y), Align2::LEFT_CENTER, time, bold(15.0), WHITE);
        if self.alarm {
            p.text(Pos2::new(right, y), Align2::RIGHT_CENTER, "Fertig", bold(15.0), ORANGE);
        } else if let Some(end) = self.timer {
            p.text(Pos2::new(right, y), Align2::RIGHT_CENTER, clock(end.saturating_duration_since(Instant::now()).as_secs() + 1), bold(15.0), ORANGE);
        } else if let Some(w) = self.weather.clone() {
            let temp = text(p, Pos2::new(right, y), Align2::RIGHT_CENTER, &format!("{:.0}°", w.now), bold(15.0), WHITE, 60.0);
            self.icons.weather(p, w.code, Pos2::new(temp.left() - 14.0, y), 20.0);
        }
    }

    /// The second island next to it while an app uses the microphone
    fn bubble(&mut self, p: &egui::Painter, r: Rect, since: f64, name: &str) {
        p.rect_filled(r, CornerRadius::same(18), Color32::BLACK);
        let y = r.center().y;
        let first: String = name.chars().take(1).collect::<String>().to_uppercase();
        p.circle_filled(Pos2::new(r.left() + 20.0, y), 12.0, white(35));
        p.text(Pos2::new(r.left() + 20.0, y), Align2::CENTER_CENTER, first, bold(13.0), WHITE);
        p.text(r.center() - Vec2::new(2.0, 0.0), Align2::CENTER_CENTER, clock(((now_ms() - since) / 1000.0).max(0.0) as u64), bold(14.0), GREEN);
        let mic = Pos2::new(r.right() - 20.0, y);
        p.circle_filled(mic, 14.0, ORANGE.gamma_multiply(0.22));
        self.icons.line(p, MIC, mic, 17.0, ORANGE);
    }

    /// A new message: the island grows and shows who wrote what
    fn show_banner(&mut self, ui: &mut egui::Ui, r: Rect) {
        let Some(m) = self.messages.first() else { return };
        let (app, title, body, command) = (m.app.clone(), m.title.clone(), m.body.clone(), m.open.clone());
        let p = ui.painter().clone();
        let c = Pos2::new(r.left() + 40.0, r.center().y);
        p.circle_filled(c, 23.0, self.accent().gamma_multiply(0.35));
        p.text(c, Align2::CENTER_CENTER, app.chars().take(1).collect::<String>(), bold(19.0), WHITE);
        let x = r.left() + 78.0;
        let max = r.right() - x - 22.0;
        text(&p, Pos2::new(x, r.top() + 20.0), Align2::LEFT_CENTER, &app, font(11.5), DIM, max);
        text(&p, Pos2::new(x, r.top() + 39.0), Align2::LEFT_CENTER, &title, bold(14.0), WHITE, max);
        text(&p, Pos2::new(x, r.top() + 58.0), Align2::LEFT_CENTER, &body, font(13.0), DIM, max);
        if button(ui, r, "banner").0 {
            self.helper.send(&command);
            self.banner = None;
        }
    }

    fn messages_tab(&mut self, ui: &mut egui::Ui) {
        if self.messages.is_empty() {
            ui.label("Keine neuen Nachrichten");
            return;
        }
        if ui.button("Alle löschen").clicked() {
            self.messages.clear();
        }
        let mut open = None;
        for m in &self.messages {
            let row = egui::Frame::new().fill(white(13)).corner_radius(14).inner_margin(10).show(ui, |ui| {
                ui.set_width(ui.available_width());
                ui.weak(&m.app);
                ui.add(egui::Label::new(RichText::new(&m.title).strong()).truncate().selectable(false));
                ui.add(egui::Label::new(&m.body).truncate().selectable(false));
            });
            if row.response.interact(Sense::click()).clicked() {
                open = Some(m.open.clone());
            }
        }
        if let Some(command) = open {
            self.helper.send(&command);
        }
    }

    fn header(&mut self, ui: &mut egui::Ui, o: Pos2) {
        let p = ui.painter().clone();
        let at = |x: f32, y: f32| o + Vec2::new(x, y);
        p.text(at(30.0, 32.0), Align2::LEFT_CENTER, self.time(false), bold(15.0), WHITE);
        p.rect_filled(Rect::from_min_max(at(216.0, 12.0), at(496.0, 52.0)), CornerRadius::same(20), white(14));
        let mut x = 219.0;
        for (i, (name, icon)) in TABS.iter().enumerate() {
            let on = self.tab == i;
            let width = match (on, i) {
                (false, _) => 48.0,
                (true, 0) => 80.0,
                (true, _) => 48.0,
            };
            let r = Rect::from_min_size(at(x, 15.0), Vec2::new(width, 34.0));
            let (clicked, hover) = button(ui, r, ("tab", i));
            if clicked {
                self.tab = i;
            }
            if on {
                p.rect_filled(r, CornerRadius::same(17), white(45));
            }
            let color = if on || hover { WHITE } else { DIM };
            if on && i == 0 {
                self.icons.line(&p, icon, r.left_center() + Vec2::new(21.0, 0.0), 17.0, color);
                p.text(r.left_center() + Vec2::new(36.0, 0.0), Align2::LEFT_CENTER, name, bold(14.0), color);
            } else {
                self.icons.line(&p, icon, r.center(), 17.0, color);
            }
            x += width;
        }
        let c = at(678.0, 32.0);
        let (clicked, _) = button(ui, Rect::from_center_size(c, Vec2::splat(32.0)), "gear");
        if clicked {
            self.tab = SETTINGS;
        }
        p.circle_filled(c, 16.0, white(if self.tab == SETTINGS { 45 } else { 15 }));
        self.icons.line(&p, GEAR, c, 17.0, WHITE);
    }

    fn open_target(&mut self, target: &str) {
        let _ = match target {
            "lock" => quiet("rundll32.exe").arg("user32.dll,LockWorkStation").spawn(),
            "taskmgr.exe" | "explorer.exe" => quiet(target).spawn(),
            _ => quiet("explorer.exe").arg(target).spawn(),
        };
    }

    fn start_tab(&mut self, ui: &mut egui::Ui, o: Pos2) {
        let p = ui.painter().clone();
        let area = |x: f32, y: f32, x2: f32, y2: f32| Rect::from_min_max(o + Vec2::new(x, y), o + Vec2::new(x2, y2));

        // date and time
        let r = area(16.0, 63.0, 166.0, 214.0);
        card(&p, r);
        let now = Local::now();
        let days = ["MONTAG", "DIENSTAG", "MITTWOCH", "DONNERSTAG", "FREITAG", "SAMSTAG", "SONNTAG"];
        let months = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
        p.text(r.min + Vec2::new(14.0, 16.0), Align2::LEFT_CENTER, days[now.weekday().num_days_from_monday() as usize], bold(13.0), RED);
        p.text(r.min + Vec2::new(14.0, 34.0), Align2::LEFT_CENTER, format!("{}. {}", now.day(), months[now.month0() as usize]), bold(13.0), WHITE);
        p.text(r.min + Vec2::new(14.0, 91.0), Align2::LEFT_CENTER, self.time(false), font(if self.cfg.hour12 { 32.0 } else { 44.0 }), WHITE);
        if let Some(w) = self.weather.clone() {
            self.icons.weather(&p, w.code, r.left_bottom() + Vec2::new(23.0, -18.0), 20.0);
            text(&p, r.left_bottom() + Vec2::new(37.0, -18.0), Align2::LEFT_CENTER, &format!("{:.0}° · {}", w.now, w.city), bold(12.0), WHITE, 105.0);
        }

        // music
        let r = area(176.0, 63.0, 428.0, 214.0);
        card(&p, r);
        let pic = Rect::from_min_size(r.min + Vec2::new(14.0, 9.0), Vec2::splat(58.0));
        match &self.cover {
            Some(c) => egui::Image::new(c).corner_radius(12).paint_at(ui, pic),
            None => {
                p.rect_filled(pic, CornerRadius::same(12), white(25));
                self.icons.line(&p, NOTE, pic.center(), 28.0, DIM);
            }
        }
        let (title, artist, pos, dur, playing) = self.media.as_ref().map_or(("Keine Wiedergabe".into(), String::new(), 0.0, 0.0, false), |m| (m.title.clone(), m.artist.clone(), m.position(), m.dur, m.playing));
        let x = pic.right() + 11.0;
        let ty = if artist.is_empty() { 32.0 } else { 24.0 };
        text(&p, Pos2::new(x, r.top() + ty), Align2::LEFT_CENTER, &title, bold(14.0), WHITE, r.right() - x - 12.0);
        text(&p, Pos2::new(x, r.top() + ty + 19.0), Align2::LEFT_CENTER, &artist, font(12.5), DIM, r.right() - x - 12.0);
        let bar = area(190.0, 139.0, 414.0, 143.0);
        p.rect_filled(bar, CornerRadius::same(2), white(50));
        if dur > 0.0 {
            let mut done = bar;
            done.set_width(bar.width() * (pos / dur) as f32);
            p.rect_filled(done, CornerRadius::same(2), WHITE);
            let seek = ui.interact(bar.expand(7.0), ui.scope_id().with("seek"), Sense::click());
            if let Some(at) = seek.interact_pointer_pos().filter(|_| seek.clicked()) {
                let to = f64::from((at.x - bar.left()) / bar.width()).clamp(0.0, 1.0) * dur;
                self.helper.send(&format!("seek {to:.1}"));
            }
        }
        let play = if playing { "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" } else { "M7 4l13 8-13 8z" };
        for (i, (path, key, x)) in [("M12 6v12l-9-6zM21 6v12l-9-6z", 177, 243.0), (play, 179, 304.0), ("M3 6l9 6-9 6zM12 6l9 6-9 6z", 176, 363.0)].iter().enumerate() {
            let c = o + Vec2::new(*x, 175.0);
            let (clicked, hover) = button(ui, Rect::from_center_size(c, Vec2::splat(40.0)), ("media", i));
            if clicked {
                self.helper.send(&format!("key {key}"));
            }
            self.icons.solid(&p, path, c, if hover { 28.0 } else { 25.0 }, WHITE);
        }

        // quick toggles
        for (i, (icon, target)) in TILES.iter().enumerate() {
            let c = o + Vec2::new(460.0 + 52.0 * (i % 4) as f32, 84.0 + 54.0 * (i / 4) as f32);
            let (clicked, hover) = button(ui, Rect::from_center_size(c, Vec2::splat(44.0)), ("tile", i));
            if clicked {
                self.open_target(target);
            }
            p.circle_filled(c, if hover { 23.5 } else { 22.0 }, white(if hover { 35 } else { 20 }));
            self.icons.line(&p, icon, c, 19.0, WHITE);
        }

        // volume: a tall slider
        let r = area(648.0, 63.0, 694.0, 214.0);
        let drag = ui.interact(r, ui.scope_id().with("volume"), Sense::click_and_drag());
        if let Some(at) = drag.interact_pointer_pos() {
            let v = ((r.bottom() - at.y) / r.height() * 100.0).clamp(0.0, 100.0).round();
            if v != self.volume {
                self.volume = v;
                self.helper.send(&format!("vol {v}"));
            }
        }
        p.rect_filled(r, CornerRadius::same(22), white(22));
        let level = r.bottom() - r.height() * self.volume / 100.0;
        p.with_clip_rect(Rect::from_min_max(Pos2::new(r.left(), level), r.max)).rect_filled(r, CornerRadius::same(22), WHITE);
        let top = if level < r.top() + 20.0 { Color32::from_gray(60) } else { WHITE };
        p.text(r.center_top() + Vec2::new(0.0, 18.0), Align2::CENTER_CENTER, format!("{:.0}%", self.volume), bold(11.0), top);
        let low = if self.volume > 20.0 { Color32::from_gray(90) } else { WHITE };
        self.icons.line(&p, SPEAKER, r.center_bottom() - Vec2::new(0.0, 22.0), 18.0, low);

        // up next: running stopwatch and the first lines of the notes
        let r = area(16.0, 223.0, 278.0, 344.0);
        card(&p, r);
        p.text(r.min + Vec2::new(14.0, 18.0), Align2::LEFT_CENTER, "Als Nächstes", bold(13.0), BLUE);
        let mut lines: Vec<String> = vec![];
        if let Some(s) = self.stopwatch {
            lines.push(format!("Stoppuhr {}", clock(s.elapsed().as_secs())));
        }
        lines.extend(self.cfg.notes.lines().filter(|l| !l.trim().is_empty()).take(3).map(String::from));
        if lines.is_empty() {
            lines.push("Notiz anlegen".into());
        }
        for (i, l) in lines.iter().take(3).enumerate() {
            let y = r.top() + 44.0 + 25.0 * i as f32;
            p.circle_filled(Pos2::new(r.left() + 19.0, y), 4.5, [ORANGE, GREEN, BLUE][i]);
            text(&p, Pos2::new(r.left() + 32.0, y), Align2::LEFT_CENTER, l, font(13.5), WHITE, r.width() - 44.0);
        }
        if button(ui, r, "next").0 {
            self.tab = 3;
        }

        // processor and memory
        let r = area(288.0, 223.0, 448.0, 344.0);
        card(&p, r);
        for (x, value, name, color) in [(44.0, self.cpu, "CPU", BLUE), (116.0, self.ram, "RAM", GREEN)] {
            let c = r.min + Vec2::new(x, 52.0);
            ring(&p, c, 27.0, value, color);
            p.text(c + Vec2::new(0.0, 46.0), Align2::CENTER_CENTER, name, bold(11.0), DIM);
        }

        // timers
        let r = area(458.0, 223.0, 694.0, 344.0);
        card(&p, r);
        p.text(r.min + Vec2::new(12.0, 19.0), Align2::LEFT_CENTER, "Timer", bold(13.0), ORANGE);
        for (i, minutes) in self.cfg.timers.clone().iter().take(4).enumerate() {
            let c = r.min + Vec2::new(36.0 + 54.5 * i as f32, 55.0);
            let (clicked, hover) = button(ui, Rect::from_center_size(c, Vec2::new(48.0, 38.0)), ("timer", i));
            if clicked {
                self.timer = Some(Instant::now() + Duration::from_secs(u64::from(*minutes) * 60));
                self.alarm = false;
            }
            p.rect_filled(Rect::from_center_size(c, Vec2::new(48.0, 38.0)), CornerRadius::same(19), ORANGE.gamma_multiply(if hover { 0.35 } else { 0.2 }));
            let n = text(&p, c - Vec2::new(5.0, 0.0), Align2::CENTER_CENTER, &minutes.to_string(), bold(15.0), ORANGE, 40.0);
            p.text(Pos2::new(n.right() + 1.0, c.y + 1.0), Align2::LEFT_CENTER, "min", font(9.5), ORANGE);
        }
        for (i, icon) in [STOPWATCH, STOP].iter().enumerate() {
            let b = Rect::from_min_size(r.min + Vec2::new(12.0 + 109.0 * i as f32, 84.0), Vec2::new(103.0, 28.0));
            let (clicked, hover) = button(ui, b, ("timer button", i));
            if clicked && i == 0 {
                self.stopwatch = if self.stopwatch.is_some() { None } else { Some(Instant::now()) };
            } else if clicked {
                self.timer = None;
                self.alarm = false;
            }
            p.rect_filled(b, CornerRadius::same(14), white(if hover { 45 } else { 28 }));
            self.icons.line(&p, icon, b.center(), 16.0, WHITE);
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
        ui.checkbox(&mut c.notify, "Nachrichten von Apps anzeigen");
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
        let t = ctx.animate_bool_with_time(egui::Id::unique("open"), self.open, 0.28);
        let playing = self.media.as_ref().is_some_and(|m| m.playing);
        let banner = self.banner.is_some_and(|until| Instant::now() < until) && t == 0.0;
        let small = if banner { Vec2::new(400.0, 78.0) } else { Vec2::new(if playing { 300.0 } else { 196.0 }, 36.0) };
        let size = small + (OPEN - small) * egui::emath::easing::cubic_out(t);
        let call = self.calls.first().filter(|_| self.cfg.calls && t == 0.0 && !banner).cloned();
        let extra = if call.is_some() { BUBBLE + 10.0 } else { 0.0 };
        // the window is only as big as the island, so it never blocks clicks around it
        let window = (size + Vec2::new(4.0 + extra, 4.0)).ceil();
        let hidden = self.fullscreen && self.cfg.hide_fullscreen && !self.open && !banner;
        if let Some(screen) = ctx.input(|i| i.viewport().monitor_size).filter(|_| (window, hidden) != self.window) {
            let y = if hidden { -1000.0 } else { 6.0 };
            ctx.send_viewport_cmd(egui::ViewportCommand::InnerSize(window));
            ctx.send_viewport_cmd(egui::ViewportCommand::OuterPosition(Pos2::new((screen.x - size.x - 4.0) / 2.0, y)));
            self.window = (window, hidden);
        }

        let max = ui.max_rect();
        let left = (max.left() + (max.width() - extra - size.x) / 2.0).max(max.left());
        let rect = Rect::from_min_size(Pos2::new(left, max.top() + 2.0), size);
        let radius = (size.y / 2.0).min(34.0) as u8;
        let alpha = (f32::from(self.cfg.opacity) * 2.55) as u8;
        ui.painter().rect_filled(rect, CornerRadius::same(radius), Color32::from_black_alpha(alpha));
        ui.painter().rect_stroke(rect, CornerRadius::same(radius), egui::Stroke::new(1.0, white(31)), egui::StrokeKind::Inside);

        // stays open while a text field or colour picker is in use
        let pointer = ctx.input(|i| i.pointer.hover_pos());
        let busy = ctx.egui_wants_keyboard_input() || ctx.any_popup_open() || ctx.input(|i| i.pointer.any_down());
        // a banner is clicked, not opened by pointing at it
        self.open = !banner && (pointer.is_some_and(|p| rect.contains(p)) || (self.open && busy));

        if banner {
            self.show_banner(ui, rect);
        } else if t < 0.35 {
            let painter = ui.painter().clone();
            self.pill(&painter, rect);
            if let Some((name, since)) = call {
                let r = Rect::from_min_size(Pos2::new(rect.right() + 10.0, rect.top()), Vec2::new(BUBBLE, 36.0));
                self.bubble(&painter, r, since, &name);
            }
        } else if t > 0.6 {
            let o = rect.min;
            let inner = Rect::from_min_max(o + Vec2::new(22.0, 66.0), o + OPEN - Vec2::new(22.0, 14.0));
            ui.scope_builder(egui::UiBuilder::new().max_rect(rect), |ui| {
                ui.set_opacity((t - 0.6) / 0.4);
                ui.set_clip_rect(rect);
                ui.visuals_mut().selection.bg_fill = self.accent();
                self.header(ui, o);
                if self.tab == 0 {
                    return self.start_tab(ui, o);
                }
                ui.scope_builder(egui::UiBuilder::new().max_rect(inner), |ui| {
                    egui::ScrollArea::vertical().auto_shrink(false).show(ui, |ui| match self.tab {
                        1 => self.music_tab(ui),
                        2 => self.weather_tab(ui),
                        3 => {
                            ui.add(egui::TextEdit::multiline(&mut self.cfg.notes).desired_width(f32::INFINITY).desired_rows(14).hint_text("Notiz …"));
                        }
                        4 => self.messages_tab(ui),
                        _ => self.settings_tab(ui),
                    });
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
        .with_inner_size(Vec2::new(200.0, 40.0))
        .with_decorations(false)
        .with_transparent(true)
        .with_resizable(false)
        .with_taskbar(false)
        .with_always_on_top();
    let options = eframe::NativeOptions { viewport, ..Default::default() };
    eframe::run_native("Dynamic Island (Rust)", options, Box::new(|cc| {
        cc.egui_ctx.set_visuals(egui::Visuals::dark());
        look::fonts(&cc.egui_ctx);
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
