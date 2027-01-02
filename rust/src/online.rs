// Things from the internet: cover and lyrics (same services and rules as the Electron app)
use base64::Engine;
use regex::Regex;
use serde_json::{json, Value};
use std::io::Read;
use std::time::Duration;
use unicode_normalization::UnicodeNormalization;

fn request(url: &str, query: &[(&str, String)]) -> Option<ureq::Response> {
    let mut r = ureq::get(url).timeout(Duration::from_secs(8)).set("User-Agent", "Dynamic-Island (Windows)");
    for (k, v) in query {
        r = r.query(k, v);
    }
    r.call().ok()
}

/// Title without additions like "(Official Video)"
pub fn clean(s: &str) -> String {
    let rules = [
        r"(?i)\s*[(\[【][^)\]】]*\b(official|offiziell\w*|musikvideo|music video|video|audio|lyrics?|visuali[sz]er|remaster(ed)?|version|edit|feat|ft|prod|with|mv|hd|4k|explicit|slowed|reverb|sped up|nightcore|bass boosted|8d|letra|songtext|color coded)\b[^)\]】]*[)\]】]",
        r"(?i)\s+[-–]\s+(\d{4}\s+)?(remaster(ed)?|radio edit|single version|album version|official|lyrics|mono|stereo)\b.*$",
        r"\s*(\||//).*$",
        r"(?i)\s+(feat\.|ft\.)\s.*$",
        r"(?i)\s*(- Topic|VEVO|Official)$",
        r#"["“”„]"#,
    ];
    rules.iter().fold(s.to_string(), |acc, p| Regex::new(p).expect("pattern").replace_all(&acc, "").into_owned()).trim().to_string()
}

pub fn cover(q: &Value) -> String {
    let low = |s: &str| clean(s).to_lowercase();
    let (title, artist) = (low(q["title"].as_str().unwrap_or("")), low(q["artist"].as_str().unwrap_or("")));
    if title.is_empty() {
        return String::new();
    }
    let find = || -> Option<String> {
        let term = format!("{artist} {title}").trim().to_string();
        let found: Value = request("https://itunes.apple.com/search", &[("term", term), ("media", "music".into()), ("entity", "song".into()), ("limit", "10".into())])?.into_json().ok()?;
        let hit = found["results"].as_array()?.iter().find(|x| {
            let (t, a) = (low(x["trackName"].as_str().unwrap_or("")), low(x["artistName"].as_str().unwrap_or("")));
            !t.is_empty() && (t.contains(&title) || title.contains(&t)) && (artist.is_empty() || a.contains(&artist) || artist.contains(&a) || title.contains(&a))
        })?;
        let url = hit["artworkUrl100"].as_str().filter(|u| Regex::new(r"^https://[\w.-]+\.mzstatic\.com/").expect("pattern").is_match(u))?;
        let mut bytes = vec![];
        request(&url.replace("100x100", "400x400"), &[])?.into_reader().take(2_000_000).read_to_end(&mut bytes).ok()?;
        Some(format!("data:image/jpeg;base64,{}", base64::engine::general_purpose::STANDARD.encode(bytes)))
    };
    find().unwrap_or_default()
}

fn norm(s: &str) -> String {
    let plain: String = s.to_lowercase().nfkd().filter(|c| !('\u{300}'..='\u{36f}').contains(c)).collect();
    Regex::new(r"[^\p{L}\p{N}]+").expect("pattern").replace_all(&plain, " ").trim().to_string()
}

fn overlap(a: &str, b: &str) -> bool {
    !a.is_empty() && !b.is_empty() && (a.contains(b) || b.contains(a))
}

/// Real word timing from the lyricsfile (YAML), if the song has one
fn word_lines(x: &Value) -> Option<Vec<Value>> {
    if !x["hasWordSync"].as_bool()? {
        return None;
    }
    let d: Value = serde_yaml::from_str(x["lyricsfile"].as_str()?).ok()?;
    let shift = d["metadata"]["offset_ms"].as_f64().unwrap_or(0.0);
    let sec = |ms: f64| (ms - shift) / 1000.0;
    let mut any = false;
    let lines = d["lines"]
        .as_array()?
        .iter()
        .filter_map(|l| {
            let start = l["start_ms"].as_f64().filter(|s| *s >= 0.0)?;
            let text = l["text"].as_str().unwrap_or("").trim().to_string();
            let mut words: Vec<(f64, String)> = l["words"].as_array().into_iter().flatten().filter_map(|w| Some((sec(w["start_ms"].as_f64().filter(|s| *s >= 0.0)?), w["text"].as_str().unwrap_or("").to_string()))).collect();
            if text.contains(' ') && !words.iter().any(|w| w.1.ends_with(char::is_whitespace)) {
                let last = words.len().saturating_sub(1);
                words.iter_mut().take(last).for_each(|w| w.1.push(' '));
            }
            any |= !words.is_empty();
            Some(json!([sec(start), text, words]))
        })
        .collect();
    any.then_some(lines)
}

pub fn lyrics(q: &Value) -> Value {
    let title = clean(q["title"].as_str().unwrap_or(""));
    let artist = clean(q["artist"].as_str().unwrap_or(""));
    let album = q["album"].as_str().unwrap_or("").trim().to_string();
    let dur = q["dur"].as_f64().unwrap_or(0.0);
    if title.is_empty() {
        return json!({ "lines": [] });
    }
    let first = Regex::new(r"(?i)\s*(?:,|;|&| x | und | and )\s*").expect("pattern").split(&artist).next().unwrap_or("").to_string();
    // Browser: "Artist - Title", channel name as artist
    let split = Regex::new(r"^(.+?)\s+[-–—]\s+(.+)$").expect("pattern").captures(&title).map(|c| (c[1].to_string(), c[2].to_string()));
    let mut tries: Vec<(Option<String>, String, bool)> = vec![];
    if dur > 0.0 && !artist.is_empty() {
        tries.push((Some(title.clone()), first.clone(), true));
    }
    tries.push((Some(title.clone()), artist.clone(), false));
    if first != artist {
        tries.push((Some(title.clone()), first.clone(), false));
    }
    if let Some((a, t)) = &split {
        tries.push((Some(t.clone()), a.clone(), false));
        tries.push((Some(a.clone()), t.clone(), false));
    }
    tries.push((None, format!("{first} {title}"), false));
    tries.push((Some(title.clone()), String::new(), false));

    // same length first, then word timing before line timing
    let mut best: Option<(i32, f64, Value)> = None;
    let mut plain = String::new();
    let mut reached = false;
    for (t, a, exact) in tries {
        let mut params = match &t {
            None => vec![("q", a.clone())],
            Some(t) => vec![("track_name", t.clone())],
        };
        if t.is_some() && !a.is_empty() {
            params.push(("artist_name", a.clone()));
        }
        if exact {
            params.push(("duration", format!("{dur:.0}")));
            if !album.is_empty() {
                params.push(("album_name", album.clone()));
            }
        }
        let url = format!("https://lrclib.net/api/{}", if exact { "get" } else { "search" });
        let Some(found) = request(&url, &params).and_then(|r| r.into_json::<Value>().ok()) else { continue };
        reached = true;
        let list = found.as_array().cloned().unwrap_or_else(|| vec![found]);
        let want_artist = norm(if t.is_none() || a.is_empty() { &first } else { &a });
        let want_title = norm(t.as_deref().or(split.as_ref().map(|s| s.1.as_str())).unwrap_or(&title));
        for x in list {
            let off = if dur > 0.0 { (x["duration"].as_f64().unwrap_or(0.0) - dur).abs() } else { 0.0 };
            let a_ok = overlap(&norm(x["artistName"].as_str().unwrap_or("")), &want_artist);
            if !overlap(&norm(x["trackName"].as_str().unwrap_or("")), &want_title) || !(a_ok || (dur > 0.0 && off <= 3.0)) {
                continue;
            }
            if plain.is_empty() {
                plain = match x["plainLyrics"].as_str() {
                    Some(p) => p.to_string(),
                    None => Regex::new(r"(?m)^\[[^\]]*\]\s*").expect("pattern").replace_all(x["syncedLyrics"].as_str().unwrap_or(""), "").into_owned(),
                };
            }
            let word = x["hasWordSync"].as_bool() == Some(true);
            let rank = i32::from(a_ok) * 8 + i32::from(off <= 3.0) * 4 + i32::from(word && off <= 3.0) * 2 + i32::from(off <= 1.0);
            let usable = (x["syncedLyrics"].is_string() || word) && off <= 15.0;
            if usable && best.as_ref().is_none_or(|b| rank > b.0 || (rank == b.0 && off < b.1)) {
                best = Some((rank, off, x));
            }
        }
        if best.as_ref().is_some_and(|b| b.1 <= 3.0 && (b.2["hasWordSync"].as_bool() == Some(true) || !exact)) {
            break;
        }
    }
    if !reached {
        return Value::Null;
    }
    if let Some((_, off, x)) = &best {
        let mut lines = word_lines(x);
        let word = lines.is_some();
        if lines.is_none() {
            let re = Regex::new(r"^\[(\d+):(\d+(?:\.\d+)?)\]\s*(.*?)\s*$").expect("pattern");
            lines = x["syncedLyrics"].as_str().map(|s| s.lines().filter_map(|l| re.captures(l)).map(|c| json!([c[1].parse::<f64>().unwrap_or(0.0) * 60.0 + c[2].parse::<f64>().unwrap_or(0.0), &c[3]])).collect());
        }
        if let Some(lines) = lines {
            return json!({ "lines": lines, "word": word, "other": dur > 0.0 && *off > 2.5 });
        }
    }
    // without timing: spread over the song by line length
    let texts: Vec<&str> = plain.lines().map(str::trim).filter(|l| !l.is_empty()).collect();
    let total: f64 = texts.iter().map(|l| l.chars().count() as f64 + 12.0).sum();
    let len = if dur > 0.0 { dur } else { 200.0 };
    let from = (len * 0.08).min(15.0);
    let mut at = 0.0;
    let lines: Vec<Value> = texts
        .iter()
        .map(|l| {
            let t = from + (len * 0.95 - from) * at / total;
            at += l.chars().count() as f64 + 12.0;
            json!([t, l])
        })
        .collect();
    json!({ "approx": true, "lines": lines })
}

#[cfg(test)]
mod tests {
    #[test]
    fn titles_are_cleaned() {
        assert_eq!(super::clean("Testlied (Official Video) | Testkanal"), "Testlied");
    }
}
