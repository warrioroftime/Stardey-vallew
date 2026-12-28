"""Exporta os desenhos do jogo para o Godot: python versao-idle/exportar/servidor.py e abra http://127.0.0.1:5190/versao-idle/exportar/ """
import http.server, os, sys, base64
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); os.chdir(RAIZ)
class S(http.server.SimpleHTTPRequestHandler):
    def do_POST(s):
        nome = os.path.basename(s.path); d = s.rfile.read(int(s.headers['Content-Length']))
        if nome.endswith('.png'): p, d = 'imagens', base64.b64decode(d.split(b',')[1])
        elif nome.endswith('.fnt'): p = 'imagens'
        elif nome.endswith('.json'): p = 'dados'
        else: s.send_error(400); return
        open(os.path.join(RAIZ, p, nome), 'wb').write(d); s.send_response(200); s.end_headers(); s.wfile.write(b'ok')
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 5190), S).serve_forever()
