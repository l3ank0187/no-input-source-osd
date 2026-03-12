# No Input Source OSD

GNOME Shell extension สำหรับปิด popup ที่โผล่กลางจอตอนสลับภาษา (เช่น EN ↔ TH)

## ปัญหา

เวลากด `Super+Space` สลับภาษา GNOME Shell จะแสดง `InputSourcePopup` กลางจอพร้อม delay ที่น่ารำคาญ และไม่มี setting ให้ปิดได้

## วิธีการทำงาน

GNOME Shell (`keyboard.js`) ลงทะเบียน keybinding `switch-input-source` ตอน constructor ด้วย `.bind(this)` ทำให้ monkey-patch ไม่ได้ผล extension นี้จึง:

1. ลบ keybinding เดิม (`switch-input-source` และ `switch-input-source-backward`)
2. ลงทะเบียนใหม่ด้วย handler ที่เรียก `activate(false)` ตรงๆ — สลับภาษาเงียบๆ ไม่มี popup ไม่มี delay
3. คืนค่า keybinding เดิมเมื่อปิด extension

## รองรับ

| GNOME Shell | Ubuntu | Format |
|---|---|---|
| 42 – 44 | 22.04 – 23.10 | Legacy (`imports.gi`) |
| 45 – 46 | 24.04+ | ESM (`import`) |

## ติดตั้ง

```bash
git clone https://github.com/l3ank0187/no-input-source-osd.git \
  ~/.local/share/gnome-shell/extensions/no-input-source-osd@local

gsettings set org.gnome.shell disable-user-extensions false
gnome-extensions enable no-input-source-osd@local
```

จากนั้น restart GNOME Shell:
- **X11**: กด `Alt+F2` → พิมพ์ `r` → Enter
- **Wayland**: Log out แล้ว log in ใหม่

## แก้ปัญหา

ถ้า popup กลับมาโผล่อีก ให้เช็คว่า user extensions ยังเปิดอยู่:

```bash
gsettings get org.gnome.shell disable-user-extensions
# ต้องได้ 'false'
```

เช็คสถานะ extension:

```bash
gnome-extensions show no-input-source-osd@local
# State ต้องเป็น ACTIVE
```
