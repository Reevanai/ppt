# Builds index.html: one self-contained file (code, fonts and speaker notes inlined) that runs offline in Chrome.
import base64, json, subprocess, pathlib
root = pathlib.Path(__file__).parent
src = root / 'src'
subprocess.run(['npx', 'esbuild', 'src/main.js', '--bundle', '--minify', '--format=iife', '--jsx=automatic', '--define:process.env.NODE_ENV="production"', '--outfile=bundle.js'], cwd=root, check=True)
fonts = [('Overpass', 'overpass', 300), ('Overpass', 'overpass', 700), ('Urbanist', 'urbanist', 500),
         ('Urbanist', 'urbanist', 600), ('Urbanist', 'urbanist', 700), ('Overpass Mono', 'overpass-mono', 500)]
css = ''
for fam, pkg, w in fonts:
    f = root / f'node_modules/@fontsource/{pkg}/files/{pkg}-latin-{w}-normal.woff2'
    b = base64.b64encode(f.read_bytes()).decode()
    css += f"@font-face{{font-family:'{fam}';font-weight:{w};font-style:normal;font-display:block;src:url(data:font/woff2;base64,{b}) format('woff2')}}\n"
html = (src / 'template.html').read_text()
notes = json.dumps(json.load(open(src / 'notes.json')), ensure_ascii=False).replace('</', '<\\/')
bundle = (root / 'bundle.js').read_text().replace('</script', '<\\/script')
html = html.replace('/*FONTS*/', css).replace('/*NOTES*/', notes).replace('/*BUNDLE*/', bundle)
out = root / 'index.html'
out.write_text(html)
print(out, round(len(html) / 1024), 'KB')
