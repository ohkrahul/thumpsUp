"""Pull the deck's images (→ WebP) and videos (→ small H.264 MP4, muted, plus a poster) into public/.
Usage: python scripts/extract-deck.py "<deck.pptx>" "<ffmpeg path>"
"""
import io, os, subprocess, sys, tempfile, zipfile
from PIL import Image

IMG = {  # deck media → site asset (max edge px)
    'image1.png': ('bg-lightning', 2400),
    'image2.png': ('kit-glass', 2000), 'image3.png': ('kit-open', 2000), 'image4.png': ('kit-option2', 1800),
    'image6.png': ('kit-crate-a', 1800), 'image5.jpeg': ('kit-crate-b', 1800),
    'image7.png': ('artist-daku', 700), 'image8.png': ('artist-mooz', 700), 'image9.png': ('mural-routes', 2000),
    'image12.png': ('venue-warehouse', 2000), 'image14.png': ('entry-tunnel-blue', 1400),
    'image15.png': ('entry-wristband', 1800), 'image16.png': ('entry-cooler', 2000), 'image17.png': ('entry-bolt-hunt', 1800),
    'image18.png': ('tesla-coil', 1600),
    'image22.png': ('perf-karan-aujla', 600), 'image23.png': ('perf-dabzee', 600),
    'image25.png': ('perf-dvk', 600), 'image24.png': ('perf-honey-singh', 600),
    'image28.jpeg': ('act-floor', 1600), 'image29.jpeg': ('act-reflex', 1600), 'image30.png': ('act-dodge', 1400),
    'image32.png': ('photo-infinite-wall', 1500),
    'image34.png': ('goodies-box', 1800), 'image33.png': ('goodies-jackets', 1800),
    'image35.jpeg': ('host-vj-gaelyn', 600), 'image36.jpeg': ('host-bani-j', 600), 'image37.jpeg': ('host-erika-packard', 600),
    'image38.jpeg': ('pf-hanumankind', 600), 'image39.jpeg': ('pf-reble', 600), 'image40.jpeg': ('pf-chaar-diwaari', 500),
    'image41.jpeg': ('pf-paal-dabba', 500), 'image42.jpeg': ('pf-tsumyoki', 500), 'image43.jpeg': ('pf-dhanji', 500),
    'image44.jpeg': ('pf-naam-sujal', 500), 'image45.jpeg': ('pf-lashcurry', 500), 'image46.jpeg': ('pf-siyaahi', 500),
    'image47.jpeg': ('pf-vichaar', 500), 'image48.jpeg': ('pf-99side', 500),
    'image51.jpeg': ('cr-funcho', 600), 'image50.jpeg': ('cr-vedang-raina', 600), 'image49.jpeg': ('cr-mumbaiker-nikhil', 600),
    'image52.jpeg': ('cr-anmol-raina', 600), 'image53.jpeg': ('cr-priyanka-kochhar', 600), 'image54.jpeg': ('cr-varun-sood', 600),
    'image55.jpeg': ('cr-robin-behl', 600), 'image56.png': ('cr-krishna-shroff', 600), 'image57.png': ('cr-danish-shetty', 600),
    'image58.png': ('cr-mustafa-ahmed', 600), 'image59.png': ('cr-akshada-patil', 600), 'image60.png': ('cr-rekha-kataria', 600),
    'image61.jpeg': ('cr-focused-indian', 600), 'image62.jpeg': ('cr-sidharth-sarfare', 600), 'image63.jpeg': ('cr-saurabh-ghadge', 600),
    'image64.jpeg': ('cr-just-neel-things', 600), 'image65.jpeg': ('cr-shubham-jadhav', 600), 'image66.jpeg': ('cr-shravan-kshirsagar', 600),
}
VID = {  # deck video → site asset
    'media1.mp4': 'reel-truck', 'media2.mp4': 'reel-building', 'media3.mp4': 'entry-tunnel',
    'media4.mp4': 'morph-1', 'media5.mp4': 'morph-2', 'media6.mp4': 'led-cube',
    'media7.mp4': 'act-run', 'media8.mp4': 'act-into', 'media9.mp4': 'act-dodge',
}

def main(pptx, ffmpeg):
    z = zipfile.ZipFile(pptx)
    for src, (name, edge) in IMG.items():
        im = Image.open(io.BytesIO(z.read('ppt/media/' + src))).convert('RGB')
        im.thumbnail((edge, edge))
        im.save(f'public/img/{name}.webp', 'WEBP', quality=80, method=6)
    print(len(IMG), 'images')
    with tempfile.TemporaryDirectory() as tmp:
        for src, name in VID.items():
            raw = os.path.join(tmp, src)
            open(raw, 'wb').write(z.read('ppt/media/' + src))
            out = f'public/video/{name}.mp4'
            # ≤ 1280 on the long edge, H.264 for every browser, no audio (they play muted), fast start
            vf = "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'"
            subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-i', raw, '-vf', vf, '-c:v', 'libx264', '-crf', '28',
                            '-preset', 'slow', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', out], check=True)
            subprocess.run([ffmpeg, '-y', '-loglevel', 'error', '-ss', '0.5', '-i', out, '-frames:v', '1', '-q:v', '4',
                            os.path.join(tmp, name + '.jpg')], check=True)
            Image.open(os.path.join(tmp, name + '.jpg')).save(f'public/video/{name}.webp', 'WEBP', quality=75)
            print(name, round(os.path.getsize(out) / 1e6, 1), 'MB')

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
