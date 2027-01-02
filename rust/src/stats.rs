// Live counter without an own server: every running app keeps a random id on a free public MQTT broker
use rumqttc::{Client, Event, LastWill, MqttOptions, Packet, QoS, Transport};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

const LIVE: &str = "antoncool523-dynamic-island/online/";

#[derive(Clone)]
pub struct Stats {
    client: Client,
    id: String,
    seen: Arc<Mutex<HashMap<String, u64>>>,
    connected: Arc<Mutex<bool>>,
    watching: Arc<Mutex<bool>>,
}

fn now_ms() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_millis() as u64)
}

fn random_id() -> String {
    use std::hash::{BuildHasher, Hasher};
    let part = || {
        let mut h = std::collections::hash_map::RandomState::new().build_hasher();
        h.write_u64(now_ms());
        h.finish()
    };
    format!("{:016x}{:016x}", part(), part())
}

impl Stats {
    pub fn start(dir: &std::path::Path) -> Self {
        let file = dir.join("statsid");
        let id = std::fs::read_to_string(&file).ok().map(|s| s.trim().to_string()).filter(|s| !s.is_empty()).unwrap_or_else(|| {
            let id = random_id();
            let _ = std::fs::write(&file, &id);
            id
        });
        let mut options = MqttOptions::new(format!("di-{id}"), "broker.hivemq.com", 8883);
        options.set_transport(Transport::tls_with_default_config());
        options.set_keep_alive(Duration::from_secs(60));
        options.set_last_will(LastWill::new(format!("{LIVE}{id}"), "", QoS::AtMostOnce, true));
        let (client, mut connection) = Client::new(options, 100);
        let me = Self { client, id, seen: Default::default(), connected: Default::default(), watching: Default::default() };
        let s = me.clone();
        std::thread::spawn(move || {
            for event in connection.iter() {
                match event {
                    Ok(Event::Incoming(Packet::ConnAck(_))) => {
                        *s.connected.lock().expect("stats") = true;
                        if *s.watching.lock().expect("stats") {
                            let _ = s.client.try_subscribe(format!("{LIVE}+"), QoS::AtMostOnce);
                        }
                    }
                    Ok(Event::Incoming(Packet::Publish(p))) => {
                        let id = p.topic.trim_start_matches(LIVE).to_string();
                        let mut seen = s.seen.lock().expect("stats");
                        match std::str::from_utf8(&p.payload).ok().and_then(|t| t.parse::<u64>().ok()) {
                            Some(at) if seen.len() < 10_000 => {
                                seen.insert(id, at);
                            }
                            _ => {
                                seen.remove(&id);
                            }
                        }
                    }
                    Err(_) => {
                        // offline: the number stays empty, try again later
                        *s.connected.lock().expect("stats") = false;
                        s.seen.lock().expect("stats").clear();
                        std::thread::sleep(Duration::from_secs(60));
                    }
                    _ => {}
                }
            }
        });
        me
    }

    pub fn announce(&self, count: bool) {
        if *self.connected.lock().expect("stats") {
            let payload = if count { now_ms().to_string() } else { String::new() };
            let _ = self.client.try_publish(format!("{LIVE}{}", self.id), QoS::AtMostOnce, true, payload);
        }
    }

    /// Blocks for a moment on the first call, so run it on its own thread
    pub fn online(&self, count: bool) -> Option<usize> {
        if !*self.connected.lock().expect("stats") {
            return None;
        }
        self.announce(count);
        let first = !std::mem::replace(&mut *self.watching.lock().expect("stats"), true);
        if first {
            let _ = self.client.try_subscribe(format!("{LIVE}+"), QoS::AtMostOnce);
            std::thread::sleep(Duration::from_millis(1500));
        }
        let mut seen = self.seen.lock().expect("stats");
        if !count {
            seen.remove(&self.id);
        }
        Some(seen.values().filter(|at| now_ms().abs_diff(**at) < 600_000).count())
    }
}
