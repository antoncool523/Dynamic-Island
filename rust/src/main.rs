#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")] // no console window

use chrono::{Datelike, Local};
use eframe::egui::{self, Align2, Color32, CornerRadius, FontId, Pos2, Rect, Vec2};

const SMALL: Vec2 = Vec2::new(200.0, 36.0);
const OPEN: Vec2 = Vec2::new(400.0, 150.0);

#[derive(Default)]
struct Island {
    open: bool,
    window: Vec2, // last window size sent to Windows
}

impl eframe::App for Island {
    fn clear_color(&self, _: &egui::Visuals) -> [f32; 4] {
        [0.0; 4]
    }

    fn ui(&mut self, ui: &mut egui::Ui, _: &mut eframe::Frame) {
        let ctx = ui.ctx().clone();
        // grows and shrinks smoothly
        let t = ctx.animate_bool_with_time(egui::Id::unique("open"), self.open, 0.22);
        let size = SMALL + (OPEN - SMALL) * egui::emath::easing::cubic_out(t);
        let top = Pos2::new(ui.max_rect().center().x, ui.max_rect().top() + 2.0);
        let rect = Rect::from_min_size(top - Vec2::new(size.x / 2.0, 0.0), size);
        // the window is only as big as the island, so it never blocks clicks around it
        let window = (size + Vec2::splat(4.0)).ceil();
        if let Some(screen) = ctx.input(|i| i.viewport().monitor_size).filter(|_| window != self.window) {
            ctx.send_viewport_cmd(egui::ViewportCommand::InnerSize(window));
            ctx.send_viewport_cmd(egui::ViewportCommand::OuterPosition(Pos2::new((screen.x - window.x) / 2.0, 6.0)));
            self.window = window;
        }
        let radius = (size.y / 2.0).min(34.0) as u8;
        ui.painter().rect_filled(rect, CornerRadius::same(radius), Color32::BLACK);

        let pointer = ctx.input(|i| i.pointer.hover_pos());
        self.open = pointer.is_some_and(|p| rect.contains(p));

        let now = Local::now();
        let white = Color32::WHITE;
        if t < 0.5 {
            ui.painter().text(rect.center(), Align2::CENTER_CENTER, now.format("%H:%M"), FontId::proportional(16.0), white);
        } else {
            let days = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
            let date = format!("{}, {}", days[now.weekday().num_days_from_monday() as usize], now.format("%d.%m.%Y"));
            ui.painter().text(rect.center() - Vec2::new(0.0, 16.0), Align2::CENTER_CENTER, now.format("%H:%M:%S"), FontId::proportional(46.0), white);
            ui.painter().text(rect.center() + Vec2::new(0.0, 34.0), Align2::CENTER_CENTER, date, FontId::proportional(15.0), Color32::from_gray(160));
        }
        // Esc closes the test version
        if ctx.input(|i| i.key_pressed(egui::Key::Escape)) {
            ctx.send_viewport_cmd(egui::ViewportCommand::Close);
        }
        ctx.request_repaint_after(std::time::Duration::from_millis(200));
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
    eframe::run_native("Dynamic Island (Rust)", options, Box::new(|_| Ok(Box::<Island>::default())))
}
