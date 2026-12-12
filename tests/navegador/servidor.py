"""tests/navegador/servidor.py — serves the repository as Cloudflare Pages would, with the headers of _headers (the
Content-Security-Policy included), for the browser tests. Usage, from the repository root, in the SAME shell command
as the tests: python3 tests/navegador/servidor.py . 8765 & sleep 1; python3 tests/navegador/escenaris.py"""
import sys, http.server, functools, re
root, port = sys.argv[1], int(sys.argv[2])
regles = []
for linia in open(root + "/_headers"):
    if not linia.strip() or linia.lstrip().startswith("#"):
        continue
    if not linia[0].isspace():
        regles.append([linia.strip(), []])
    else:
        regles[-1][1].append(linia.strip())
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        cap = {}
        ruta = self.path.split("?")[0]
        for patro, linies in regles:
            if re.fullmatch(re.escape(patro).replace(r"\*", ".*"), ruta):
                for l in linies:
                    if l.startswith("!"):
                        cap.pop(l[1:].strip().lower(), None)
                    else:
                        k, v = l.split(":", 1)
                        cap[k.strip().lower()] = (k.strip(), v.strip())
        for k, v in cap.values():
            self.send_header(k, v)
        super().end_headers()
    def log_message(self, *a):
        pass
http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(H, directory=root)).serve_forever()
