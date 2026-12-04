-- Start A.I.D, Agent: lokale webserver (alleen op deze Mac) + browser openen.
-- Via http://localhost werken microfoon, opname en spraak-naar-tekst wél.
set appDir to (POSIX path of (path to home folder)) & "aid-agent"
do shell script "cd " & quoted form of appDir & " && if ! /usr/sbin/lsof -iTCP:8765 -sTCP:LISTEN >/dev/null 2>&1; then nohup /usr/bin/python3 -m http.server 8765 --bind 127.0.0.1 >/dev/null 2>&1 & sleep 1; fi"
open location "http://localhost:8765/index.html"
