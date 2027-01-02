// App notifications: Windows stores every toast in wpndatabase.db
use base64::Engine;
use regex::Regex;
use rusqlite::{Connection, OpenFlags};
use serde_json::{json, Value};
use std::path::PathBuf;
use std::time::Duration;

fn database() -> Option<PathBuf> {
    if let Some(p) = std::env::var_os("DI_WPN") {
        return Some(p.into());
    }
    Some(PathBuf::from(std::env::var_os("LOCALAPPDATA")?).join(r"Microsoft\Windows\Notifications\wpndatabase.db"))
}

pub fn watch(send: impl Fn(Value) + Send + 'static) {
    std::thread::spawn(move || {
        let Some(path) = database() else { return };
        let mut last: Option<i64> = None;
        loop {
            if let Ok(db) = Connection::open_with_flags(&path, OpenFlags::SQLITE_OPEN_READ_ONLY) {
                if let Ok(max) = db.query_row("SELECT IFNULL(MAX(Id), 0) FROM Notification", [], |r| r.get::<_, i64>(0)) {
                    // old notifications are ignored at startup
                    if let Some(seen) = last.filter(|s| *s < max) {
                        newer(&db, seen).unwrap_or_default().into_iter().for_each(&send);
                    }
                    last = Some(max);
                }
            }
            std::thread::sleep(Duration::from_millis(1500));
        }
    });
}

fn newer(db: &Connection, after: i64) -> rusqlite::Result<Vec<Value>> {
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

/// A picture the sender attached, as a data address (only small image files)
fn picture(src: &str) -> String {
    let file = src.trim_start_matches("file:///").replace("%20", " ");
    let ext = file.rsplit('.').next().unwrap_or("").to_lowercase();
    let ok = ["png", "jpg", "jpeg", "gif", "webp", "bmp", "ico"].contains(&ext.as_str());
    match std::fs::read(&file) {
        Ok(b) if ok && b.len() <= 400_000 => format!("data:image/{};base64,{}", if ext == "jpg" { "jpeg" } else { &ext }, base64::engine::general_purpose::STANDARD.encode(b)),
        _ => String::new(),
    }
}

pub fn parse(bytes: &[u8], app_id: &str) -> Option<Value> {
    let xml = if bytes.starts_with(&[0xFF, 0xFE]) || (bytes.len() > 3 && bytes[1] == 0 && bytes[3] == 0) {
        String::from_utf16_lossy(&bytes.chunks_exact(2).map(|c| u16::from_le_bytes([c[0], c[1]])).collect::<Vec<_>>())
    } else {
        String::from_utf8_lossy(bytes).into_owned()
    };
    let re = |p: &str| Regex::new(p).expect("pattern");
    let texts: Vec<String> = re(r"(?is)<text\b[^>]*>(.*?)</text>").captures_iter(&xml).map(|c| unescape(c[1].trim())).filter(|t| !t.is_empty()).collect();
    let title: String = texts.first()?.chars().take(80).collect();
    let body: String = texts[1..].join(" ").chars().take(160).collect();
    let generic = ["com", "org", "net", "www", "squirrel", "microsoft", "windows", "app", "exe", "desktop", "inc", "the", "store", "client", "application"];
    let low = app_id.to_lowercase();
    let mut segs: Vec<&str> = low.split(['!', '.', '_', '\\', '/', ' ']).filter(|s| s.len() >= 3 && !generic.contains(s)).collect();
    let app = segs.last().map_or("Nachricht".to_string(), |n| {
        let mut c = n.chars();
        c.next().map(|f| f.to_uppercase().collect::<String>() + c.as_str()).unwrap_or_default()
    });
    segs.reverse();
    let mut cands: Vec<String> = vec![];
    for s in segs {
        let s: String = s.chars().filter(|c| c.is_ascii_alphanumeric() || "._-".contains(*c)).collect();
        if !s.is_empty() && !cands.contains(&s) && cands.len() < 4 {
            cands.push(s);
        }
    }
    let tag = re(r"(?i)<toast\b[^>]*>").find(&xml).map_or("", |m| m.as_str());
    let launch: String = re(r#"\slaunch="([^"]*)""#).captures(tag).map(|c| unescape(&c[1])).unwrap_or_default().chars().take(2000).collect();
    let image = re(r"(?i)<image\b[^>]*>").find_iter(&xml).map(|m| m.as_str()).find(|t| t.contains("appLogoOverride")).and_then(|t| re(r#"\ssrc="([^"]+)""#).captures(t).map(|c| picture(&unescape(&c[1]))));
    Some(json!({
        "launch": launch,
        "proto": tag.to_lowercase().contains("activationtype=\"protocol\""),
        "appId": app_id.chars().filter(|c| c.is_ascii_alphanumeric() || "._!-".contains(*c)).collect::<String>(),
        "app": app,
        "raw": base64::engine::general_purpose::STANDARD.encode(app_id),
        "cands": cands,
        "title": title,
        "body": body,
        "img": image.unwrap_or_default()
    }))
}

#[cfg(test)]
mod tests {
    #[test]
    fn toast_is_read() {
        let t = super::parse(br#"<toast launch="a&amp;b"><visual><binding><text>Max</text><text>Testzeile &lt;3</text></binding></visual></toast>"#, "com.squirrel.Discord.Discord").unwrap();
        assert_eq!((t["app"].as_str(), t["title"].as_str(), t["body"].as_str(), t["launch"].as_str()), (Some("Discord"), Some("Max"), Some("Testzeile <3"), Some("a&b")));
    }
}
