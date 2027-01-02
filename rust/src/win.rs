// The few Windows calls the app needs; other systems (development) get harmless stand-ins
#[cfg(windows)]
mod imp {
    use windows_sys::Win32::Foundation::{POINT, RECT};
    use windows_sys::Win32::Graphics::Gdi::*;
    use windows_sys::Win32::System::Diagnostics::Debug::MessageBeep;
    use windows_sys::Win32::System::Power::{SetThreadExecutionState, ES_CONTINUOUS, ES_DISPLAY_REQUIRED};
    use windows_sys::Win32::System::SystemInformation::GetTickCount;
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetAsyncKeyState, GetLastInputInfo, LASTINPUTINFO};
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetCursorPos, SetWindowDisplayAffinity};

    pub fn cursor() -> Option<(f64, f64)> {
        let mut p = POINT { x: 0, y: 0 };
        (unsafe { GetCursorPos(&mut p) } != 0).then_some((p.x as f64, p.y as f64))
    }
    pub fn mouse_down() -> bool {
        unsafe { GetAsyncKeyState(1) < 0 }
    }
    pub fn idle_seconds() -> u64 {
        let mut i = LASTINPUTINFO { cbSize: std::mem::size_of::<LASTINPUTINFO>() as u32, dwTime: 0 };
        unsafe {
            if GetLastInputInfo(&mut i) == 0 {
                return 0;
            }
            u64::from(GetTickCount().wrapping_sub(i.dwTime)) / 1000
        }
    }
    /// Work area (screen without the taskbar) of the monitor at this point: x, y, width, height
    pub fn work_area(x: i32, y: i32) -> Option<(i32, i32, i32, i32)> {
        unsafe {
            let m = MonitorFromPoint(POINT { x, y }, MONITOR_DEFAULTTONEAREST);
            let mut i: MONITORINFO = std::mem::zeroed();
            i.cbSize = std::mem::size_of::<MONITORINFO>() as u32;
            let r: RECT = (GetMonitorInfoW(m, &mut i) != 0).then_some(i.rcWork)?;
            Some((r.left, r.top, r.right - r.left, r.bottom - r.top))
        }
    }
    pub fn awake(on: bool) {
        unsafe { SetThreadExecutionState(if on { ES_CONTINUOUS | ES_DISPLAY_REQUIRED } else { ES_CONTINUOUS }) };
    }
    pub fn no_capture(hwnd: isize, on: bool) {
        unsafe { SetWindowDisplayAffinity(hwnd as _, if on { 0x11 } else { 0 }) };
    }
    pub fn beep() {
        unsafe { MessageBeep(0) };
    }
    pub fn pixel_at_cursor() -> Option<String> {
        let (x, y) = cursor()?;
        unsafe {
            let dc = GetDC(std::ptr::null_mut());
            let c = GetPixel(dc, x as i32, y as i32);
            ReleaseDC(std::ptr::null_mut(), dc);
            (c != 0xFFFF_FFFF).then(|| format!("#{:02x}{:02x}{:02x}", c & 255, (c >> 8) & 255, (c >> 16) & 255))
        }
    }
}

#[cfg(not(windows))]
mod imp {
    pub fn cursor() -> Option<(f64, f64)> {
        None
    }
    pub fn mouse_down() -> bool {
        false
    }
    pub fn idle_seconds() -> u64 {
        0
    }
    pub fn work_area(_: i32, _: i32) -> Option<(i32, i32, i32, i32)> {
        None
    }
    pub fn awake(_: bool) {}
    pub fn no_capture(_: isize, _: bool) {}
    pub fn beep() {}
    pub fn pixel_at_cursor() -> Option<String> {
        None
    }
}

pub use imp::*;
