// Settings: same keys and rules as the Electron app (only known keys with a matching type)
use serde_json::{json, Map, Value};

pub type Cfg = Map<String, Value>;

pub fn defaults() -> Cfg {
    let v = json!({
        "mode": "hover", "delay": 0, "autostart": false, "loc": true, "count": true, "hotkey": "Control+Alt+I", "micKey": true, "display": 0, "anim": true,
        "color": "#7c8cff", "scale": 100, "top": 8, "opacity": 95, "lights": false,
        "weather": true, "bubble": true, "wave": true, "cover": true, "seconds": false,
        "hour12": false, "fahrenheit": false, "place": "",
        "tiles": ["wifi", "bluetooth", "focus", "dark", "display", "sound", "snip", "record", "calc", "files", "tasks", "lock"], "homeOrder": [], "homeSize": [],
        "timers": [1, 5, 10, 25], "beep": true, "clipOn": true, "clipMax": 12, "autoinstall": true,
        "hideBrowser": false, "browserMode": "avoid", "browserFade": 40, "hideFullscreen": true, "hideAlways": false, "hideApps": [], "hideZone": 60,
        "startTab": "home", "theme": "black", "design": "ios26", "designMig": true, "look26Mig": true, "lang": "auto", "wordlight": true, "lyExact": true, "webCover": true, "lyOff": 0, "hideMig": true, "hatMig": true, "notify": true, "actMode": "beside", "offsetX": 0, "offsetY": 0, "lockPos": false, "hideReveal": false, "welcomed": false, "magnet": true, "call": true, "hat": false, "act": true,
        "dnd": false, "muteApps": [], "micIgnore": ["nvidia broadcast", "soundsync", "voicemeeter", "steelseries", "wavelink"], "cam": true, "gestures": true, "dlNotify": true, "copyToast": true, "devToast": true,
        "shape": "island", "edge": "top", "idle": "clock", "motion": "spring", "custom1": "#1b1b3a", "custom2": "#693668", "customFg": "#ffffff", "customAcc": "#ff9ecd", "unlockFx": true, "lastVersion": "", "peek": true, "lyrics": true, "len": 0, "amb": true, "shot": true, "breakMin": "0", "setLook": "dark",
        "font": "std", "corners": "round", "shadow": "normal", "glow": false, "border": true,
        "openDelay": 0, "wheel": "volume", "mclick": "play", "rclick": "dnd", "volStep": "5",
        "tabMusic": true, "tabWeather": true, "tabInbox": true, "hClock": true, "hMusic": true, "hTiles": true, "hVol": true, "hNext": true, "hSys": true, "hTimers": true,
        "lySize": "normal", "lyColor": "white", "notifText": "all", "notifTime": "5", "quiet": false, "quietFrom": 22, "quietTo": 7,
        "autoPlace": true, "noCapture": false,
        "hkFind": "Control+Alt+Space", "hkMic": "Control+Alt+K", "hkPlay": "", "hkNext": "", "hkHide": "", "hkDnd": "", "hkSettings": "", "hkAll": true, "hkOff": []
    });
    v.as_object().cloned().unwrap_or_default()
}

fn kind(v: &Value) -> u8 {
    match v {
        Value::Bool(_) => 1,
        Value::Number(_) => 2,
        Value::String(_) => 3,
        Value::Array(_) => 4,
        _ => 0,
    }
}

pub fn merge(cfg: &mut Cfg, patch: &Value) {
    let def = defaults();
    let edge = cfg.get("edge").cloned();
    for (k, v) in patch.as_object().into_iter().flatten() {
        let Some(d) = def.get(k).filter(|d| kind(d) == kind(v)) else { continue };
        let v = match v.as_array() {
            Some(list) => {
                let want = d.get(0).map_or(3, kind);
                if !list.iter().all(|x| kind(x) == want) {
                    continue;
                }
                Value::Array(list.iter().take(50).cloned().collect())
            }
            None => v.clone(),
        };
        cfg.insert(k.clone(), v);
    }
    // new edge: back to the main position
    if cfg.get("edge").cloned() != edge {
        cfg.insert("offsetX".into(), 0.into());
        cfg.insert("offsetY".into(), 0.into());
    }
}

pub fn flag(c: &Cfg, k: &str) -> bool {
    c.get(k).and_then(Value::as_bool).unwrap_or(false)
}
pub fn num(c: &Cfg, k: &str) -> f64 {
    c.get(k).and_then(Value::as_f64).unwrap_or(0.0)
}
pub fn text<'a>(c: &'a Cfg, k: &str) -> &'a str {
    c.get(k).and_then(Value::as_str).unwrap_or("")
}
pub fn list(c: &Cfg, k: &str) -> Vec<String> {
    c.get(k).and_then(Value::as_array).into_iter().flatten().filter_map(|v| v.as_str().map(str::to_string)).collect()
}

#[cfg(test)]
mod tests {
    #[test]
    fn wrong_types_are_refused() {
        let mut c = super::defaults();
        super::merge(&mut c, &serde_json::json!({ "scale": "big", "nope": 1, "timers": ["a"], "dnd": true }));
        assert_eq!((super::num(&c, "scale"), c.contains_key("nope"), c["timers"][0].as_i64(), super::flag(&c, "dnd")), (100.0, false, Some(1), true));
    }
}
