// Settings, the Windows helper, weather and lyrics
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::io::{BufRead, BufReader, Write};
use std::process::{Child, ChildStdin, Command, Stdio};
use std::sync::mpsc::{channel, Receiver, Sender};
use std::time::Duration;

#[derive(Serialize, Deserialize, Clone, PartialEq)]
#[serde(default)]
pub struct Config {
    pub seconds: bool,
    pub hour12: bool,
    pub color: [u8; 3],
    pub opacity: u8,
    pub place: String,
    pub auto_place: bool,
    pub fahrenheit: bool,
    pub lyrics: bool,
    pub hide_fullscreen: bool,
    pub calls: bool,
    pub notify: bool,
    pub mic_ignore: String,
    pub timers: Vec<u32>,
    pub notes: String,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            seconds: false,
            hour12: false,
            color: [124, 140, 255],
            opacity: 100,
            place: String::new(),
            auto_place: true,
            fahrenheit: false,
            lyrics: true,
            hide_fullscreen: true,
            calls: true,
            notify: true,
            mic_ignore: "nvidia broadcast, soundsync, voicemeeter, steelseries, wavelink".into(),
            timers: vec![1, 5, 10, 25],
            notes: String::new(),
        }
    }
}

pub fn data_dir() -> std::path::PathBuf {
    let base = std::env::var_os("LOCALAPPDATA").or_else(|| std::env::var_os("HOME"));
    let dir = base.map(std::path::PathBuf::from).unwrap_or_default().join("DynamicIslandRust");
    let _ = std::fs::create_dir_all(&dir);
    dir
}

impl Config {
    pub fn load() -> Self {
        std::fs::read(data_dir().join("settings.json")).ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_default()
    }
    pub fn save(&self) {
        if let Ok(b) = serde_json::to_vec_pretty(self) {
            let _ = std::fs::write(data_dir().join("settings.json"), b);
        }
    }
}

/// Starts a program without a console window
pub fn quiet(program: &str) -> Command {
    #[allow(unused_mut)] // only changed on Windows
    let mut c = Command::new(program);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        c.creation_flags(0x0800_0000); // CREATE_NO_WINDOW
    }
    c
}

/// helper.ps1 is the same script the Electron app uses to talk to Windows
pub struct Helper {
    child: Option<Child>,
    input: Option<ChildStdin>,
    pub lines: Receiver<Value>,
}

impl Helper {
    pub fn start(wake: impl Fn() + Send + 'static) -> Self {
        let (tx, lines) = channel();
        let script = data_dir().join("helper.ps1");
        // with BOM, otherwise Windows PowerShell reads umlauts wrong
        let text = include_str!("../../helper.ps1");
        let _ = std::fs::write(&script, format!("\u{feff}{}", text.trim_start_matches('\u{feff}')));
        let mut child = None;
        let mut input = None;
        if cfg!(windows) {
            if let Ok(mut c) = quiet("powershell.exe")
                .args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File"])
                .arg(&script)
                .stdin(Stdio::piped())
                .stdout(Stdio::piped())
                .spawn()
            {
                input = c.stdin.take();
                if let Some(out) = c.stdout.take() {
                    std::thread::spawn(move || read(BufReader::new(out), tx, wake));
                }
                child = Some(c);
            }
        } else if let Ok(file) = std::env::var("DI_FAKE") {
            // test data when developing outside Windows
            if let Ok(f) = std::fs::File::open(file) {
                std::thread::spawn(move || read(BufReader::new(f), tx, wake));
            }
        }
        Self { child, input, lines }
    }
    pub fn send(&mut self, command: &str) {
        if let Some(i) = self.input.as_mut() {
            let _ = writeln!(i, "{command}");
        }
    }
}

impl Drop for Helper {
    fn drop(&mut self) {
        if let Some(c) = self.child.as_mut() {
            let _ = c.kill();
        }
    }
}

fn read(r: impl BufRead, tx: Sender<Value>, wake: impl Fn()) {
    // lossy: one odd character must not end the connection
    for line in r.split(b'\n').map_while(Result::ok) {
        if let Ok(v) = serde_json::from_str(String::from_utf8_lossy(&line).trim()) {
            if tx.send(v).is_err() {
                break;
            }
            wake();
        }
    }
}

fn get(url: &str, query: &[(&str, &str)]) -> Option<Value> {
    let mut r = ureq::get(url).timeout(Duration::from_secs(8)).set("User-Agent", "Dynamic-Island (Windows)");
    for (k, v) in query {
        r = r.query(k, v);
    }
    r.call().ok()?.into_json().ok()
}

#[derive(Default, Clone)]
pub struct Weather {
    pub city: String,
    pub now: f64,
    pub high: f64,
    pub low: f64,
    pub feels: f64,
    pub wind: f64,
    pub code: i64,
}

pub fn sky(code: i64) -> &'static str {
    match code {
        0 => "Sonnig",
        1 | 2 => "Leicht bewölkt",
        3 => "Bewölkt",
        4..=48 => "Nebel",
        49..=67 => "Regen",
        68..=77 => "Schnee",
        78..=82 => "Schauer",
        83..=86 => "Schneeschauer",
        _ => "Gewitter",
    }
}

pub fn weather(c: &Config) -> Option<Weather> {
    let (lat, lon, city) = if !c.place.trim().is_empty() {
        let v = get("https://geocoding-api.open-meteo.com/v1/search", &[("count", "1"), ("language", "de"), ("name", c.place.trim())])?;
        let p = v["results"].get(0)?.clone();
        (p["latitude"].to_string(), p["longitude"].to_string(), p["name"].as_str()?.to_string())
    } else if c.auto_place {
        let g = get("https://get.geojs.io/v1/ip/geo.json", &[])?;
        (g["latitude"].as_str()?.into(), g["longitude"].as_str()?.into(), g["city"].as_str().unwrap_or("Standort").into())
    } else {
        return None;
    };
    let mut q = vec![
        ("latitude", lat.as_str()),
        ("longitude", lon.as_str()),
        ("timezone", "auto"),
        ("current", "temperature_2m,apparent_temperature,wind_speed_10m,weather_code"),
        ("daily", "temperature_2m_max,temperature_2m_min"),
    ];
    if c.fahrenheit {
        q.push(("temperature_unit", "fahrenheit"));
    }
    let w = get("https://api.open-meteo.com/v1/forecast", &q)?;
    let n = |v: &Value| v.as_f64().unwrap_or(0.0);
    Some(Weather {
        city,
        now: n(&w["current"]["temperature_2m"]),
        feels: n(&w["current"]["apparent_temperature"]),
        wind: n(&w["current"]["wind_speed_10m"]),
        code: w["current"]["weather_code"].as_i64().unwrap_or(0),
        high: n(&w["daily"]["temperature_2m_max"][0]),
        low: n(&w["daily"]["temperature_2m_min"][0]),
    })
}

/// Timed lines: (second, text)
pub fn lyrics(title: &str, artist: &str, duration: f64) -> Vec<(f64, String)> {
    let found = get("https://lrclib.net/api/search", &[("track_name", title), ("artist_name", artist)]);
    let best = found.as_ref().and_then(|v| v.as_array()).and_then(|list| {
        let off = |x: &Value| (x["duration"].as_f64().unwrap_or(0.0) - duration).abs();
        list.iter().filter(|x| x["syncedLyrics"].is_string() && (duration <= 0.0 || off(x) <= 15.0)).min_by(|a, b| off(a).total_cmp(&off(b)))
    });
    best.and_then(|x| x["syncedLyrics"].as_str()).map(parse_lrc).unwrap_or_default()
}

pub fn parse_lrc(text: &str) -> Vec<(f64, String)> {
    text.lines()
        .filter_map(|l| {
            let (time, line) = l.strip_prefix('[')?.split_once(']')?;
            let (m, s) = time.split_once(':')?;
            Some((m.parse::<f64>().ok()? * 60.0 + s.parse::<f64>().ok()?, line.trim().to_string()))
        })
        .collect()
}
