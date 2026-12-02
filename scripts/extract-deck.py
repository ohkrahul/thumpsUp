"""Pull the deck's images (→ WebP) and videos (→ small H.264 MP4, muted, plus a poster) into public/.
Usage: python scripts/extract-deck.py "<deck.pptx>" "<ffmpeg path>" [asset names to pull only those]
"""
import io, os, subprocess, sys, tempfile, zipfile
from PIL import Image

IMG = {  # deck media → site asset (max edge px). Numbering of "Thums Up Launch Event (3).pptx" (2 Dec, 75 slides).
    'image1.png': ('bg-lightning', 2400), 'image2.png': ('kv-be-the-first', 1920), 'image3.png': ('kit-open', 2000),
    'image4.png': ('kit-option2', 1800), 'image5.jpeg': ('kit-crate-vip', 1800), 'image6.png': ('artist-daku', 700),
    'image7.png': ('artist-mooz', 700), 'image8.png': ('storm-builds', 1800), 'image9.png': ('mural-routes', 2000),
    'image11.jpeg': ('mural-sion', 1200), 'image14.jpeg': ('mural-sassoon', 900), 'image18.jpeg': ('venue-mukesh-mills', 1600),
    'image19.jpeg': ('venue-famous-studios', 1600), 'image20.jpeg': ('venue-richardson-cruddas', 1600), 'image21.jpeg': ('venue-nesco', 1600),
    'image22.png': ('reg-desk', 2000), 'image23.png': ('venue-setup', 2000), 'image24.png': ('look-cooler', 1800),
    'image25.png': ('look-cage', 1400), 'image26.png': ('look-bike', 1400), 'image27.png': ('look-chains', 1800),
    'image28.png': ('entry-cooler', 2000), 'image30.png': ('entry-tunnel-blue', 1400), 'image32.png': ('entry-wristband', 1800),
    'image33.png': ('entry-bolt-hunt', 1800), 'image34.png': ('tesla-coil', 1600), 'image35.jpeg': ('coil-ref-singapore', 900),
    'image37.png': ('photo-infinite-wall', 1500), 'image44.jpeg': ('act-floor', 1600), 'image45.jpeg': ('act-reflex', 1600),
    'image46.png': ('act-dodge', 1400), 'image48.png': ('act-rc', 1400), 'image49.png': ('reveal-adrenaline', 2000),
    'image50.png': ('reveal-stunts', 2000), 'image51.png': ('reveal-opening', 2000), 'image52.png': ('reveal-film', 2000),
    'image53.png': ('goodies-miniatures', 1800), 'image54.png': ('goodies-jackets', 1800), 'image55.jpeg': ('goodies-bottles', 1800),
    'image56.jpeg': ('cr-vedang-raina', 600), 'image57.png': ('cr-suhana-khan', 600), 'image58.png': ('cr-khushi-kapoor', 600),
    'image59.jpeg': ('cr-shanaya-kapoor', 600), 'image60.png': ('cr-abhay-verma', 600), 'image61.jpeg': ('cr-mumbaiker-nikhil', 600),
    'image62.jpeg': ('cr-funcho', 600), 'image63.png': ('cr-abhimanyu', 600), 'image64.jpeg': ('host-vj-gaelyn', 600),
    'image65.jpeg': ('host-bani-j', 600), 'image66.jpeg': ('host-erika-packard', 600), 'image67.jpeg': ('cr-anmol-raina', 600),
    'image68.jpeg': ('cr-priyanka-kochhar', 600), 'image69.jpeg': ('cr-varun-sood', 600), 'image70.jpeg': ('cr-robin-behl', 600),
    'image71.png': ('cr-krishna-shroff', 600), 'image72.png': ('cr-danish-shetty', 600), 'image73.png': ('cr-mustafa-ahmed', 600),
    'image74.png': ('cr-akshada-patil', 600), 'image75.png': ('cr-rekha-kataria', 600), 'image76.jpeg': ('cr-focused-indian', 600),
    'image77.jpeg': ('cr-sidharth-sarfare', 600), 'image78.jpeg': ('cr-saurabh-ghadge', 600), 'image79.jpeg': ('cr-just-neel-things', 600),
    'image80.jpeg': ('cr-shubham-jadhav', 600), 'image81.jpeg': ('cr-shravan-kshirsagar', 600), 'image82.png': ('cr-aashna-shroff', 600),
    'image83.png': ('cr-barkha-singh', 600), 'image84.png': ('cr-taneesho', 600), 'image85.png': ('cr-tarini-shah', 600),
    'image86.png': ('cr-sakshi-shivdasani', 600), 'image87.png': ('cr-naina-bee', 600),
}
VID = {  # deck video → site asset
    'media1.mp4': 'reel-building', 'media2.mp4': 'daku-bottles', 'media3.mp4': 'daku-present',
    'media4.mp4': 'mural-chapel-road', 'media5.mp4': 'entry-tunnel', 'media6.mp4': 'act-into',
    'media7.mp4': 'morph-race', 'media8.mp4': 'act-drift', 'media9.mp4': 'perf-dvk',
    'media10.mp4': 'perf-dabzee', 'media11.mp4': 'perf-kings-united', 'media12.mp4': 'perf-vixens',
    'media13.mp4': 'act-run', 'media14.mp4': 'act-dodge',
}
CROP = {'morph-race': 'crop=1920:824:0:128,'}  # letterbox bars off the race ad
POSTER_AT = {'perf-dvk': 30, 'perf-dabzee': 20, 'perf-kings-united': 30, 'perf-vixens': 3}  # seconds; else 0.5 (dark or blurred there)

def main(pptx, ffmpeg, only=()):
    z = zipfile.ZipFile(pptx)
    for src, (name, edge) in IMG.items():
        if only and name not in only:
            continue
        im = Image.open(io.BytesIO(z.read('ppt/media/' + src))).convert('RGB')
        im.thumbnail((edge, edge))
        im.save(f'public/img/{name}.webp', 'WEBP', quality=80, method=6)
    print(len(only) or len(IMG), 'images (or fewer)')
    with tempfile.TemporaryDirectory() as tmp:
        for src, name in VID.items():
            if only and name not in only:
                continue
            raw = os.path.join(tmp, src)
            open(raw, 'wb').write(z.read('ppt/media/' + src))
            out = f'public/video/{name}.mp4'
            # ≤ 1280 on the long edge, H.264 for every browser, no audio (they play muted), fast start
            vf = CROP.get(name, '') + "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'"
            subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-i', raw, '-vf', vf, '-c:v', 'libx264', '-crf', '28',
                            '-preset', 'slow', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', out], check=True)
            subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-ss', str(POSTER_AT.get(name, 0.5)), '-i', out, '-frames:v', '1', '-q:v', '4',
                            os.path.join(tmp, name + '.jpg')], check=True)
            Image.open(os.path.join(tmp, name + '.jpg')).save(f'public/video/{name}.webp', 'WEBP', quality=75)
            print(name, round(os.path.getsize(out) / 1e6, 1), 'MB')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], set(sys.argv[3:]))
