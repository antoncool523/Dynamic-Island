// The look of the Electron app: same icons, colours and positions
use eframe::egui::{self, Align2, Color32, CornerRadius, FontFamily, FontId, Painter, Pos2, Rect, Sense, Shape, Stroke, StrokeKind, Vec2};
use resvg::{tiny_skia, usvg};
use std::collections::HashMap;

pub const WHITE: Color32 = Color32::WHITE;
pub const DIM: Color32 = Color32::from_gray(140);
pub const RED: Color32 = Color32::from_rgb(255, 69, 58);
pub const ORANGE: Color32 = Color32::from_rgb(255, 159, 10);
pub const GREEN: Color32 = Color32::from_rgb(48, 209, 88);
pub const BLUE: Color32 = Color32::from_rgb(10, 132, 255);

pub fn white(alpha: u8) -> Color32 {
    Color32::from_white_alpha(alpha)
}

// icon paths, copied from the Electron app (24 x 24, drawn as lines)
pub const HOME: &str = "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10";
pub const NOTE: &str = "M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z";
pub const CLOUD: &str = "M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 9.5 4.3 4.3 0 0 0 7 18z";
pub const APPS: &str = "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z";
pub const BELL: &str = "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4";
pub const GEAR: &str = "M19.0 10.3L21.9 10.4L21.9 13.6L19.0 13.7L18.2 15.7L20.1 17.9L17.9 20.1L15.7 18.2L13.7 19.0L13.6 21.9L10.4 21.9L10.3 19.0L8.3 18.2L6.1 20.1L3.9 17.9L5.8 15.7L5.0 13.7L2.1 13.6L2.1 10.4L5.0 10.3L5.8 8.3L3.9 6.1L6.1 3.9L8.3 5.8L10.3 5.0L10.4 2.1L13.6 2.1L13.7 5.0L15.7 5.8L17.9 3.9L20.1 6.1L18.2 8.3zM12 8.800a3.200 3.200 0 1 0 0 6.400 3.200 3.200 0 0 0 0-6.400z";
pub const SPEAKER: &str = "M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6";
pub const MIC: &str = "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4";
pub const STOPWATCH: &str = "M12 6a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 10v3M10 3h4";
pub const STOP: &str = "M7 7h10v10H7z";

/// The quick toggles of the start page: icon path and what Windows should open
pub const TILES: [(&str, &str); 12] = [
    ("M2 9a15 15 0 0 1 20 0M5 13a10 10 0 0 1 14 0M9 17a5 5 0 0 1 6 0M12 20h.01", "ms-settings:network"),
    ("M7 7l10 10-5 4V3l5 4L7 17", "ms-settings:bluetooth"),
    ("M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z", "ms-settings:quiethours"),
    ("M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18", "ms-settings:colors"),
    ("M3 5h18v11H3zM8 20h8M12 16v4", "ms-settings:display"),
    (SPEAKER, "ms-settings:sound"),
    ("M6 2v16h16M2 6h16v16", "ms-screenclip:"),
    ("M3 7h12v10H3zM15 11l6-4v10l-6-4", "ms-screenclip:?type=recording"),
    ("M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01", "calculator:"),
    ("M3 6h6l2 2h10v11H3z", "explorer.exe"),
    ("M3 12h4l3-7 4 14 3-7h4", "taskmgr.exe"),
    ("M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3", "lock"),
];

#[derive(Default)]
pub struct Icons(HashMap<(String, u32), egui::TextureHandle>);

impl Icons {
    fn texture(&mut self, ctx: &egui::Context, svg: String, px: u32) -> egui::TextureHandle {
        self.0
            .entry((svg, px))
            .or_insert_with_key(|(svg, px)| {
                let mut map = tiny_skia::Pixmap::new(*px, *px).expect("icon size");
                if let Ok(tree) = usvg::Tree::from_str(svg, &usvg::Options::default(), &usvg::Resolvers::default()) {
                    let k = *px as f32 / tree.size().width();
                    resvg::render(&tree, tiny_skia::Transform::from_scale(k, k), &mut map.as_mut());
                }
                let image = egui::ColorImage::from_rgba_premultiplied([*px as usize; 2], map.data());
                ctx.load_texture("icon", image, egui::TextureOptions::LINEAR)
            })
            .clone()
    }

    fn show(&mut self, p: &Painter, svg: String, center: Pos2, size: f32, tint: Color32) {
        let t = self.texture(p.ctx(), svg, (size * 3.0) as u32);
        let uv = Rect::from_min_max(Pos2::ZERO, Pos2::new(1.0, 1.0));
        p.image(t.id(), Rect::from_center_size(center, Vec2::splat(size)), uv, tint);
    }

    /// A line icon in one colour
    pub fn line(&mut self, p: &Painter, path: &str, center: Pos2, size: f32, color: Color32) {
        let svg = format!(r##"<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="{path}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>"##);
        self.show(p, svg, center, size, color);
    }

    /// A filled shape (play, skip)
    pub fn solid(&mut self, p: &Painter, path: &str, center: Pos2, size: f32, color: Color32) {
        let svg = format!(r##"<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="{path}" fill="#fff"/></svg>"##);
        self.show(p, svg, center, size, color);
    }

    /// The coloured weather picture for an open-meteo code
    pub fn weather(&mut self, p: &Painter, code: i64, center: Pos2, size: f32) {
        const CLOUD_SHAPE: &str = r##"<path fill="#dfe5f0" d="M9.5 26h13a6.5 6.5 0 0 0 .9-12.9 8.5 8.5 0 0 0-16.2 1.6A5.7 5.7 0 0 0 9.5 26z"/>"##;
        const SUN: &str = r##"<circle cx="16" cy="16" r="7" fill="#ffd60a"/><path stroke="#ffd60a" stroke-width="2.4" stroke-linecap="round" d="M16 3v3M16 26v3M3 16h3M26 16h3M7 7l2 2M23 23l2 2M7 25l2-2M23 9l2-2"/>"##;
        let extra = match code {
            0 => "",
            1..=48 => r##"<g transform="translate(0 -2)">CLOUD</g>"##,
            49..=67 | 78..=82 => r##"<g transform="translate(0 -5)">CLOUD</g><path stroke="#64d2ff" stroke-width="2.4" stroke-linecap="round" d="M11.5 24.5L10 29M17 24.5L15.5 29M22.5 24.5L21 29"/>"##,
            68..=77 | 83..=86 => r##"<g transform="translate(0 -5)">CLOUD</g><g fill="#9fdcff"><circle cx="10.5" cy="25.5" r="1.8"/><circle cx="16" cy="28.5" r="1.8"/><circle cx="21.5" cy="25.5" r="1.8"/></g>"##,
            _ => r##"<g transform="translate(0 -5)">CLOUD</g><path fill="#ffd60a" d="M16.5 18l-5 8h3.8l-2 6 7.2-8.5h-4l2.5-5.5z"/>"##,
        };
        let body = if code == 0 { SUN.to_string() } else { extra.replace("CLOUD", CLOUD_SHAPE) };
        let svg = format!(r##"<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">{body}</svg>"##);
        self.show(p, svg, center, size, WHITE);
    }
}

/// Segoe UI like in the Electron app (the built-in font stays as fallback)
pub fn fonts(ctx: &egui::Context) {
    let mut fonts = egui::FontDefinitions::default();
    let mut bold = fonts.families[&FontFamily::Proportional].clone();
    for (name, file, is_bold) in [("segoe", "segoeui.ttf", false), ("segoe-bold", "seguisb.ttf", true)] {
        if let Ok(bytes) = std::fs::read(format!(r"C:\Windows\Fonts\{file}")) {
            fonts.font_data.insert(name.into(), std::sync::Arc::new(egui::FontData::from_owned(bytes)));
            if is_bold {
                bold.insert(0, name.into());
            } else {
                fonts.families.entry(FontFamily::Proportional).or_default().insert(0, name.into());
            }
        }
    }
    fonts.families.insert(FontFamily::Name("bold".into()), bold);
    ctx.set_fonts(fonts);
}

pub fn font(size: f32) -> FontId {
    FontId::proportional(size)
}

pub fn bold(size: f32) -> FontId {
    FontId::new(size, FontFamily::Name("bold".into()))
}

/// One line of text, cut off with … when it is wider than `max`
pub fn text(p: &Painter, pos: Pos2, align: Align2, s: &str, f: FontId, color: Color32, max: f32) -> Rect {
    let mut job = egui::text::LayoutJob::simple_singleline(s.to_string(), f, color);
    job.wrap = egui::text::TextWrapping::truncate_at_width(max);
    let g = p.layout_job(job);
    let r = align.anchor_size(pos, g.size());
    p.galley(r.min, g, color);
    r
}

pub fn card(p: &Painter, r: Rect) {
    p.rect_filled(r, CornerRadius::same(22), white(13));
    p.rect_stroke(r, CornerRadius::same(22), Stroke::new(1.0, white(20)), StrokeKind::Inside);
}

/// Invisible button over an area; returns (clicked, hovered)
pub fn button(ui: &mut egui::Ui, r: Rect, id: impl std::hash::Hash + std::fmt::Debug) -> (bool, bool) {
    let response = ui.interact(r, ui.scope_id().with(id), Sense::click());
    (response.clicked(), response.hovered())
}

/// Progress ring with the percentage inside (CPU and RAM)
pub fn ring(p: &Painter, center: Pos2, radius: f32, percent: f32, color: Color32) {
    p.circle_stroke(center, radius, Stroke::new(7.0, color.gamma_multiply(0.28)));
    let end = percent.clamp(0.0, 100.0) / 100.0 * std::f32::consts::TAU;
    let points: Vec<Pos2> = (0..=64)
        .map(|i| {
            let a = end * i as f32 / 64.0 - std::f32::consts::FRAC_PI_2;
            center + Vec2::angled(a) * radius
        })
        .collect();
    p.add(Shape::line(points, Stroke::new(7.0, color)));
    p.text(center, Align2::CENTER_CENTER, format!("{percent:.0}%"), bold(14.0), WHITE);
}
