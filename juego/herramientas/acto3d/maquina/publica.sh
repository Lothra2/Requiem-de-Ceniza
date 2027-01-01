#!/bin/bash
# publica la pagina del acto 1: empuja acto1-3d, fija el commit que se publica (el de arriba, o el que se diga, que tiene que estar en la rama) y empuja main y movimiento.  uso: publica.sh "mensaje" [sha]
cd /home/user/requiem-3d && timeout 80 git push -q origin acto1-3d 2>&1 | grep -v remote; A=$(git rev-parse HEAD); R=$(git ls-remote origin refs/heads/acto1-3d | cut -f1); [ "$A" = "$R" ] || { echo "no subio $A / $R"; exit 1; }
H=$(git rev-parse "${2:-HEAD}") || exit 1; git merge-base --is-ancestor $H $A || { echo "$H no está en la rama"; exit 1; }
cd /home/user/requiem-mov && echo "$H" > juego/herramientas/acto1_commit.txt && git add juego/herramientas/acto1_commit.txt && git commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01TUBSgsj7JCqSuEQz1pitVA" && N=$(git rev-parse HEAD) && timeout 60 git push -q origin $N:refs/heads/movimiento $N:refs/heads/main 2>&1 | grep -v remote; echo "acto1 $H"; echo "main $(git ls-remote origin refs/heads/main | cut -c1-7) movimiento $(git ls-remote origin refs/heads/movimiento | cut -c1-7)"
