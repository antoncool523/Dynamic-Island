// helper.ps1 talks to Windows (media, volume, microphone …): one JSON object per line, commands on stdin
use serde_json::Value;
use std::io::{BufRead, BufReader, Write};
use std::path::Path;
use std::process::{ChildStdin, Command, Stdio};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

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

#[derive(Clone, Default)]
pub struct Helper(Arc<Mutex<Option<ChildStdin>>>);

impl Helper {
    pub fn start(dir: &Path, on_line: impl Fn(Value) + Send + 'static) -> Self {
        let me = Self::default();
        let input = me.0.clone();
        let script = dir.join("helper.ps1");
        // with BOM, otherwise Windows PowerShell reads umlauts wrong
        let _ = std::fs::write(&script, format!("\u{feff}{}", include_str!("../../helper.ps1").trim_start_matches('\u{feff}')));
        std::thread::spawn(move || {
            let mut tries = 0;
            while cfg!(windows) && tries < 5 {
                let started = Instant::now();
                tries += 1;
                let Ok(mut child) = quiet("powershell.exe").args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-File"]).arg(&script).stdin(Stdio::piped()).stdout(Stdio::piped()).spawn() else { return };
                *input.lock().expect("helper") = child.stdin.take();
                if let Some(out) = child.stdout.take() {
                    // lossy: one odd character must not end the connection
                    for line in BufReader::new(out).split(b'\n').map_while(Result::ok) {
                        if let Ok(v) = serde_json::from_str(String::from_utf8_lossy(&line).trim()) {
                            on_line(v);
                        }
                    }
                }
                let _ = child.wait();
                if started.elapsed() > Duration::from_secs(60) {
                    tries = 0;
                }
                std::thread::sleep(Duration::from_secs(3));
            }
        });
        me
    }
    pub fn send(&self, command: &str) {
        if let Some(i) = self.0.lock().expect("helper").as_mut() {
            let _ = writeln!(i, "{command}");
        }
    }
}
