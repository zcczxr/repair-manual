"""
WeChat Message & Image Exporter (微信聊天导出工具)

导出一台电脑上微信所有的文字消息和图片，按联系人归档为 HTML。

安装依赖 (首次运行):
  pip install sqlcipher3

用法:
  python -X utf8 wechat_export.py               # 自动模式 (需要微信正在运行)
  python -X utf8 wechat_export.py --images-only  # 仅导出图片 (无需解密, 无需微信运行)
  python -X utf8 wechat_export.py --key HEX64    # 手动指定 64字符hex 密钥
  python -X utf8 wechat_export.py -o ./export    # 指定输出目录
  python -X utf8 wechat_export.py --wxid xxx     # 指定导出哪个微信用户
"""

import os, re, sys, hashlib, shutil, argparse, html
from pathlib import Path
from datetime import datetime, timedelta
from typing import Optional

# ---------------------------------------------------------------------------
# 1. 自动定位微信数据目录
# ---------------------------------------------------------------------------

def find_wechat_data_dir() -> Path:
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER,
                            r"SOFTWARE\Tencent\WeChat") as key:
            path, _ = winreg.QueryValueEx(key, "FileStorePath")
            if path:
                return Path(path)
    except Exception:
        pass
    for p in [Path.home() / "Documents" / "WeChat Files",
              Path.home() / "文档" / "WeChat Files"]:
        if p.exists():
            return p
    raise FileNotFoundError("未找到微信数据目录，请用 --data-dir 指定")

def find_wxid_dirs(data_dir: Path) -> list[Path]:
    return sorted(d for d in data_dir.iterdir()
                  if d.is_dir() and d.name.startswith("wxid_"))

# ---------------------------------------------------------------------------
# 2. 数据库解密密钥提取
# ---------------------------------------------------------------------------

def derive_key(wxid: str, length: int = 7) -> bytes:
    """MD5(wxid) 取前 length 字节 (旧版微信)"""
    return hashlib.md5(wxid.encode()).digest()[:length]

def get_key_from_process_memory(wxid: str) -> Optional[bytes]:
    """从正在运行的 WeChat 进程内存中搜索数据库密钥"""
    import ctypes
    kernel32 = ctypes.windll.kernel32
    psapi = ctypes.windll.psapi

    pid_list = (ctypes.c_ulong * 4096)()
    needed = ctypes.c_ulong()
    if not psapi.EnumProcesses(pid_list, ctypes.sizeof(pid_list),
                                ctypes.byref(needed)):
        return None

    n_procs = needed.value // ctypes.sizeof(ctypes.c_ulong)
    target_pid = 0

    for i in range(n_procs):
        pid = pid_list[i]
        if not pid:
            continue
        h = kernel32.OpenProcess(0x0410, 0, pid)
        if not h:
            continue
        name = (ctypes.c_char * 260)()
        psapi.GetModuleBaseNameA(h, None, name, 260)
        kernel32.CloseHandle(h)
        if name.value and b'WeChat' in name.value:
            target_pid = pid
            break

    if not target_pid:
        return None

    h = kernel32.OpenProcess(0x0010 | 0x0020, 0, target_pid)
    if not h:
        return None

    try:
        header = bytes(18 * ctypes.sizeof(ctypes.c_ulonglong()))
        addr = 0
        while addr < 0x7FFFFFFF0000:
            mbi = ctypes.create_string_buffer(len(header))
            if not kernel32.VirtualQueryEx(h, addr, mbi, len(mbi)):
                break
            info = ctypes.cast(mbi, ctypes.POINTER(
                ctypes.c_ulonglong * 18)).contents
            region_size = info[7]
            state = info[9]
            protect = info[10]

            if state == 0x1000 and protect & 0x04 and region_size <= 4*1024*1024:
                buf = ctypes.create_string_buffer(region_size)
                read = ctypes.c_size_t()
                if kernel32.ReadProcessMemory(h, addr, buf, region_size,
                                               ctypes.byref(read)):
                    data = buf.raw[:read.value]
                    # 搜索可能的密钥 (64 hex chars = 32 bytes)
                    for key_str in re.findall(b'[0-9a-f]{64}', data):
                        try:
                            return bytes.fromhex(key_str.decode())
                        except ValueError:
                            continue
            addr += region_size
    finally:
        kernel32.CloseHandle(h)
    return None

def try_decrypt(db_path: Path, key: bytes) -> Optional["sqlcipher3.Connection"]:
    import sqlcipher3
    configs = [
        (4000,  0, 0, 4096),
        (64000, 2, 1, 4096),
        (64000, 3, 1, 4096),
        (4000,  3, 1, 4096),
        (4000,  0, 0, 1024),
    ]
    for kdf_iter, hmac, kdf, page in configs:
        try:
            conn = sqlcipher3.connect(f"file:{db_path}?mode=ro", uri=True)
            conn.execute(f"PRAGMA key = x'{key.hex()}'")
            conn.execute(f"PRAGMA cipher_page_size = {page}")
            conn.execute(f"PRAGMA kdf_iter = {kdf_iter}")
            conn.execute(f"PRAGMA cipher_hmac_algorithm = {hmac}")
            conn.execute(f"PRAGMA cipher_kdf_algorithm = {kdf}")
            conn.execute("SELECT count(*) FROM sqlite_master").fetchone()
            return conn
        except Exception:
            try: conn.close()
            except: pass
    return None

def get_decryption_key(wxid_dir: Path, wxid: str,
                       manual_key: Optional[str] = None) -> Optional[bytes]:
    """多方式获取数据库密钥"""
    if manual_key:
        return bytes.fromhex(manual_key)

    # 方式1: 从运行中的进程内存获取 (支持新版微信)
    key = get_key_from_process_memory(wxid)
    if key:
        return key

    # 方式2: 旧版 MD5 派生 (v3.6 及以下)
    for length in [7, 16]:
        key = derive_key(wxid, length)
        db_path = wxid_dir / "Msg" / "Multi"
        dbs = sorted(db_path.glob("MSG*.db")) if db_path.exists() else []
        dbs += sorted((wxid_dir / "Msg").glob("MicroMsg.db"))
        if dbs and try_decrypt(dbs[-1], key):
            return key

    return None

# ---------------------------------------------------------------------------
# 3. 读取消息
# ---------------------------------------------------------------------------

MSG_QUERY = """
SELECT m.CreateTime, m.MsgSvrID, m.StrTalker, m.Type, m.StrContent, m.ImgPath,
       c.NickName, c.Remark, c.Alias
FROM MSG m LEFT JOIN Contact c ON m.StrTalker = c.UserName
ORDER BY m.StrTalker, m.CreateTime
"""
MSG_QUERY_FALLBACK = """
SELECT CreateTime, MsgSvrID, StrTalker, Type, StrContent, ImgPath
FROM MSG ORDER BY StrTalker, CreateTime
"""

MSG_TYPE_TEXT = 1
MSG_TYPE_IMAGE = 3
MSG_TYPE_SYSTEM = 10000

def read_msgs(conn) -> list:
    for q in [MSG_QUERY, MSG_QUERY_FALLBACK]:
        try:
            c = conn.execute(q)
            cols = [d[0] for d in c.description]
            return [dict(zip(cols, r)) for r in c.fetchall()]
        except Exception:
            pass
    return []

def wx_ts_to_dt(ts: int) -> datetime:
    if ts > 1e10:
        return datetime(1970, 1, 1) + timedelta(seconds=ts / 1e6)
    return datetime.fromtimestamp(ts)

# ---------------------------------------------------------------------------
# 4. 图片处理
# ---------------------------------------------------------------------------

def is_date_dir(d: Path) -> bool:
    return d.is_dir() and d.name != "Thumb" and len(d.name) >= 4 and d.name[:4].isdigit()

def find_image(img_path: str, wxid_dir: Path) -> Optional[Path]:
    base = wxid_dir / "FileStorage" / "Image"
    if not base.exists():
        return None
    candidates = [
        base / img_path, base / f"{img_path}.dat",
        base / "Thumb" / img_path, base / "Thumb" / f"{img_path}.dat",
    ]
    for ym in base.iterdir():
        if is_date_dir(ym):
            candidates.append(ym / img_path)
            candidates.append(ym / f"{img_path}.dat")
    for c in candidates:
        if c and c.exists() and c.stat().st_size > 100:
            return c
    return None

def decode_dat(src: Path, dst: Path) -> bool:
    try:
        data = src.read_bytes()
        if len(data) < 4:
            return False
        # 已解密
        if data[0] == 0xFF and data[1] == 0xD8:
            dst.write_bytes(data); return True
        # XOR 0xFF
        k = data[0] ^ 0xFF
        dec = bytes(b ^ k for b in data)
        if dec[:2] in (b'\xFF\xD8', b'\x89\x50', b'\x47\x49'):
            dst.write_bytes(dec); return True
        # 穷举
        for kg in range(256):
            if kg == k: continue
            hdr = bytes(b ^ kg for b in data[:20])
            if hdr[:2] == b'\xFF\xD8' or hdr[:8] == b'\x89PNG' or hdr[:6] == b'GIF89':
                dst.write_bytes(bytes(b ^ kg for b in data)); return True
        return False
    except Exception:
        return False

# ---------------------------------------------------------------------------
# 5. 导出 HTML
# ---------------------------------------------------------------------------

def export_html(msgs: list, img_dir: Path, wxid_dir: Path, out_dir: Path):
    convs: dict[str, list] = {}
    for m in msgs:
        convs.setdefault(m.get("StrTalker", "unknown"), []).append(m)

    links = []
    for talker, mlist in convs.items():
        nick = str(mlist[0].get("NickName") or mlist[0].get("Remark") or talker)
        sn = re.sub(r'[\\/:*?"<>|]', '_', nick)
        hp = out_dir / f"{sn}_{talker[:8]}.html"

        with open(hp, "w", encoding="utf-8") as f:
            f.write(f"""<!DOCTYPE html><meta charset="utf-8">
<html><head><title>{html.escape(nick)}</title>
<style>
body{{font-family:-apple-system,sans-serif;max-width:800px;margin:20px auto;padding:0 10px}}
.msg{{padding:8px 12px;margin:6px 0;border-radius:8px}}
.text{{background:#f0f0f5}}
.image img{{max-width:400px;max-height:400px;border-radius:6px;cursor:pointer}}
.time{{font-size:12px;color:#999}}
.system{{background:#f9f9f9;color:#666;font-size:13px;text-align:center}}
</style></head><body><h2>{html.escape(nick)}</h2><hr>
""")
            for m in mlist:
                ts = wx_ts_to_dt(m.get("CreateTime", 0))
                ts_s = ts.strftime("%Y-%m-%d %H:%M:%S")
                mt = m.get("Type", 0)
                txt = m.get("StrContent", "")
                imp = m.get("ImgPath", "")

                if mt == MSG_TYPE_TEXT and txt:
                    f.write(f'<div class="msg text"><div class="time">{ts_s}</div>{html.escape(txt)}</div>\n')
                elif mt == MSG_TYPE_IMAGE and imp:
                    src = find_image(imp, wxid_dir)
                    if src:
                        sid = m.get("MsgSvrID", "img")
                        oi = img_dir / f"{sid}.jpg"
                        if src.suffix == ".dat":
                            if not decode_dat(src, oi):
                                oi = img_dir / f"{sid}{src.suffix}"
                                shutil.copy2(src, oi)
                        else:
                            oi = img_dir / f"{sid}{src.suffix or '.jpg'}"
                            shutil.copy2(src, oi)
                        f.write(f'<div class="msg image"><div class="time">{ts_s}</div><a href="images/{oi.name}" target="_blank"><img src="images/{oi.name}"></a></div>\n')
                    else:
                        f.write(f'<div class="msg text"><div class="time">{ts_s}</div>[图片: {imp}]</div>\n')
                elif mt == MSG_TYPE_SYSTEM and txt:
                    f.write(f'<div class="msg system"><div class="time">{ts_s}</div>{html.escape(str(txt))}</div>\n')
            f.write("</body></html>\n")
        links.append((nick, hp.name))

    with open(out_dir / "index.html", "w", encoding="utf-8") as f:
        f.write("""<!DOCTYPE html><meta charset="utf-8"><html><head><title>微信导出</title>
<style>body{font-family:-apple-system,sans-serif;max-width:600px;margin:20px auto}li{padding:4px 0}</style>
</head><body><h2>微信聊天记录导出</h2><ul>\n""")
        for n, fn in sorted(links, key=lambda x: x[0]):
            f.write(f'<li><a href="{html.escape(fn)}">{html.escape(n)}</a></li>\n')
        f.write("</ul></body></html>\n")
    print(f"  [-] 导出 {len(links)} 个联系人")

# ---------------------------------------------------------------------------
# 6. 图片批量导出 (无需解密)
# ---------------------------------------------------------------------------

def export_images_batch(wxid_dir: Path, out_dir: Path):
    img_base = wxid_dir / "FileStorage" / "Image"
    if not img_base.exists():
        print("[!] 没有图片目录"); return

    img_out = out_dir / "images"
    img_out.mkdir(parents=True, exist_ok=True)
    count = 0

    for ym_dir in sorted(img_base.iterdir()):
        if not is_date_dir(ym_dir):
            continue
        for file in ym_dir.iterdir():
            if file.is_file() and file.stat().st_size > 100:
                out = img_out / f"{ym_dir.name}_{file.name}"
                if file.suffix == ".dat":
                    decode_dat(file, out.with_suffix(".jpg"))
                else:
                    shutil.copy2(file, out)
                count += 1
                if count % 100 == 0:
                    print(f"  [-] 已导出 {count} 张图片")

    print(f"  [-] 共导出 {count} 张图片")

# ---------------------------------------------------------------------------
# 7. 主流程
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        description="微信聊天导出工具 - 导出文字消息和图片为 HTML")
    parser.add_argument("--key", help="数据库解密密钥 (64位hex, 从微信内存中获取)")
    parser.add_argument("--data-dir", help="微信数据目录 (默认自动查找)")
    parser.add_argument("--output", "-o", default="./wechat_export", help="导出目录")
    parser.add_argument("--wxid", help="指定微信用户 (默认第一个)")
    parser.add_argument("--images-only", action="store_true",
                        help="仅导出图片 (无需数据库解密)")
    args = parser.parse_args()

    # 数据目录
    data_dir = Path(args.data_dir) if args.data_dir else find_wechat_data_dir()
    if not data_dir.exists():
        print(f"[!] 目录不存在: {data_dir}"); sys.exit(1)
    print(f"[*] 微信目录: {data_dir}")

    # 用户
    wxid_dirs = find_wxid_dirs(data_dir)
    if not wxid_dirs:
        print("[!] 未找到用户"); sys.exit(1)
    target = (next((d for d in wxid_dirs if d.name == args.wxid), None)
              if args.wxid else wxid_dirs[0])
    if not target:
        print(f"[!] 未找到: {args.wxid}"); sys.exit(1)
    if len(wxid_dirs) > 1:
        print(f"    多用户, 使用: {target.name}")

    wxid = target.name
    print(f"[*] 用户: {wxid}")

    out_dir = Path(args.output)
    out_dir.mkdir(parents=True, exist_ok=True)

    # 仅图片
    if args.images_only:
        export_images_batch(target, out_dir)
        return

    # 消息数据库
    msg_dir = target / "Msg" / "Multi"
    db_files = sorted(msg_dir.glob("MSG*.db")) if msg_dir.exists() else []
    if not db_files:
        db_files = sorted((target / "Msg").glob("MicroMsg.db"))
    if not db_files:
        print("[!] 未找到数据库，尝试 --images-only 仅导出图片"); sys.exit(1)

    latest_db = db_files[-1]
    sz_mb = latest_db.stat().st_size / 1024 / 1024
    print(f"[*] 数据库: {latest_db.name} ({sz_mb:.1f} MB) {len(db_files)} 个文件")

    # 密钥
    key = get_decryption_key(target, wxid, args.key)
    if not key:
        print("[!] 无法获取解密密钥")
        print("    方法1: 打开微信 (保持运行) 后再次执行此脚本")
        print("    方法2: 用 Process Explorer 搜索 WeChat.exe 内存, 找 64位hex 值")
        print("           python wechat_export.py --key <64位hex>")
        print("    方法3: python wechat_export.py --images-only 仅导出图片")
        sys.exit(1)
    print(f"[*] 密钥: {key.hex()[:16]}... ({len(key)} 字节)")

    # 解密
    try:
        import sqlcipher3
    except ImportError:
        print("[!] 请先安装: pip install sqlcipher3"); sys.exit(1)

    conn = try_decrypt(latest_db, key)
    if not conn:
        print("[!] 解密失败，密钥不正确或微信版本不兼容")
        sys.exit(1)
    print("[*] 解密成功")

    # 读取消息
    msgs = read_msgs(conn)
    conn.close()
    print(f"[*] 共 {len(msgs)} 条消息")
    if not msgs:
        print("[!] 无消息"); sys.exit(1)

    # 导出
    img_dir = out_dir / "images"
    img_dir.mkdir(exist_ok=True)
    export_html(msgs, img_dir, target, out_dir)

    t = sum(1 for m in msgs if m.get("Type") == MSG_TYPE_TEXT)
    im = sum(1 for m in msgs if m.get("Type") == MSG_TYPE_IMAGE)
    print(f"[*] 文字: {t} | 图片: {im}")
    print(f"[*] 输出: {out_dir.resolve()}")
    print(f"[*] 打开 {out_dir / 'index.html'} 查看所有联系人")

if __name__ == "__main__":
    main()
