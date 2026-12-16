"""Generate all icon sizes from the 1024 master for Android + iOS + Web."""
import os
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # mvp/
MASTER = os.path.join(BASE, 'assets/icon-1024.png')
master = Image.open(MASTER)

def put(path, size):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    master.resize(size, Image.LANCZOS).save(path)

# ---- Android mipmap (ic_launcher.png / ic_launcher_round.png) ----
# adaptive: background #0A0E1A (values/ic_launcher_background.xml),
# foreground = pulse line only, scaled so it sits inside the safe zone.
ANDROID = {  # dpi -> (launcher px, foreground px)
    'mdpi':    (36,  66),
    'hdpi':    (72,  132),
    'xhdpi':   (96,  176),
    'xxhdpi':  (144, 264),
    'xxxhdpi': (192, 352),
}
for proj in ('android-standalone/res', 'android/app/src/main/res'):
    for bucket, (lp, fp) in ANDROID.items():
        for name in ('ic_launcher', 'ic_launcher_round'):
            put(os.path.join(BASE, proj, f'mipmap-{bucket}', f'{name}.png'), (lp, lp))
        put(os.path.join(BASE, proj, f'mipmap-{bucket}', 'ic_launcher_foreground.png'), (fp, fp))
print('android mipmap done')

# ---- iOS AppIcon.appiconset (full square icon, no round mask) ----
IOS = {
    'icon-20@2x.png': 40, 'icon-20@3x.png': 60,
    'icon-29@2x.png': 58, 'icon-29@3x.png': 87,
    'icon-40@2x.png': 80, 'icon-40@3x.png': 120,
    'icon-50@2x.png': 100,
    'icon-57@2x.png': 114,
    'icon-60@2x.png': 120, 'icon-60@3x.png': 180,
    'icon-1024.png': 1024,
}
for name, s in IOS.items():
    put(os.path.join(BASE, 'ios/App/App/Assets.xcassets/AppIcon.appiconset', name), (s, s))

# rewrite Contents.json to reference the new icon files
import json
ios_dir = os.path.join(BASE, 'ios/App/App/Assets.xcassets/AppIcon.appiconset')
entries = [
    ('icon-20@2x.png', 40, '20x20'), ('icon-20@3x.png', 60, '20x20'),
    ('icon-29@2x.png', 58, '29x29'), ('icon-29@3x.png', 87, '29x29'),
    ('icon-40@2x.png', 80, '40x40'), ('icon-40@3x.png', 120, '40x40'),
    ('icon-50@2x.png', 100, '50x50'),
    ('icon-57@2x.png', 114, '57x57'),
    ('icon-60@2x.png', 120, '60x60'), ('icon-60@3x.png', 180, '60x60'),
    ('icon-1024.png', 1024, '1024x1024'),
]
contents = {'images': [{'filename': n, 'idiom': 'universal', 'size': sz,
                        'scale': '@2x' if '@2x' in n else ('@3x' if '@3x' in n else '1x')}
                       for n, _, sz in entries],
           'info': {'author': 'xcode', 'version': 1}}
with open(os.path.join(ios_dir, 'Contents.json'), 'w') as f:
    json.dump(contents, f, indent=2)
# remove stale Capacitor default icon
stale = os.path.join(ios_dir, 'AppIcon-512@2x.png')
if os.path.exists(stale):
    os.remove(stale)
print('ios appicon done')

# ---- Web favicon / PWA ----
put(os.path.join(BASE, 'favicon.ico'), (64, 64))
put(os.path.join(BASE, 'src/favicon-192.png'), (192, 192))
put(os.path.join(BASE, 'src/apple-touch-icon.png'), (180, 180))
put(os.path.join(BASE, 'assets/pwa-icon-512.png'), (512, 512))
print('web icons done')
