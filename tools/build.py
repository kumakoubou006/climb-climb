"""src から1つの index.html を作る。フォントは使う文字だけに縮小して埋め込む"""
import re,base64,subprocess,pathlib,os,sys
R=pathlib.Path(__file__).resolve().parent.parent;S=R/'src';rd=lambda p:(S/p).read_text(encoding='utf-8')
src={k:rd(k) for k in ['index.tmpl.html','style.css','engine.js','host.js','art.js','audio.js','board.js','net.js','app.js']}
chars=set(''.join(src.values()))|{chr(c) for c in range(0x20,0x7f)}|{chr(c) for c in range(0x3041,0x3097)}|{chr(c) for c in range(0x30a1,0x30ff)}|set('、。「」・ー!?…〜−+×→⇄●▲■◆▼±¥々')
chars={c for c in chars if ord(c)>31};(R/'build').mkdir(exist_ok=True);(R/'build/chars.txt').write_text(''.join(sorted(chars)),encoding='utf-8')
css=''
for fam,f,w in [('Dela','delagothicone_DelaGothicOne-Regular.ttf','400 900'),('Zen','zenkakugothicnew_ZenKakuGothicNew-Bold.ttf','700'),('Zen','zenkakugothicnew_ZenKakuGothicNew-Black.ttf','900')]:
    o=R/'build'/(f+'.woff2');subprocess.run(['pyftsubset',str(R/'fonts'/f),'--text-file='+str(R/'build/chars.txt'),'--flavor=woff2','--output-file='+str(o),'--layout-features=kern,palt'],check=True)
    b=o.read_bytes();print(fam,w,len(b)//1024,'KB');css+='@font-face{font-family:"%s";font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format("woff2")}'%(fam,w,base64.b64encode(b).decode())
def mini(code,loader='js'):
    r=subprocess.run([str(R/'node_modules/.bin/esbuild'),'--minify-whitespace','--minify-syntax','--charset=utf8','--loader='+loader],input=code.encode(),capture_output=True,check=True);return r.stdout.decode().replace('</script','<\\/script')
h=src['index.tmpl.html']
for tag,val in {'/*FONTS*/':css,'/*CSS*/':mini(src['style.css'],'css'),'/*TRYSTERO*/':'/* Trystero (MIT) (c) Dan Motzenbecker / @noble/secp256k1 (MIT) (c) Paul Miller */'+(R/'build/trystero.js').read_text().replace('</script','<\\/script'),'/*ENGINE*/':mini(src['engine.js']),'/*HOST*/':mini(src['host.js']),'/*ART*/':mini(src['art.js']),'/*AUDIO*/':mini(src['audio.js']),'/*BOARD*/':mini(src['board.js']),'/*NET*/':mini(src['net.js']),'/*APP*/':mini(src['app.js'])}.items():
    assert tag in h,tag;h=h.replace(tag,val,1)
(R/'index.html').write_text(h,encoding='utf-8');print('index.html',len(h.encode())//1024,'KB')
