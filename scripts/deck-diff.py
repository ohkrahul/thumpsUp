"""Diff two .pptx decks slide by slide: text and media (matched by content hash).
Usage: python scripts/deck-diff.py "<last applied deck>.pptx" "<new download>.pptx"
"""
import difflib, hashlib, posixpath, re, sys, zipfile
from pptx import Presentation


def shape_text(shapes):
    for sh in shapes:
        if sh.shape_type == 6:  # group
            yield from shape_text(sh.shapes)
        if sh.has_text_frame:
            t = ' '.join(p.text.strip() for p in sh.text_frame.paragraphs if p.text.strip())
            if t:
                yield t
        if getattr(sh, 'has_table', False) and sh.has_table:
            for row in sh.table.rows:
                yield ' | '.join(c.text.strip() for c in row.cells)


def load(path):
    z = zipfile.ZipFile(path)
    sha = {n: hashlib.sha1(z.read(n)).hexdigest()[:10] for n in z.namelist() if n.startswith('ppt/media/')}
    prs = Presentation(path)
    slides = []
    for i, s in enumerate(prs.slides, 1):
        part = s.part.partname.lstrip('/')
        rels = z.read(posixpath.join(posixpath.dirname(part), '_rels', posixpath.basename(part) + '.rels')).decode()
        media = []
        for tgt in re.findall(r'Target="([^"]+)"', rels):
            full = posixpath.normpath(posixpath.join(posixpath.dirname(part), tgt))
            if full in sha and (full, sha[full]) not in media:
                media.append((full.split('/')[-1], sha[full]))
        notes = s.notes_slide.notes_text_frame.text.strip() if s.has_notes_slide else ''
        slides.append({'n': i, 'text': list(shape_text(s.shapes)), 'media': media, 'notes': notes,
                       'hidden': s._element.get('show') == '0'})
    return slides, sha


def main(old_p, new_p):
    old, old_sha = load(old_p)
    new, new_sha = load(new_p)
    print(f'OLD {len(old)} slides, {len(old_sha)} media | NEW {len(new)} slides, {len(new_sha)} media\n')
    old_by_hash = {h: n.split('/')[-1] for n, h in old_sha.items()}

    def key(s):
        return '\n'.join(s['text'])

    used = set()
    for s in new:
        # best old match: text similarity + shared media
        best, score = None, 0
        for o in old:
            r = difflib.SequenceMatcher(None, key(o), key(s)).ratio()
            shared = len({h for _, h in o['media']} & {h for _, h in s['media']})
            sc = r + 0.3 * shared
            if sc > score:
                best, score = o, sc
        tag = f'NEW {s["n"]:>2}' + (' [HIDDEN]' if s['hidden'] else '')
        if best is None or score < 0.35:
            print(f'=== {tag}  <- brand-new slide')
            for t in s['text']:
                print(f'   + {t}')
            for name, h in s['media']:
                print(f'   + media {name} ({"was " + old_by_hash[h] if h in old_by_hash else "NEW FILE"})')
            print()
            continue
        used.add(best['n'])
        tdiff = [l for l in difflib.unified_diff(best['text'], s['text'], lineterm='', n=0)
                 if l[:1] in '+-' and not l.startswith(('+++', '---'))]
        oh, nh = {h for _, h in best['media']}, {h for _, h in s['media']}
        added = [(n, h) for n, h in s['media'] if h not in oh]
        removed = [(n, h) for n, h in best['media'] if h not in nh]
        moved = ' (MOVED)' if best['n'] != s['n'] else ''
        if not tdiff and not added and not removed and best['notes'] == s['notes'] and best['hidden'] == s['hidden']:
            print(f'=== {tag}  = OLD {best["n"]}{moved}  unchanged')
            continue
        print(f'=== {tag}  ~ OLD {best["n"]}{moved}  (match {score:.2f})' + (' hidden-state changed' if best['hidden'] != s['hidden'] else ''))
        for l in tdiff:
            print(f'   {l}')
        for name, h in added:
            print(f'   + media {name} ({"was " + old_by_hash[h] if h in old_by_hash else "NEW FILE"})')
        for name, h in removed:
            print(f'   - media {name}')
        if best['notes'] != s['notes']:
            print(f'   notes: {best["notes"][:200]!r} -> {s["notes"][:200]!r}')
        print()
    gone = [o for o in old if o['n'] not in used]
    for o in gone:
        print(f'=== OLD {o["n"]} has no clear match in NEW (removed or rewritten): {key(o)[:150]!r}')


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main(sys.argv[1], sys.argv[2])
