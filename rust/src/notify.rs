// App notifications: Windows stores every toast in wpndatabase.db (same source as the Electron app)
use base64::Engine;
use rusqlite::{Connection, OpenFlags};
use std::path::PathBuf;
use std::sync::mpsc::{channel, Receiver};
use std::time::Duration;

pub struct Toast {
    pub app: String,
    pub title: String,
    pub body: String,
    /// helper.ps1 command that opens what was clicked
    pub open: String,
}

fn database() -> Option<PathBuf> {
    if let Some(p) = std::env::var_os("DI_WPN") {
        return Some(p.into()); // test data
    }
    Some(PathBuf::from(std::env::var_os("LOCALAPPDATA")?).join(r"Microsoft\Windows\Notifications\wpndatabase.db"))
}

pub fn watch(wake: impl Fn() + Send + 'static) -> Receiver<Toast> {
    let (tx, rx) = channel();
    std::thread::spawn(move || {
        let Some(path) = database() else { return };
        let mut last: Option<i64> = None;
        loop {
            if let Ok(db) = Connection::open_with_flags(&path, OpenFlags::SQLITE_OPEN_READ_ONLY) {
                let max: Option<i64> = db.query_row("SELECT IFNULL(MAX(Id), 0) FROM Notification", [], |r| r.get(0)).ok();
                // old notifications are ignored at startup
                if let (Some(max), Some(seen)) = (max, last) {
                    for t in newer(&db, seen).unwrap_or_default() {
                        if tx.send(t).is_err() {
                            return;
                        }
                        wake();
                    }
                    last = Some(max);
                } else if max.is_some() {
                    last = max;
                }
            }
            std::thread::sleep(Duration::from_millis(1500));
        }
    });
    rx
}

fn newer(db: &Connection, after: i64) -> rusqlite::Result<Vec<Toast>> {
    let mut q = db.prepare("SELECT n.Payload, h.PrimaryId FROM Notification n LEFT JOIN NotificationHandler h ON n.HandlerId = h.RecordId WHERE n.Type = 'toast' AND n.Id > ?1 ORDER BY n.Id LIMIT 10")?;
    let rows = q.query_map([after], |r| {
        let payload = match r.get_ref(0)? {
            rusqlite::types::ValueRef::Blob(b) | rusqlite::types::ValueRef::Text(b) => b.to_vec(),
            _ => vec![],
        };
        Ok(parse(&payload, &r.get::<_, Option<String>>(1)?.unwrap_or_default()))
    })?;
    Ok(rows.flatten().flatten().collect())
}

fn unescape(s: &str) -> String {
    s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'").replace("&#10;", " ").replace("&amp;", "&")
}

pub fn parse(bytes: &[u8], app_id: &str) -> Option<Toast> {
    let xml = if bytes.starts_with(&[0xFF, 0xFE]) || (bytes.len() > 3 && bytes[1] == 0 && bytes[3] == 0) {
        String::from_utf16_lossy(&bytes.chunks_exact(2).map(|c| u16::from_le_bytes([c[0], c[1]])).collect::<Vec<_>>())
    } else {
        String::from_utf8_lossy(bytes).into_owned()
    };
    let mut texts = xml.split("<text").skip(1).filter_map(|part| {
        let (tag, rest) = part.split_once('>')?;
        if tag.ends_with('/') {
            return None;
        }
        let t = unescape(rest.split_once("</text>")?.0.trim());
        (!t.is_empty()).then_some(t)
    });
    let title = texts.next()?;
    let body = texts.collect::<Vec<_>>().join(" ");
    if app_id.to_lowercase().replace([' ', '.', '-'], "").contains("dynamicisland") {
        return None;
    }
    let generic = ["com", "app", "exe", "microsoft", "windows", "desktop", "squirrel"];
    let name = app_id.split(['!', '.', '_', '\\', '/', ' ']).filter(|s| s.len() >= 3 && !generic.contains(&s.to_lowercase().as_str())).last().unwrap_or("Nachricht");
    let mut chars = name.chars();
    let app = chars.next().map(|c| c.to_uppercase().collect::<String>() + chars.as_str()).unwrap_or_default();
    let launch = xml.split_once("<toast").and_then(|(_, r)| r.split_once('>')).and_then(|(tag, _)| tag.split_once(" launch=\"")).and_then(|(_, r)| r.split_once('"')).map(|(l, _)| unescape(l)).unwrap_or_default();
    let b64 = |s: &str| base64::engine::general_purpose::STANDARD.encode(s);
    let open = format!("open {} {}", b64(app_id), if launch.is_empty() { "x".into() } else { b64(&launch) });
    Some(Toast { app, title: title.chars().take(80).collect(), body: body.chars().take(160).collect(), open })
}

#[cfg(test)]
mod tests {
    #[test]
    fn toast_is_read() {
        let t = super::parse(br#"<toast launch="a&amp;b"><visual><binding><text>Max</text><text>Testzeile &lt;3</text></binding></visual></toast>"#, "com.squirrel.Discord.Discord").unwrap();
        assert_eq!((t.app.as_str(), t.title.as_str(), t.body.as_str()), ("Discord", "Max", "Testzeile <3"));
    }
}
